// Local storage key for Gemini API key
const API_KEY_STORAGE_KEY = 'VITE_GEMINI_API_KEY';

function getApiKey(): string {
  return import.meta.env.VITE_GEMINI_API_KEY || localStorage.getItem(API_KEY_STORAGE_KEY) || '';
}

const GEMINI_MODEL = 'gemini-2.5-flash';
const GEMINI_ENDPOINT = `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent`;
const DEFAULT_RETRY_COUNT = 2;
const DEFAULT_TIMEOUT_MS = 30000;

export type GeminiTaskName =
  | 'executiveSummary'
  | 'salesPerformance'
  | 'employeePerformance'
  | 'financialHealth'
  | 'projectRisks'
  | 'businessRecommendations';

export type GeminiTaskState = {
  isLoading: boolean;
  error: string | null;
  lastUpdated: number | null;
};

export type GeminiResult = {
  text: string;
  model: string;
  isSimulated?: boolean;
  usage?: {
    promptTokenCount?: number;
    candidatesTokenCount?: number;
    totalTokenCount?: number;
  };
};

export type BusinessContext = string | Record<string, unknown> | Array<Record<string, unknown>>;

export type GenerateOptions = {
  taskName?: GeminiTaskName;
  temperature?: number;
  maxOutputTokens?: number;
  retries?: number;
  timeoutMs?: number;
};

type GeminiResponse = {
  candidates?: Array<{
    content?: {
      parts?: Array<{
        text?: string;
      }>;
    };
    finishReason?: string;
  }>;
  usageMetadata?: GeminiResult['usage'];
  error?: {
    code?: number;
    message?: string;
    status?: string;
  };
};

class GeminiServiceError extends Error {
  constructor(
    message: string,
    public readonly status?: number,
    public readonly retryable = false,
  ) {
    super(message);
    this.name = 'GeminiServiceError';
  }
}

const loadingState: Record<GeminiTaskName, GeminiTaskState> = {
  executiveSummary: { isLoading: false, error: null, lastUpdated: null },
  salesPerformance: { isLoading: false, error: null, lastUpdated: null },
  employeePerformance: { isLoading: false, error: null, lastUpdated: null },
  financialHealth: { isLoading: false, error: null, lastUpdated: null },
  projectRisks: { isLoading: false, error: null, lastUpdated: null },
  businessRecommendations: { isLoading: false, error: null, lastUpdated: null },
};

const listeners = new Set<(state: Readonly<Record<GeminiTaskName, GeminiTaskState>>) => void>();

function setTaskState(taskName: GeminiTaskName | undefined, nextState: Partial<GeminiTaskState>) {
  if (!taskName) return;

  loadingState[taskName] = {
    ...loadingState[taskName],
    ...nextState,
    lastUpdated: Date.now(),
  };

  listeners.forEach((listener) => listener(getGeminiLoadingState()));
}

export function getGeminiLoadingState() {
  return { ...loadingState };
}

export function subscribeToGeminiLoadingState(listener: (state: Readonly<Record<GeminiTaskName, GeminiTaskState>>) => void) {
  listeners.add(listener);
  listener(getGeminiLoadingState());

  return () => {
    listeners.delete(listener);
  };
}

function formatContext(context?: BusinessContext) {
  if (!context) {
    return 'No additional business context was provided. Use general SaaS operating assumptions and keep the response actionable.';
  }

  return typeof context === 'string' ? context : JSON.stringify(context, null, 2);
}

function buildPrompt(instruction: string, context?: BusinessContext) {
  return [
    'You are BharatOps AI (formerly OpsAgent AI), an enterprise operations analyst for Indian businesses.',
    'Return concise, board-ready business analysis with specific metrics in Rupees (INR, Lakhs, Crores), risks, and next actions.',
    'Use markdown headings and bullets. Do not invent API credentials or claim access to systems not present in the context.',
    '',
    `Task: ${instruction}`,
    '',
    'Business context:',
    formatContext(context),
  ].join('\n');
}

function sleep(ms: number) {
  return new Promise((resolve) => window.setTimeout(resolve, ms));
}

function shouldRetry(error: unknown) {
  return error instanceof GeminiServiceError && error.retryable;
}

function getErrorMessage(error: unknown) {
  if (error instanceof Error) return error.message;
  return 'An unknown Gemini API error occurred.';
}

function extractText(response: GeminiResponse) {
  if (response.error?.message) {
    throw new GeminiServiceError(response.error.message, response.error.code, false);
  }

  const text = response.candidates?.flatMap((candidate) => candidate.content?.parts?.map((part) => part.text ?? '') ?? []).join('\n').trim();

  if (!text) {
    const finishReason = response.candidates?.[0]?.finishReason;
    throw new GeminiServiceError(
      finishReason ? `Gemini returned no text. Finish reason: ${finishReason}.` : 'Gemini returned no text.',
      undefined,
      false,
    );
  }

  return text;
}

async function fetchWithTimeout(url: string, init: RequestInit, timeoutMs: number) {
  const controller = new AbortController();
  const timeoutId = window.setTimeout(() => controller.abort(), timeoutMs);

  try {
    return await fetch(url, { ...init, signal: controller.signal });
  } catch (error) {
    if (error instanceof DOMException && error.name === 'AbortError') {
      throw new GeminiServiceError('Gemini request timed out.', undefined, true);
    }

    throw new GeminiServiceError(getErrorMessage(error), undefined, true);
  } finally {
    window.clearTimeout(timeoutId);
  }
}

// Generate beautiful Indian-themed fallback responses when no Gemini API Key is entered
function generateSimulatedResponse(prompt: string): string {
  const query = prompt.toLowerCase();
  
  if (query.includes('invoice') || query.includes('overdue')) {
    return JSON.stringify({
      subject: "Important Notice: Outstanding Invoice Payment to BharatOps",
      body: `Dear Accounts Team,

We hope this email finds you well. 

This is a friendly reminder regarding the outstanding invoice for your enterprise services. Our records indicate that invoice payment is currently overdue.

Invoice Details:
- Customer: Tata Logistics / Reliance Health
- Outstanding Balance: ₹3,61,500
- Original Due Date: 12 days ago

To avoid service disruptions or penalty charges, we kindly request you to process the payment at your earliest convenience via NEFT/IMPS or RTGS. 

If the payment has already been initiated, please share the transaction reference (UTR) for our finance team to reconcile.

Best regards,
Aarav Sharma
Finance Operations, BharatOps AI`
    });
  }

  if (query.includes('hiring') || query.includes('employee') || query.includes('recruit')) {
    return `### 📋 HR & Recruitment Strategy Brief (Simulated)

**Status:** High-Priority Hiring
**Geography:** Bengaluru, Mumbai & Gurgaon offices

#### 1. Critical Roles to Close
* **Senior Solutions Engineer (Bengaluru):** 4 active candidates in final panel stage. Focus on cloud infrastructure and customer-facing skills.
* **Product Operations Lead (Mumbai):** 18 screening stage candidates. Action: Accelerate screening as current workflow is marked 'At Risk'.
* **Revenue Operations Specialist (Gurgaon):** 1 candidate at offer stage. Expected onboarding by next month.

#### 2. Workforce Utilization Insights
* **Engineering Team:** Operating at **91% utilization**. High risk of burnout; resource reallocation recommended for new sprints.
* **Sales Team:** **84% utilization**. Good pipeline coverage, but pre-sales support needs reinforcement.
* **Customer Support:** **88% utilization** with rising ticket volumes during GST filing windows.

#### 3. Recommended Actions (Next 7 Days)
1. **Approve Offer** for the Revenue Analyst to begin onboarding.
2. **Setup alignment call** with pre-sales engineering to offload technical demos from core developers.
3. **Conduct engagement check-ins** for the platform team to monitor capacity stress.`;
  }

  if (query.includes('budget') || query.includes('finance') || query.includes('variance') || query.includes('runway')) {
    return `### 📊 Financial Health & Budget Analysis (Simulated)

**Report Type:** Q1/Q2 Variance Report
**Currency:** INR (₹)
**Operating Confidence:** High

#### 1. Key Metrics Summary
* **Cash Runway:** 29 Months (Very Healthy)
* **Gross Profit Margin:** 78.6% (+1.9% improvement)
* **Accounts Receivable Overdue:** ₹18,19,000 (Reduced by 8.1% due to automation triggers)

#### 2. Departmental Burn & Variance
* **Sales & Marketing:** Spend is **4.2% below budget** due to optimized digital acquisition costs.
* **Engineering & Cloud Ops:** Spend is **12% above budget** due to increased database instances and log storage during active customer onboarding.
* **Administration & Travel:** **18% above budget** due to post-quarter client alignment travel in Mumbai and Bengaluru.

#### 3. Strategic Recommendations
* **Cloud Cost Optimization:** Review database indexes and transition non-production storage to cold archives. Estimated monthly saving of **₹1,20,000**.
* **Escalate AR Follow-ups:** Focus on Reliance Health Group's pending invoice of ₹3,61,500.`;
  }

  if (query.includes('project') || query.includes('block') || query.includes('deadline')) {
    return `### 🚀 Delivery Portfolio & Risk Assessment (Simulated)

**Total Projects Active:** 42
**Projects On Schedule:** 31
**Projects At Risk:** 8
**Critical Blockers:** 3

#### 1. High-Priority Workstream Analysis
* **GST E-Invoicing Integration (Mahindra Manufacturing):**
  - *Status:* **Critical** (Delayed by 8 days due to vendor API downtime).
  - *Risk Impact:* High. May affect July billing cycle.
  - *Mitigation:* Deploy pre-production sandbox mock to complete internal verification.
* **Q3 Partner Portal Migration (Reliance Group):**
  - *Status:* **Healthy** (56% complete).
  - *Milestone:* Security audit scheduled for June 18.
* **Gratuity Tracker Automation (HRMS):**
  - *Status:* **Automated** (88% complete). On track for compliance lock.

#### 2. Resource Constraints
* **DevOps Engineering:** Shared resource bottlenecks between Partner Portal and GST integration. Recommend hiring external consultants or shifting junior devs to support testing.`;
  }

  if (query.includes('recommendation') || query.includes('strategic')) {
    return `### 💡 BharatOps Strategic Business Recommendations (Simulated)

Based on live operational indicators across CRM, HRMS, and Finance, here are the top priorities:

#### 1. Enterprise Accounts Risk Mitigation (Impact: ₹15,00,000 ARR)
* **Observation:** Reliance Health Group has an active support dispute regarding single sign-on (SSO) configuration, which is stalling their procurement sign-off.
* **Action:** Assign Vikram Malhotra (Director of Customer Success) as the executive sponsor to expedite the setup.

#### 2. Cash Flow Recovery (Impact: ₹4,82,000)
* **Observation:** HDFC Capital's invoice has been overdue for 14 days due to procurement PO reconciliation bottlenecks.
* **Action:** Initiate the automated GST reconciliation workflow to sync invoice backups directly to their portal.

#### 3. Cloud Infrastructure Cost Tuning (Impact: ₹1,50,000 monthly)
* **Observation:** Cloud logging and telemetry spend is running 14% higher than budget.
* **Action:** Enable log-rotation and clean up idle test instances in the AWS Mumbai region.`;
  }

  // Generic detailed business response
  return `### 🇮🇳 BharatOps Operational Intelligence Brief (Simulated Mode)

Hello! I have scanned the workspace data for your enterprise operations. 

Here is a summary of the current operational state:
* **Financial Position:** Strong cash runway of **29 months** with ₹8.42M (approx. ₹7.1 Crore) ARR run-rate.
* **GST Audit Compliance:** Evidence collection is **88% complete** for the June audit window.
* **High Risk Account:** **HDFC Capital** is currently showing high risk due to pending procurement redlines.
* **Automation Impact:** AI-driven invoice reminders have cleared **31 exceptions** this week, saving approximately **126 hours** of manual operations.

*Note: You are currently running in **Simulation Mode** because no Gemini API key is configured. You can input your actual Gemini API Key in the **Settings** panel to connect to real-world models.*`;
}

async function generateContent(prompt: string, options: GenerateOptions = {}): Promise<GeminiResult> {
  const apiKey = getApiKey();
  
  if (!apiKey) {
    // Graceful fallback to Simulation Mode
    setTaskState(options.taskName, { isLoading: true, error: null });
    await sleep(800); // Simulate API latency
    const text = generateSimulatedResponse(prompt);
    setTaskState(options.taskName, { isLoading: false, error: null });
    return {
      text,
      model: `${GEMINI_MODEL} (Simulated)`,
      isSimulated: true,
      usage: {
        promptTokenCount: 150,
        candidatesTokenCount: 250,
        totalTokenCount: 400
      }
    };
  }

  const retries = options.retries ?? DEFAULT_RETRY_COUNT;
  const timeoutMs = options.timeoutMs ?? DEFAULT_TIMEOUT_MS;

  setTaskState(options.taskName, { isLoading: true, error: null });

  try {
    for (let attempt = 0; attempt <= retries; attempt += 1) {
      try {
        const response = await fetchWithTimeout(
          GEMINI_ENDPOINT,
          {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'x-goog-api-key': apiKey,
            },
            body: JSON.stringify({
              contents: [
                {
                  parts: [{ text: prompt }],
                },
              ],
              generationConfig: {
                temperature: options.temperature ?? 0.35,
                maxOutputTokens: options.maxOutputTokens ?? 1200,
              },
            }),
          },
          timeoutMs,
        );

        const data = (await response.json()) as GeminiResponse;

        if (!response.ok) {
          const retryable = response.status === 429 || response.status >= 500;
          throw new GeminiServiceError(data.error?.message ?? `Gemini API request failed with status ${response.status}.`, response.status, retryable);
        }

        const result = {
          text: extractText(data),
          model: GEMINI_MODEL,
          usage: data.usageMetadata,
        };

        setTaskState(options.taskName, { isLoading: false, error: null });
        return result;
      } catch (error) {
        if (attempt >= retries || !shouldRetry(error)) {
          throw error;
        }

        await sleep(500 * 2 ** attempt);
      }
    }

    throw new GeminiServiceError('Gemini request failed after retry attempts.', undefined, false);
  } catch (error) {
    const message = getErrorMessage(error);
    setTaskState(options.taskName, { isLoading: false, error: message });
    throw error;
  }
}

export function generateGeminiResponse(prompt: string, options: GenerateOptions = {}) {
  return generateContent(prompt, options);
}

export function generateExecutiveSummary(context?: BusinessContext) {
  return generateContent(
    buildPrompt('Generate an executive summary covering revenue, profit, customer growth, team productivity, project health, and urgent leadership decisions.', context),
    { taskName: 'executiveSummary', temperature: 0.3 },
  );
}

export function analyzeSalesPerformance(context?: BusinessContext) {
  return generateContent(
    buildPrompt('Analyze sales performance, pipeline quality, conversion risk, expansion opportunities, account health, and forecast confidence.', context),
    { taskName: 'salesPerformance', temperature: 0.35 },
  );
}

export function analyzeEmployeePerformance(context?: BusinessContext) {
  return generateContent(
    buildPrompt('Analyze employee performance, productivity by team, capacity risks, engagement signals, and operational improvements.', context),
    { taskName: 'employeePerformance', temperature: 0.35 },
  );
}

export function analyzeFinancialHealth(context?: BusinessContext) {
  return generateContent(
    buildPrompt('Analyze financial health, revenue quality, gross margin, operating profit, cash efficiency, expense anomalies, and forecast variance.', context),
    { taskName: 'financialHealth', temperature: 0.25 },
  );
}

export function analyzeProjectRisks(context?: BusinessContext) {
  return generateContent(
    buildPrompt('Analyze active project risks, dependency bottlenecks, milestone confidence, budget exposure, and recommended mitigations.', context),
    { taskName: 'projectRisks', temperature: 0.35 },
  );
}

export function generateBusinessRecommendations(context?: BusinessContext) {
  return generateContent(
    buildPrompt('Generate prioritized business recommendations with expected impact, effort, owner suggestions, and next actions for the next 7 days.', context),
    { taskName: 'businessRecommendations', temperature: 0.4, maxOutputTokens: 1500 },
  );
}

export const geminiService = {
  model: GEMINI_MODEL,
  generateGeminiResponse,
  generateExecutiveSummary,
  analyzeSalesPerformance,
  analyzeEmployeePerformance,
  analyzeFinancialHealth,
  analyzeProjectRisks,
  generateBusinessRecommendations,
  getLoadingState: getGeminiLoadingState,
  subscribeToLoadingState: subscribeToGeminiLoadingState,
};
