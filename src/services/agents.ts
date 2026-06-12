import { BusinessContext, GeminiResult, GenerateOptions, generateGeminiResponse } from './gemini';

type AgentRole = 'CEO Agent' | 'Sales Agent' | 'HR Agent' | 'Finance Agent' | 'Project Agent' | 'Support Agent';

type AgentOptions = Omit<GenerateOptions, 'taskName'>;

function formatContext(context?: BusinessContext) {
  if (!context) {
    return 'No structured business context was provided. Use realistic Indian enterprise business assumptions and clearly label any assumption.';
  }

  return typeof context === 'string' ? context : JSON.stringify(context, null, 2);
}

function createAgentPrompt(role: AgentRole, responsibility: string, context?: BusinessContext) {
  return [
    `You are the ${role} inside BharatOps AI (an enterprise OS for Indian companies).`,
    'Use Gemini analysis to produce concise, professional, enterprise-grade business output tailored to the Indian market context.',
    'Always quote metrics and values in Indian Rupees (₹, INR) and format large numbers in Lakhs (₹1,00,000) and Crores (₹1,00,00,000) rather than thousands/millions.',
    'Align recommendations with Indian compliance guidelines (such as GST rules, TDS filing schedules, PF/ESI contributions) where relevant.',
    'Return markdown with clear headings, quantified findings, confidence level, risks, and recommended next actions.',
    'Do not invent API keys, credentials, or hidden data. If context is incomplete, state the assumption briefly.',
    '',
    `Responsibility: ${responsibility}`,
    '',
    'Business context:',
    formatContext(context),
  ].join('\n');
}

function runAgent(role: AgentRole, responsibility: string, context?: BusinessContext, options: AgentOptions = {}): Promise<GeminiResult> {
  return generateGeminiResponse(createAgentPrompt(role, responsibility, context), {
    temperature: options.temperature ?? 0.35,
    maxOutputTokens: options.maxOutputTokens ?? 1400,
    retries: options.retries,
    timeoutMs: options.timeoutMs,
  });
}

export const ceoAgent = {
  generateExecutiveSummaries(context?: BusinessContext, options?: AgentOptions) {
    return runAgent('CEO Agent', 'Create an executive summary covering business performance, growth, profitability, customers, people, project delivery, and board-level decisions in India.', context, {
      temperature: 0.28,
      ...options,
    });
  },
  generateStrategicRecommendations(context?: BusinessContext, options?: AgentOptions) {
    return runAgent('CEO Agent', 'Generate strategic recommendations with expected impact, investment required in INR, risks, owner suggestions, and 30/60/90-day priorities.', context, options);
  },
  detectRisks(context?: BusinessContext, options?: AgentOptions) {
    return runAgent('CEO Agent', 'Detect strategic, financial, operational, customer, people, compliance, and execution risks. Rank by severity and urgency.', context, {
      temperature: 0.25,
      ...options,
    });
  },
};

export const salesAgent = {
  scoreLeads(context?: BusinessContext, options?: AgentOptions) {
    return runAgent('Sales Agent', 'Score leads and accounts using fit, intent, engagement, revenue potential, urgency, and risk. Include score rationale and next action.', context, options);
  },
  forecastRevenue(context?: BusinessContext, options?: AgentOptions) {
    return runAgent('Sales Agent', 'Forecast revenue by pipeline stage, close probability, expansion opportunity, churn risk, and forecast confidence.', context, {
      temperature: 0.25,
      ...options,
    });
  },
  generateCustomerInsights(context?: BusinessContext, options?: AgentOptions) {
    return runAgent('Sales Agent', 'Generate customer insights including buying signals, adoption trends, renewal risk, expansion paths, objections, and executive outreach recommendations.', context, options);
  },
};

export const hrAgent = {
  recommendHiring(context?: BusinessContext, options?: AgentOptions) {
    return runAgent('HR Agent', 'Recommend hiring priorities using workforce capacity, open roles, productivity signals, attrition risk, and business objectives in India.', context, options);
  },
  analyzePerformance(context?: BusinessContext, options?: AgentOptions) {
    return runAgent('HR Agent', 'Analyze employee and team performance using productivity, output quality, capacity, engagement, manager load, and enablement gaps.', context, options);
  },
  generateEmployeeInsights(context?: BusinessContext, options?: AgentOptions) {
    return runAgent('HR Agent', 'Generate employee insights including engagement signals, retention risks, growth opportunities, team health, and recommended HR actions.', context, options);
  },
};

export const financeAgent = {
  analyzeInvoices(context?: BusinessContext, options?: AgentOptions) {
    return runAgent('Finance Agent', 'Analyze invoices for anomalies, duplicates, aging, approval bottlenecks, payment risk, and collection priorities. Format numbers in INR.', context, {
      temperature: 0.25,
      ...options,
    });
  },
  optimizeExpenses(context?: BusinessContext, options?: AgentOptions) {
    return runAgent('Finance Agent', 'Find expense optimization opportunities across vendors, departments, subscriptions, travel, cloud spend, and policy exceptions.', context, options);
  },
  forecastBudget(context?: BusinessContext, options?: AgentOptions) {
    return runAgent('Finance Agent', 'Forecast budget performance, variance, cash efficiency, runway, department burn, and budget risks for the next quarter in INR.', context, {
      temperature: 0.25,
      ...options,
    });
  },
};

export const projectAgent = {
  predictDeadlines(context?: BusinessContext, options?: AgentOptions) {
    return runAgent('Project Agent', 'Predict project deadline confidence using progress, dependencies, resource load, blockers, scope changes, and historical delivery patterns.', context, {
      temperature: 0.25,
      ...options,
    });
  },
  allocateResources(context?: BusinessContext, options?: AgentOptions) {
    return runAgent('Project Agent', 'Recommend resource allocation across active projects, teams, skills, dependencies, and business priority.', context, options);
  },
  assessRisks(context?: BusinessContext, options?: AgentOptions) {
    return runAgent('Project Agent', 'Assess project risks including timeline, budget, dependency, quality, vendor, staffing, and stakeholder risks. Include mitigation plan.', context, options);
  },
};

export const supportAgent = {
  categorizeTickets(context?: BusinessContext, options?: AgentOptions) {
    return runAgent('Support Agent', 'Categorize support tickets by product area, severity, account impact, urgency, owner, and suggested routing queue.', context, {
      temperature: 0.25,
      ...options,
    });
  },
  analyzeSentiment(context?: BusinessContext, options?: AgentOptions) {
    return runAgent('Support Agent', 'Analyze customer sentiment, escalation risk, renewal impact, recurring themes, and accounts needing proactive outreach.', context, options);
  },
  suggestResolutions(context?: BusinessContext, options?: AgentOptions) {
    return runAgent('Support Agent', 'Suggest ticket resolutions with troubleshooting steps, macros, escalation criteria, customer response draft, and prevention ideas.', context, options);
  },
};

export const aiAgents = {
  ceo: ceoAgent,
  sales: salesAgent,
  hr: hrAgent,
  finance: financeAgent,
  project: projectAgent,
  support: supportAgent,
};
