import { financeAgent } from './agents';
import { BusinessContext, generateGeminiResponse } from './gemini';

export type InvoiceStatus = 'paid' | 'open' | 'overdue' | 'disputed';

export type Invoice = {
  id: string;
  customer: string;
  contactName: string;
  contactEmail: string;
  amount: number;
  currency: 'INR';
  issueDate: string;
  dueDate: string;
  status: InvoiceStatus;
  accountOwner: string;
  paymentTerms: string;
  lastReminderDate?: string;
  notes?: string;
};

export type OverdueInvoiceResult = Invoice & {
  daysOverdue: number;
  riskLevel: 'Low' | 'Medium' | 'High';
  reminderEmail: {
    subject: string;
    body: string;
    generatedBy: 'Gemini' | 'Template';
  };
};

export type OverdueInvoiceWorkflowResult = {
  command: string;
  generatedAt: string;
  totalInvoicesAnalyzed: number;
  overdueCount: number;
  totalOverdueAmount: number;
  highestRiskCustomer: string;
  aiAnalysis: string;
  invoices: OverdueInvoiceResult[];
  exportRows: Array<Record<string, string | number>>;
};

export const sampleInvoices: Invoice[] = [
  {
    id: 'INV-2026-1048',
    customer: 'HDFC Capital',
    contactName: 'Ekta Kapoor',
    contactEmail: 'ap@hdfccapital.example',
    amount: 482000,
    currency: 'INR',
    issueDate: '2026-04-28',
    dueDate: '2026-05-28',
    status: 'open',
    accountOwner: 'Ishaan Verma',
    paymentTerms: 'Net 30',
    lastReminderDate: '2026-06-04',
    notes: 'Procurement requested updated GST reference before payment release.',
  },
  {
    id: 'INV-2026-1072',
    customer: 'Reliance Health Group',
    contactName: 'Rajesh Pillai',
    contactEmail: 'finance@reliancehealth.example',
    amount: 361500,
    currency: 'INR',
    issueDate: '2026-05-02',
    dueDate: '2026-06-01',
    status: 'open',
    accountOwner: 'Arjun Mehta',
    paymentTerms: 'Net 30',
    notes: 'Renewal expansion is active; keep tone collaborative and relationship-oriented.',
  },
  {
    id: 'INV-2026-1086',
    customer: 'Tata Logistics',
    contactName: 'Meera Nair',
    contactEmail: 'billing@tatalogistics.example',
    amount: 187400,
    currency: 'INR',
    issueDate: '2026-05-08',
    dueDate: '2026-06-07',
    status: 'open',
    accountOwner: 'Maya Iyer',
    paymentTerms: 'Net 30',
    lastReminderDate: '2026-06-10',
    notes: 'Customer asked for consolidated invoice backup with GST breakup.',
  },
  {
    id: 'INV-2026-1091',
    customer: 'Aditya Birla Retail',
    contactName: 'Priya Shah',
    contactEmail: 'accounts@birlaretail.example',
    amount: 94000,
    currency: 'INR',
    issueDate: '2026-05-14',
    dueDate: '2026-06-13',
    status: 'open',
    accountOwner: 'Priya Patel',
    paymentTerms: 'Net 30',
  },
  {
    id: 'INV-2026-1027',
    customer: 'Mahindra Manufacturing',
    contactName: 'Gaganpreet Singh',
    contactEmail: 'ap@mahindramfg.example',
    amount: 275800,
    currency: 'INR',
    issueDate: '2026-04-19',
    dueDate: '2026-05-19',
    status: 'disputed',
    accountOwner: 'Aarav Sharma',
    paymentTerms: 'Net 30',
    notes: 'Dispute opened for customization services line item.',
  },
  {
    id: 'INV-2026-1055',
    customer: 'Haldiram Foods',
    contactName: 'Kavita Sharma',
    contactEmail: 'payables@haldirams.example',
    amount: 128900,
    currency: 'INR',
    issueDate: '2026-05-01',
    dueDate: '2026-05-31',
    status: 'paid',
    accountOwner: 'Tarun Gupta',
    paymentTerms: 'Net 30',
  },
];

const WORKFLOW_AS_OF_DATE = '2026-06-12';

function daysBetween(start: string, end: string) {
  const msPerDay = 1000 * 60 * 60 * 24;
  return Math.floor((new Date(end).getTime() - new Date(start).getTime()) / msPerDay);
}

function formatInr(amount: number) {
  return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(amount);
}

function getRiskLevel(daysOverdue: number, amount: number): OverdueInvoiceResult['riskLevel'] {
  if (daysOverdue >= 21 || amount >= 400000) return 'High';
  if (daysOverdue >= 10 || amount >= 250000) return 'Medium';
  return 'Low';
}

function buildReminderPrompt(invoice: OverdueInvoiceResult) {
  return [
    'Draft a concise, polite but firm invoice reminder email suitable for an Indian enterprise business context.',
    'Return only JSON with this shape: {"subject":"...","body":"..."}.',
    'Tone: respectful, professional, cooperative, relationship-preserving (use terms like "Greetings", "Hope this finds you well").',
    `Invoice ID: ${invoice.id}`,
    `Customer: ${invoice.customer}`,
    `Contact Person: ${invoice.contactName}`,
    `Outstanding Amount: ${formatInr(invoice.amount)}`,
    `Due Date: ${invoice.dueDate}`,
    `Days Overdue: ${invoice.daysOverdue}`,
    `Payment Terms: ${invoice.paymentTerms}`,
    `Account Manager: ${invoice.accountOwner}`,
    `Context Notes: ${invoice.notes ?? 'No special notes'}`,
  ].join('\n');
}

function parseEmailJson(text: string): { subject: string; body: string } | null {
  const jsonMatch = text.match(/\{[\s\S]*\}/);
  if (!jsonMatch) return null;

  try {
    const parsed = JSON.parse(jsonMatch[0]) as { subject?: string; body?: string };
    if (typeof parsed.subject === 'string' && typeof parsed.body === 'string') {
      return {
        subject: parsed.subject,
        body: parsed.body,
      };
    }
  } catch {
    return null;
  }

  return null;
}

export function createTemplateReminder(invoice: OverdueInvoiceResult) {
  return {
    subject: `Reminder: Payment for Invoice ${invoice.id} [${invoice.customer}] is Overdue`,
    body: [
      `Dear ${invoice.contactName},`,
      '',
      `Greetings! I hope you are doing well.`,
      '',
      `This is to gently remind you regarding the outstanding invoice ${invoice.id} for ${formatInr(invoice.amount)}, which was due for payment on ${invoice.dueDate}. Our records indicate that it is currently ${invoice.daysOverdue} days overdue.`,
      '',
      invoice.notes ? `Note: ${invoice.notes}` : 'We request you to kindly release the payment at your earliest convenience or let us know if you require any supporting documents.',
      '',
      `Kindly share the payment confirmation or transaction UTR details once processed so that our finance team can update your account ledger.`,
      '',
      `Should you have any queries, please feel free to reach out to our Relationship Manager, ${invoice.accountOwner}.`,
      '',
      'Warm regards,',
      'BharatOps Finance Team',
    ].join('\n'),
    generatedBy: 'Template' as const,
  };
}

async function generateReminderEmail(invoice: OverdueInvoiceResult) {
  try {
    const result = await generateGeminiResponse(buildReminderPrompt(invoice), {
      temperature: 0.25,
      maxOutputTokens: 700,
      retries: 1,
      timeoutMs: 20000,
    });
    const parsed = parseEmailJson(result.text);

    if (parsed) {
      return {
        subject: parsed.subject,
        body: parsed.body,
        generatedBy: 'Gemini' as const,
      };
    }
  } catch {
    return createTemplateReminder(invoice);
  }

  return createTemplateReminder(invoice);
}

function createAnalysisFallback(overdueInvoices: OverdueInvoiceResult[], totalOverdueAmount: number) {
  const highRisk = overdueInvoices.filter((invoice) => invoice.riskLevel === 'High').length;

  return [
    '## Overdue Invoice Analysis (BharatOps Simulation)',
    `- **${overdueInvoices.length}** overdue invoices detected from **${sampleInvoices.length}** total active ledgers.`,
    `- Total outstanding exposure is **${formatInr(totalOverdueAmount)}**.`,
    `- **${highRisk}** account(s) marked as **High Risk** due to outstanding balances exceeding ₹4 Lakhs or delays over 20 days.`,
    '- **Key Recommendations:** Expedite GST e-invoice synchronization for HDFC Capital and assign executive follow-up for Reliance Health Group.',
  ].join('\n');
}

async function analyzeOverdueInvoices(overdueInvoices: OverdueInvoiceResult[], totalOverdueAmount: number) {
  const context: BusinessContext = {
    command: 'Show overdue invoices and draft reminder emails',
    asOfDate: WORKFLOW_AS_OF_DATE,
    totalOverdueAmount,
    overdueInvoices: overdueInvoices.map(({ reminderEmail, ...invoice }) => invoice),
  };

  try {
    const result = await financeAgent.analyzeInvoices(context, {
      temperature: 0.25,
      maxOutputTokens: 900,
      retries: 1,
      timeoutMs: 20000,
    });

    return result.text;
  } catch {
    return createAnalysisFallback(overdueInvoices, totalOverdueAmount);
  }
}

export async function runOverdueInvoiceWorkflow(command = 'Show overdue invoices and draft reminder emails'): Promise<OverdueInvoiceWorkflowResult> {
  const overdueInvoices = sampleInvoices
    .filter((invoice) => invoice.status !== 'paid')
    .map((invoice) => ({
      ...invoice,
      daysOverdue: daysBetween(invoice.dueDate, WORKFLOW_AS_OF_DATE),
    }))
    .filter((invoice) => invoice.daysOverdue > 0)
    .map((invoice) => ({
      ...invoice,
      riskLevel: getRiskLevel(invoice.daysOverdue, invoice.amount),
      reminderEmail: createTemplateReminder({
        ...invoice,
        riskLevel: getRiskLevel(invoice.daysOverdue, invoice.amount),
        reminderEmail: {
          subject: '',
          body: '',
          generatedBy: 'Template',
        },
      } as OverdueInvoiceResult),
    }));

  const invoicesWithEmails = await Promise.all(
    overdueInvoices.map(async (invoice) => ({
      ...invoice,
      reminderEmail: await generateReminderEmail(invoice as OverdueInvoiceResult),
    })),
  );

  const totalOverdueAmount = invoicesWithEmails.reduce((sum, invoice) => sum + invoice.amount, 0);
  const highestRiskCustomer = [...invoicesWithEmails].sort((a, b) => b.daysOverdue * b.amount - a.daysOverdue * a.amount)[0]?.customer ?? 'None';
  const aiAnalysis = await analyzeOverdueInvoices(invoicesWithEmails, totalOverdueAmount);

  return {
    command,
    generatedAt: new Date().toISOString(),
    totalInvoicesAnalyzed: sampleInvoices.length,
    overdueCount: invoicesWithEmails.length,
    totalOverdueAmount,
    highestRiskCustomer,
    aiAnalysis,
    invoices: invoicesWithEmails,
    exportRows: invoicesWithEmails.map((invoice) => ({
      invoiceId: invoice.id,
      customer: invoice.customer,
      contact: invoice.contactName,
      email: invoice.contactEmail,
      amount: invoice.amount,
      dueDate: invoice.dueDate,
      daysOverdue: invoice.daysOverdue,
      riskLevel: invoice.riskLevel,
      owner: invoice.accountOwner,
      reminderSubject: invoice.reminderEmail.subject,
      reminderBody: invoice.reminderEmail.body,
    })),
  };
}
