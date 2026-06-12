import {
  Bell,
  Bot,
  BriefcaseBusiness,
  Building2,
  CalendarDays,
  ChartNoAxesCombined,
  CheckCircle2,
  ChevronDown,
  IndianRupee,
  ClipboardList,
  Clock3,
  Command,
  Download,
  FileBarChart2,
  FileText,
  FolderKanban,
  Headphones,
  Home,
  Loader2,
  LockKeyhole,
  Mail,
  Menu,
  Moon,
  PanelLeftClose,
  PanelLeftOpen,
  Plus,
  Search,
  Settings,
  ShieldCheck,
  Sparkles,
  Sun,
  Trophy,
  UserRoundCog,
  UsersRound,
  WandSparkles,
  Workflow,
  X,
  Zap,
} from 'lucide-react';
import { useEffect, useMemo, useState, useRef } from 'react';
import { NavLink, Route, Routes, useLocation, useNavigate } from 'react-router-dom';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ComposedChart,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { OverdueInvoiceWorkflowResult, runOverdueInvoiceWorkflow } from './services/businessAutomation';
import { generateGeminiResponse } from './services/gemini';

type Theme = 'light' | 'dark';
type Status = 'Healthy' | 'Attention' | 'Critical' | 'Automated' | 'Active' | 'Pending';

const navItems = [
  { path: '/', label: 'Dashboard', icon: Home },
  { path: '/crm', label: 'CRM', icon: Building2 },
  { path: '/hrms', label: 'HRMS', icon: UsersRound },
  { path: '/projects', label: 'Project Management', icon: FolderKanban },
  { path: '/finance', label: 'Finance & GST', icon: IndianRupee },
  { path: '/support', label: 'Customer Support', icon: Headphones },
  { path: '/reports', label: 'Reports', icon: FileBarChart2 },
  { path: '/automation', label: 'Automation Center', icon: WandSparkles },
  { path: '/assistant', label: 'AI Assistant', icon: Bot },
  { path: '/settings', label: 'Settings', icon: Settings },
];

const revenueData = [
  { month: 'Jan', revenue: 5100, pipeline: 7400, expenses: 3180 },
  { month: 'Feb', revenue: 5360, pipeline: 7020, expenses: 3240 },
  { month: 'Mar', revenue: 6120, pipeline: 8120, expenses: 3490 },
  { month: 'Apr', revenue: 6540, pipeline: 8460, expenses: 3610 },
  { month: 'May', revenue: 7220, pipeline: 9180, expenses: 3720 },
  { month: 'Jun', revenue: 7680, pipeline: 9900, expenses: 3850 },
  { month: 'Jul', revenue: 8110, pipeline: 10480, expenses: 4020 },
  { month: 'Aug', revenue: 8440, pipeline: 10840, expenses: 4140 },
];

const supportData = [
  { name: 'Resolved', value: 64, color: '#138808' }, // Indian Green
  { name: 'In progress', value: 24, color: '#FF9933' }, // Saffron
  { name: 'Escalated', value: 12, color: '#1C4F9C' }, // Chakra Navy
];

const departments = [
  { name: 'Sales & BD', headcount: 48, utilization: 84 },
  { name: 'Engineering', headcount: 76, utilization: 91 },
  { name: 'Customer Support', headcount: 39, utilization: 88 },
  { name: 'Finance & GST Compliance', headcount: 16, utilization: 72 },
  { name: 'People & Culture', headcount: 12, utilization: 69 },
];

const accounts = [
  { company: 'Tata Logistics', owner: 'Maya Iyer', value: '₹18.6 Lakhs', stage: 'Negotiation', risk: 'Low' },
  { company: 'Reliance Health Group', owner: 'Arjun Mehta', value: '₹24.2 Lakhs', stage: 'GST registration check', risk: 'Medium' },
  { company: 'Aditya Birla Retail', owner: 'Priya Patel', value: '₹9.4 Lakhs', stage: 'Proposal stage', risk: 'Low' },
  { company: 'HDFC Capital', owner: 'Ishaan Verma', value: '₹31.8 Lakhs', stage: 'Legal review', risk: 'High' },
];

const projects = [
  { name: 'GST e-invoice integration', owner: 'Platform Ops', progress: 72, due: 'Jun 28', status: 'Attention' as Status },
  { name: 'Reliance partner portal', owner: 'Growth Systems', progress: 56, due: 'Jul 12', status: 'Healthy' as Status },
  { name: 'Gratuity calculator auto', owner: 'HR Operations', progress: 88, due: 'Jun 18', status: 'Automated' as Status },
  { name: 'Tally integration workflow', owner: 'Finance Tech', progress: 41, due: 'Jul 21', status: 'Active' as Status },
];

const tickets = [
  { id: 'CS-1842', account: 'Tata Logistics', issue: 'E-Way bill generation failure', priority: 'P1', age: '18m' },
  { id: 'CS-1839', account: 'Reliance Health Group', issue: 'SSO configuration conflict', priority: 'P2', age: '43m' },
  { id: 'CS-1831', account: 'Aditya Birla Retail', issue: 'GST breakdown discrepancy in PDF', priority: 'P3', age: '2h' },
];

const automations = [
  { name: 'GST input tax credit match', runs: '1,482', saved: '126h', status: 'Active' as Status },
  { name: 'Invoice anomaly scan', runs: '836', saved: '54h', status: 'Active' as Status },
  { name: 'Employee TDS auto-calculation', runs: '329', saved: '31h', status: 'Pending' as Status },
  { name: 'P1 GST escalation brief', runs: '212', saved: '19h', status: 'Active' as Status },
];

const notifications = [
  { title: 'TDS variance detected', body: 'PF & ESI contributions are 12% above budget for external consultants.', time: '4 min ago' },
  { title: 'New enterprise deal update', body: 'HDFC Capital moved to procurement negotiations.', time: '18 min ago' },
  { title: 'GST e-filing task completed', body: 'GSTR-1 data package successfully synced with Tally.', time: '1 hr ago' },
];

const kpis = [
  { label: 'ARR Run-rate', value: '₹8.42 Crores', delta: '+14.8%', tone: 'text-emerald-600 dark:text-emerald-300' },
  { label: 'Net Revenue Retention', value: '123%', delta: '+3.2%', tone: 'text-indigo-600 dark:text-indigo-300' },
  { label: 'Open Pipeline', value: '₹2.18 Crores', delta: '+9.6%', tone: 'text-sky-600 dark:text-sky-300' },
  { label: 'GST Compliance Rate', value: '99.4%', delta: '+1.1%', tone: 'text-teal-600 dark:text-teal-300' },
];

const dashboardKpis = [
  { label: 'Monthly Recurring Revenue', value: '₹71.2 Lakhs', delta: '+11.6%', detail: '₹8.54 Crore ARR', tone: 'text-emerald-600 dark:text-emerald-300', icon: IndianRupee },
  { label: 'Gross Profit Margin', value: '74.8%', delta: '+2.4%', detail: '₹53.2 Lakhs profit', tone: 'text-indigo-600 dark:text-indigo-300', icon: ChartNoAxesCombined },
  { label: 'Enterprise Customers', value: '1,284', delta: '+7.9%', detail: '92 new Indian logos', tone: 'text-sky-600 dark:text-sky-300', icon: UsersRound },
  { label: 'Productivity Index', value: '86.2', delta: '+5.1%', detail: '3.8h saved per team', tone: 'text-teal-600 dark:text-teal-300', icon: Zap },
  { label: 'Active Implementation Projects', value: '42', delta: '8 at risk', detail: '31 on schedule', tone: 'text-amber-600 dark:text-amber-300', icon: BriefcaseBusiness },
  { label: 'GST Compliance Score', value: '94.1%', delta: '+3.7%', detail: 'GSTR-1 audit check', tone: 'text-fuchsia-600 dark:text-fuchsia-300', icon: CheckCircle2 },
];

const revenueAnalytics = [
  { month: 'Jan', recurring: 5100, expansion: 820, services: 440, forecast: 6040 },
  { month: 'Feb', recurring: 5360, expansion: 760, services: 480, forecast: 6200 },
  { month: 'Mar', recurring: 6120, expansion: 910, services: 510, forecast: 7010 },
  { month: 'Apr', recurring: 6540, expansion: 1030, services: 560, forecast: 7480 },
  { month: 'May', recurring: 7220, expansion: 1160, services: 580, forecast: 8290 },
  { month: 'Jun', recurring: 7680, expansion: 1240, services: 610, forecast: 9010 },
  { month: 'Jul', recurring: 8110, expansion: 1320, services: 640, forecast: 9520 },
  { month: 'Aug', recurring: 8440, expansion: 1460, services: 680, forecast: 10180 },
];

const profitTrendData = [
  { month: 'Jan', grossProfit: 3740, operatingProfit: 1180, margin: 73.3 },
  { month: 'Feb', grossProfit: 3910, operatingProfit: 1270, margin: 72.9 },
  { month: 'Mar', grossProfit: 4520, operatingProfit: 1580, margin: 73.8 },
  { month: 'Apr', grossProfit: 4880, operatingProfit: 1760, margin: 74.6 },
  { month: 'May', grossProfit: 5410, operatingProfit: 2050, margin: 74.9 },
  { month: 'Jun', grossProfit: 5790, operatingProfit: 2310, margin: 75.4 },
  { month: 'Jul', grossProfit: 6110, operatingProfit: 2470, margin: 75.3 },
  { month: 'Aug', grossProfit: 6330, operatingProfit: 2620, margin: 75.0 },
];

const customerGrowthData = [
  { month: 'Jan', enterprise: 214, midMarket: 612, smb: 312, churn: 18 },
  { month: 'Feb', enterprise: 221, midMarket: 638, smb: 326, churn: 21 },
  { month: 'Mar', enterprise: 233, midMarket: 671, smb: 348, churn: 16 },
  { month: 'Apr', enterprise: 241, midMarket: 702, smb: 361, churn: 15 },
  { month: 'May', enterprise: 256, midMarket: 736, smb: 382, churn: 19 },
  { month: 'Jun', enterprise: 271, midMarket: 772, smb: 407, churn: 17 },
  { month: 'Jul', enterprise: 286, midMarket: 806, smb: 429, churn: 14 },
  { month: 'Aug', enterprise: 302, midMarket: 842, smb: 456, churn: 13 },
];

const productivityData = [
  { team: 'Sales & BD', output: 88, automation: 34, focus: 74 },
  { team: 'Support', output: 91, automation: 41, focus: 79 },
  { team: 'Engineering', output: 84, automation: 28, focus: 81 },
  { team: 'Finance', output: 78, automation: 46, focus: 72 },
  { team: 'People Ops', output: 82, automation: 31, focus: 76 },
];

const healthDrivers = [
  { label: 'Revenue Growth Momentum', score: 92 },
  { label: 'Client Retention Index', score: 89 },
  { label: 'Delivery Schedule Confidence', score: 81 },
  { label: 'GST Compliance & Filing Health', score: 94 },
  { label: 'Team Capacity Utilization', score: 78 },
];

const executiveSummary = [
  { label: 'Quarterly Outlook', value: 'On Track', body: 'Q3 bookings pace is 6.8% above forecast with service expansion driving upside revenue.' },
  { label: 'Strategic Risk Exposure', value: '₹31.8 Lakhs', body: 'HDFC Capital remains in legal check due to pending GSTIN status and custom clause adjustments.' },
  { label: 'Action Recommendation', value: '24h window', body: 'Assign executive relationship manager to clear legal blocks and deploy Indian automated tax compliance checks.' },
];

const aiInsights = [
  { title: 'Tax & Compliance Audit Warning', impact: '₹12.4 Lakhs Potential Savings', body: 'Unmatched input tax credit (ITC) detected in Tally ERP database for vendor transactions in May. Resolve discrepancies before monthly deadline.', status: 'Critical' as Status },
  { title: 'Customer Expansion Signal', impact: '₹42.0 Lakhs Additional ARR', body: 'Reliance Health Group shows strong platform adoption and low support load. Initiate executive business review for upgrade.', status: 'Healthy' as Status },
  { title: 'Infrastructure Savings', impact: '₹6.2 Lakhs Savings Potential', body: 'AWS Mumbai region database instances are running 14% under-utilized. Rightsizing could reclaim significant margin.', status: 'Attention' as Status },
];

const recentActivities = [
  { time: '09:42', title: 'HDFC Capital moved to procurement stage', detail: 'Negotiations finalized at ₹31.8 Lakhs ARR. Legal review expected by Friday.', type: 'CRM' },
  { time: '09:18', title: 'TDS auto-calculation workflow run completed', detail: 'Calculated and logged tax deductions for all consultants for the month.', type: 'Automation' },
  { time: '08:54', title: 'GSTR-1 audit reconciliation reached 88%', detail: 'Reconciliation data compiled from CRM invoices, HR payroll, and ledger.', type: 'Compliance' },
  { time: '08:21', title: 'Support response SLA recovered to 97.4%', detail: 'Indian escalation coordinator assigned to high priority e-way bill issues.', type: 'Support' },
  { time: '07:55', title: 'Engineering resource utilization optimized', detail: 'Shifted developer focus to critical custom tax modules.', type: 'People' },
];

const quickActions = [
  { label: 'Execute Invoice Workflow', detail: 'Scan overdue invoices & auto-draft reminders', icon: Workflow, path: '/automation' },
  { label: 'Generate Board Review Pack', detail: 'Compile print-ready executive operations report', icon: FileText, path: '/reports' },
  { label: 'Manage Key Settings', detail: 'Configure Gemini API key and settings', icon: LockKeyhole, path: '/settings' },
  { label: 'Ask BharatOps Copilot', detail: 'Ask questions regarding sales, finance or compliance', icon: Bot, path: '/assistant' },
];

const teamLeaderboard = [
  { team: 'Customer Success (West)', score: 96, metric: '98.2% SLA, 12 saves' },
  { team: 'Enterprise Sales (North)', score: 92, metric: '₹42 Lakhs expansion generated' },
  { team: 'Compliance & Audit Ops', score: 89, metric: '31 mismatch cases resolved' },
  { team: 'Product Engineering', score: 84, metric: '8 releases, 0 rollbacks' },
];

const calendarItems = [
  { date: 'Jun 14', title: 'GST Filing Deadline Review', type: 'Compliance' },
  { date: 'Jun 16', title: 'HDFC Capital checkpoint call', type: 'CRM' },
  { date: 'Jun 18', title: 'TDS filing verification', type: 'Finance' },
  { date: 'Jun 21', title: 'Q3 resource roadmap finalize', type: 'HRMS' },
];

const auditLogs = [
  { time: '10:12', actor: 'Aarav Sharma', action: 'Exported monthly outstanding invoice ledger', area: 'Finance', severity: 'Low' },
  { time: '09:44', actor: 'Ishaan Verma', action: 'Escalated HDFC Capital risk level to High', area: 'CRM', severity: 'Medium' },
  { time: '09:07', actor: 'BharatOps AI Agent', action: 'Auto-scanned matching ITC anomalies', area: 'Automation', severity: 'Low' },
  { time: '08:32', actor: 'Security Admin', action: 'Updated user credentials mapping policy', area: 'Settings', severity: 'Medium' },
];

const workflowBuilderSteps = [
  { step: 'Event Trigger', value: 'Invoice goes overdue by 7 days', icon: Zap },
  { step: 'Reconciliation Check', value: 'AI Agent audits invoice history and customer risk', icon: Bot },
  { step: 'Communication', value: 'Draft custom polite reminder email with invoice link', icon: Mail },
  { step: 'Audit Record', value: 'Log transaction and schedule follow-up alert', icon: ShieldCheck },
];

const reportTemplates = [
  { name: 'Executive Operating Performance', owner: 'Founder Office', cadence: 'Weekly', format: 'PDF + CSV' },
  { name: 'Tax Reconciliation & GST Variance', owner: 'Finance Operations', cadence: 'Monthly', format: 'PDF' },
  { name: 'Enterprise Client Health Export', owner: 'Customer Success', cadence: 'Daily', format: 'CSV' },
  { name: 'AI Operations & ROI Summary', owner: 'Operations Desk', cadence: 'Weekly', format: 'PDF' },
];

const roleMatrix = [
  { role: 'Executive Founder', users: 8, permissions: 'Full access, workflow triggers, audit control', risk: 'Low' },
  { role: 'Operations Lead', users: 14, permissions: 'Manage configurations, databases, workflows', risk: 'Medium' },
  { role: 'Finance Analyst', users: 11, permissions: 'Invoice ledgers, tax compliance details', risk: 'Low' },
  { role: 'Customer Success Coordinator', users: 22, permissions: 'Ticket management, account updates', risk: 'Low' },
];

function App() {
  const [theme, setTheme] = useState<Theme>(() => (localStorage.getItem('theme') as Theme) || 'light');

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
    localStorage.setItem('theme', theme);
  }, [theme]);

  return <AppShell theme={theme} setTheme={setTheme} />;
}

function AppShell({ theme, setTheme }: { theme: Theme; setTheme: (theme: Theme) => void }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [sidebarCompact, setSidebarCompact] = useState(false);
  const [commandOpen, setCommandOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const location = useLocation();
  const active = navItems.find((item) => item.path === location.pathname) ?? navItems[0];

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        setCommandOpen(true);
      }
      if (event.key === 'Escape') {
        setCommandOpen(false);
        setNotificationsOpen(false);
        setProfileOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  useEffect(() => {
    setSidebarOpen(false);
  }, [location.pathname]);

  return (
    <div className="min-h-screen bg-[#fcfaf7] text-slate-900 dark:bg-[#0c0e17] dark:text-slate-100 animate-fade-in">
      {/* Saffron and Green top flag header border */}
      <div className="app-header-accent w-full sticky top-0 z-50" />
      <div className="flex min-h-screen">
        <Sidebar compact={sidebarCompact} mobileOpen={sidebarOpen} closeMobile={() => setSidebarOpen(false)} />
        <div className="flex min-w-0 flex-1 flex-col">
          <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/85 backdrop-blur-xl dark:border-slate-800 dark:bg-slate-950/80">
            <div className="flex h-16 items-center gap-3 px-4 sm:px-6">
              <button className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-slate-200 bg-white text-slate-700 shadow-sm dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200 lg:hidden" onClick={() => setSidebarOpen(true)} aria-label="Open navigation">
                <Menu size={18} />
              </button>
              <button className="hidden h-9 w-9 items-center justify-center rounded-md border border-slate-200 bg-white text-slate-700 shadow-sm dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200 lg:inline-flex hover:border-saffron-500 hover:text-saffron-600 transition-colors" onClick={() => setSidebarCompact(!sidebarCompact)} aria-label="Toggle sidebar">
                {sidebarCompact ? <PanelLeftOpen size={18} /> : <PanelLeftClose size={18} />}
              </button>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2 text-sm text-slate-500 dark:text-slate-400">
                  <span className="font-semibold text-saffron-600 dark:text-saffron-400">BharatOps AI</span>
                  <span>/</span>
                  <span className="truncate font-medium text-slate-900 dark:text-white">{active.label}</span>
                </div>
              </div>
              <button onClick={() => setCommandOpen(true)} className="hidden h-9 min-w-[280px] items-center gap-2 rounded-md border border-slate-200 bg-slate-50 px-3 text-left text-sm text-slate-500 shadow-sm transition hover:border-saffron-400 hover:bg-white dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400 dark:hover:border-saffron-800 md:flex">
                <Search size={16} />
                <span className="flex-1">Search accounts, GST filings, reports...</span>
                <kbd className="rounded border border-slate-200 bg-white px-1.5 py-0.5 text-[11px] text-slate-500 dark:border-slate-700 dark:bg-slate-950">Ctrl K</kbd>
              </button>
              <button className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-slate-200 bg-white text-slate-700 shadow-sm dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200 md:hidden" onClick={() => setCommandOpen(true)} aria-label="Search">
                <Search size={18} />
              </button>
              <button className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-slate-200 bg-white text-slate-700 shadow-sm dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200 hover:text-saffron-600 dark:hover:text-saffron-400 transition-colors" onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')} aria-label="Toggle theme">
                {theme === 'light' ? <Moon size={18} /> : <Sun size={18} />}
              </button>
              <div className="relative">
                <button className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-slate-200 bg-white text-slate-700 shadow-sm dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200 hover:text-saffron-600 transition-colors" onClick={() => setNotificationsOpen(!notificationsOpen)} aria-label="Notifications">
                  <Bell size={18} />
                  <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-saffron-500" />
                </button>
                {notificationsOpen && <NotificationPanel />}
              </div>
              <div className="relative">
                <button className="flex h-9 items-center gap-2 rounded-md border border-slate-200 bg-white pl-1.5 pr-2 text-sm shadow-sm dark:border-slate-800 dark:bg-slate-900 hover:border-saffron-400 transition-colors" onClick={() => setProfileOpen(!profileOpen)}>
                  <span className="grid h-6 w-6 place-items-center rounded bg-saffron-600 text-[11px] font-semibold text-white dark:bg-saffron-500">AS</span>
                  <span className="hidden font-medium sm:inline">Aarav Sharma</span>
                  <ChevronDown size={15} className="text-slate-500" />
                </button>
                {profileOpen && <ProfileMenu />}
              </div>
            </div>
          </header>
          <main className="flex-1 px-4 py-5 sm:px-6 lg:px-8">
            <Routes>
              <Route path="/" element={<Dashboard />} />
              <Route path="/crm" element={<CRM />} />
              <Route path="/hrms" element={<HRMS />} />
              <Route path="/projects" element={<Projects />} />
              <Route path="/finance" element={<Finance />} />
              <Route path="/support" element={<Support />} />
              <Route path="/reports" element={<Reports />} />
              <Route path="/automation" element={<Automation />} />
              <Route path="/assistant" element={<Assistant />} />
              <Route path="/settings" element={<SettingsPage />} />
            </Routes>
          </main>
        </div>
      </div>
      {commandOpen && <CommandPalette onClose={() => setCommandOpen(false)} />}
    </div>
  );
}

function Sidebar({ compact, mobileOpen, closeMobile }: { compact: boolean; mobileOpen: boolean; closeMobile: () => void }) {
  return (
    <>
      {mobileOpen && <button className="fixed inset-0 z-40 bg-slate-950/40 lg:hidden" onClick={closeMobile} aria-label="Close navigation" />}
      <aside className={`fixed inset-y-0 left-0 z-50 flex border-r border-slate-200 bg-white transition-transform dark:border-slate-800 dark:bg-[#0c0e17] lg:sticky lg:translate-x-0 ${mobileOpen ? 'translate-x-0' : '-translate-x-full'} ${compact ? 'w-[76px]' : 'w-72'}`}>
        <div className="flex min-w-0 flex-1 flex-col">
          <div className={`flex h-16 items-center border-b border-slate-200 px-4 dark:border-slate-800 ${compact ? 'justify-center' : 'justify-between'}`}>
            <div className="flex min-w-0 items-center gap-3">
              <div className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-saffron-600 text-white dark:bg-saffron-500 shadow-md shadow-saffron-500/10">
                <Sparkles size={18} />
              </div>
              {!compact && (
                <div className="min-w-0">
                  <div className="truncate text-sm font-bold tracking-tight text-slate-900 dark:text-white">BharatOps AI</div>
                  <div className="truncate text-xs text-slate-500 dark:text-slate-400">Indian Business OS</div>
                </div>
              )}
            </div>
            <button className="inline-flex h-8 w-8 items-center justify-center rounded-md text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-900 lg:hidden" onClick={closeMobile} aria-label="Close navigation">
              <X size={18} />
            </button>
          </div>
          <nav className="flex-1 space-y-1 overflow-y-auto p-3">
            {navItems.map((item) => (
              <NavLink
                key={item.path}
                to={item.path}
                end={item.path === '/'}
                className={({ isActive }) =>
                  `group flex h-10 items-center gap-3 rounded-md px-3 text-sm font-medium transition ${compact ? 'justify-center' : ''} ${
                    isActive
                      ? 'bg-gradient-to-r from-saffron-500 to-saffron-600 text-white shadow-sm shadow-saffron-500/20'
                      : 'text-slate-600 hover:bg-slate-50 hover:text-slate-950 dark:text-slate-400 dark:hover:bg-slate-900 dark:hover:text-white'
                  }`
                }
                title={item.label}
              >
                <item.icon size={18} className="shrink-0" />
                {!compact && <span className="truncate">{item.label}</span>}
              </NavLink>
            ))}
          </nav>
          {!compact && (
            <div className="m-3 rounded-lg border border-orange-100 bg-[#fdfaf5] p-3 dark:border-orange-950/20 dark:bg-[#1b1712]">
              <div className="flex items-center gap-2 text-sm font-semibold">
                <ShieldCheck size={16} className="text-emerald-600 dark:text-emerald-400" />
                GST Audit Compliance
              </div>
              <p className="mt-2 text-xs leading-5 text-slate-500 dark:text-slate-400">GSTR-1 & TDS reconciliation is 88% complete for June.</p>
              <div className="mt-3 h-1.5 rounded-full bg-slate-200 dark:bg-slate-800">
                <div className="h-1.5 rounded-full bg-emerald-500" style={{ width: '88%' }} />
              </div>
            </div>
          )}
        </div>
      </aside>
    </>
  );
}

function PageHeader({ title, description, action }: { title: string; description: string; action?: string }) {
  return (
    <div className="mb-5 flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">{title}</h1>
        <p className="mt-1 max-w-3xl text-sm text-slate-500 dark:text-slate-400">{description}</p>
      </div>
      {action && (
        <button className="inline-flex h-9 items-center justify-center gap-2 rounded-md bg-saffron-600 hover:bg-saffron-700 px-3 text-sm font-medium text-white shadow-sm transition-all dark:bg-saffron-600 dark:hover:bg-saffron-700">
          <Plus size={16} />
          {action}
        </button>
      )}
    </div>
  );
}

function Card({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  return <section className={`rounded-lg border border-slate-200/80 bg-white shadow-indian-card dark:border-slate-800/80 dark:bg-[#121422] ${className}`}>{children}</section>;
}

function MetricCard({
  label,
  value,
  delta,
  detail,
  tone,
  icon: Icon,
}: {
  label: string;
  value: string;
  delta: string;
  detail: string;
  tone: string;
  icon: React.ComponentType<{ size?: number; className?: string }>;
}) {
  return (
    <Card className="p-4 india-card-hover border-t-2 border-t-saffron-500/50">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wide">{label}</div>
          <div className="mt-2 text-2xl font-bold tracking-tight">{value}</div>
        </div>
        <div className="grid h-9 w-9 shrink-0 place-items-center rounded-md bg-saffron-50 dark:bg-saffron-950/30 text-saffron-600 dark:text-saffron-400 shadow-inner">
          <Icon size={17} />
        </div>
      </div>
      <div className="mt-3 flex items-center justify-between gap-3 text-sm">
        <span className={`font-semibold ${tone}`}>{delta}</span>
        <span className="truncate text-slate-400 text-xs">{detail}</span>
      </div>
    </Card>
  );
}

function Dashboard() {
  return (
    <div className="animate-slide-up">
      <PageHeader title="Executive Overview" description="Enterprise performance workspace covering revenue, GST compliance, operational roadmap, and automation ROI." action="Launch agent" />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-6">
        {dashboardKpis.map((kpi) => (
          <MetricCard key={kpi.label} {...kpi} />
        ))}
      </div>

      <div className="mt-4 grid gap-4 xl:grid-cols-[1.25fr_0.75fr]">
        <Card className="p-4">
          <SectionTitle title="Operating Summary" meta="Q3 Board brief" />
          <div className="mt-4 grid gap-3 md:grid-cols-3">
            {executiveSummary.map((item) => (
              <div key={item.label} className="rounded-md border border-orange-50/70 bg-orange-50/30 p-4 dark:border-orange-950/10 dark:bg-orange-950/10">
                <div className="text-xs font-bold uppercase tracking-wide text-saffron-600 dark:text-saffron-400">{item.label}</div>
                <div className="mt-2 text-lg font-bold">{item.value}</div>
                <p className="mt-2 text-xs leading-5 text-slate-500 dark:text-slate-400">{item.body}</p>
              </div>
            ))}
          </div>
        </Card>
        <Card className="p-4">
          <SectionTitle title="Business Health Score" meta="AI Ledger analysis" />
          <div className="mt-4 flex flex-col gap-5 sm:flex-row sm:items-center xl:flex-col xl:items-stretch 2xl:flex-row 2xl:items-center">
            <div className="relative mx-auto grid h-36 w-36 place-items-center rounded-full bg-slate-50 dark:bg-slate-900 shadow-inner">
              <div className="absolute inset-3 rounded-full border-[10px] border-emerald-500" />
              <div className="absolute inset-3 rounded-full border-[10px] border-r-saffron-500 border-t-saffron-500 border-b-transparent border-l-transparent opacity-70" />
              <div className="grid h-24 w-24 place-items-center rounded-full bg-white text-center shadow-sm dark:bg-[#121422]">
                <div>
                  <div className="text-3xl font-extrabold text-slate-900 dark:text-white">86</div>
                  <div className="text-[10px] font-bold uppercase tracking-widest text-emerald-600 dark:text-emerald-400">Healthy</div>
                </div>
              </div>
            </div>
            <div className="min-w-0 flex-1 space-y-3">
              {healthDrivers.map((driver) => (
                <ProgressRow key={driver.label} label={driver.label} value={driver.score} compact />
              ))}
            </div>
          </div>
        </Card>
      </div>

      <div className="mt-4 grid gap-4 xl:grid-cols-[1.45fr_1fr]">
        <Card className="p-4">
          <SectionTitle title="Revenue Analytics" meta="INR in Thousands (₹)" />
          <div className="mt-4 h-80">
            <ResponsiveContainer>
              <AreaChart data={revenueAnalytics}>
                <defs>
                  <linearGradient id="recurringRevenue" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#138808" stopOpacity={0.25} />
                    <stop offset="95%" stopColor="#138808" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="expansionRevenue" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#FF9933" stopOpacity={0.25} />
                    <stop offset="95%" stopColor="#FF9933" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="currentColor" className="text-slate-100 dark:text-slate-800" />
                <XAxis dataKey="month" tickLine={false} axisLine={false} tick={{ fontSize: 11 }} />
                <YAxis tickLine={false} axisLine={false} tick={{ fontSize: 11 }} />
                <Tooltip contentStyle={{ borderRadius: 8, border: '1px solid #e2e8f0' }} />
                <Area type="monotone" dataKey="recurring" name="Recurring Revenue" stroke="#138808" fill="url(#recurringRevenue)" strokeWidth={2} />
                <Area type="monotone" dataKey="expansion" name="Expansion Revenue" stroke="#FF9933" fill="url(#expansionRevenue)" strokeWidth={2} />
                <Line type="monotone" dataKey="forecast" name="AI Forecast" stroke="#1C4F9C" strokeWidth={2} dot={false} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Card>
        <Card className="p-4">
          <SectionTitle title="Profit Trends" meta="INR in Thousands (₹)" />
          <div className="mt-4 h-80">
            <ResponsiveContainer>
              <LineChart data={profitTrendData}>
                <CartesianGrid strokeDasharray="3 3" stroke="currentColor" className="text-slate-100 dark:text-slate-800" />
                <XAxis dataKey="month" tickLine={false} axisLine={false} tick={{ fontSize: 11 }} />
                <YAxis tickLine={false} axisLine={false} tick={{ fontSize: 11 }} />
                <Tooltip contentStyle={{ borderRadius: 8, border: '1px solid #e2e8f0' }} />
                <Line type="monotone" dataKey="grossProfit" name="Gross Profit" stroke="#138808" strokeWidth={2} dot={false} />
                <Line type="monotone" dataKey="operatingProfit" name="Operating Profit" stroke="#FF9933" strokeWidth={2} dot={false} />
                <Line type="monotone" dataKey="margin" name="Gross Margin %" stroke="#1C4F9C" strokeWidth={2} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>

      <div className="mt-4 grid gap-4 xl:grid-cols-2">
        <Card className="p-4">
          <SectionTitle title="Client Base Expansion" meta="Active logos" />
          <div className="mt-4 h-72">
            <ResponsiveContainer>
              <ComposedChart data={customerGrowthData}>
                <CartesianGrid strokeDasharray="3 3" stroke="currentColor" className="text-slate-100 dark:text-slate-800" />
                <XAxis dataKey="month" tickLine={false} axisLine={false} tick={{ fontSize: 11 }} />
                <YAxis tickLine={false} axisLine={false} tick={{ fontSize: 11 }} />
                <Tooltip contentStyle={{ borderRadius: 8, border: '1px solid #e2e8f0' }} />
                <Bar dataKey="enterprise" name="Enterprise" stackId="customers" fill="#1C4F9C" radius={[0, 0, 0, 0]} />
                <Bar dataKey="midMarket" name="Mid-market" stackId="customers" fill="#FF9933" radius={[0, 0, 0, 0]} />
                <Bar dataKey="smb" name="SMB" stackId="customers" fill="#138808" radius={[4, 4, 0, 0]} />
                <Line type="monotone" dataKey="churn" name="Accounts Churned" stroke="#ea580c" strokeWidth={2} dot={false} />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        </Card>
        <Card className="p-4">
          <SectionTitle title="Employee Productivity" meta="Team health stats" />
          <div className="mt-4 h-72">
            <ResponsiveContainer>
              <BarChart data={productivityData} layout="vertical" margin={{ left: 16 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="currentColor" className="text-slate-100 dark:text-slate-800" />
                <XAxis type="number" tickLine={false} axisLine={false} tick={{ fontSize: 11 }} />
                <YAxis type="category" dataKey="team" tickLine={false} axisLine={false} width={100} tick={{ fontSize: 11 }} />
                <Tooltip contentStyle={{ borderRadius: 8, border: '1px solid #e2e8f0' }} />
                <Bar dataKey="output" name="Productive Output" fill="#138808" radius={[0, 4, 4, 0]} />
                <Bar dataKey="focus" name="Engagement Score" fill="#FF9933" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>

      <div className="mt-4 grid gap-4 xl:grid-cols-[1fr_1fr]">
        <Card className="p-4">
          <SectionTitle title="Compliance & Operations Insights" meta="AI Analysis" />
          <div className="mt-4 space-y-3">
            {aiInsights.map((insight) => (
              <div key={insight.title} className="rounded-md border border-slate-100 dark:border-slate-800 p-3 hover:border-saffron-300 dark:hover:border-saffron-800 transition-colors">
                <div className="flex items-center justify-between gap-3">
                  <div className="font-semibold text-sm">{insight.title}</div>
                  <StatusPill status={insight.status} />
                </div>
                <div className="mt-2 text-xs font-bold text-saffron-600 dark:text-saffron-400">{insight.impact}</div>
                <p className="mt-1 text-xs leading-5 text-slate-500 dark:text-slate-400">{insight.body}</p>
              </div>
            ))}
          </div>
        </Card>
        <RecentActivityFeed />
      </div>

      <div className="mt-4 grid gap-4 xl:grid-cols-3">
        <QuickActionsPanel />
        <TeamLeaderboard />
        <CalendarView />
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-3">
        <ProjectList />
        <PipelineTable />
      </div>
    </div>
  );
}

function CRM() {
  return (
    <div className="animate-slide-up">
      <PageHeader title="CRM Portal" description="Client onboarding status, relationship managers, expansion mapping, and regulatory checklists." action="Add corporate account" />
      <div className="grid gap-4 lg:grid-cols-[1.4fr_1fr]">
        <PipelineTable expanded />
        <Card className="p-4">
          <SectionTitle title="Sales Funnel Value" meta="₹2.18 Crores weighted" />
          <div className="mt-5 h-72">
            <ResponsiveContainer>
              <BarChart data={[{ stage: 'Qualified', value: 420 }, { stage: 'Evaluation', value: 620 }, { stage: 'GST Check', value: 390 }, { stage: 'Legal review', value: 510 }, { stage: 'Finalization', value: 240 }]}>
                <CartesianGrid strokeDasharray="3 3" stroke="currentColor" className="text-slate-100 dark:text-slate-800" />
                <XAxis dataKey="stage" tickLine={false} axisLine={false} tick={{ fontSize: 11 }} />
                <YAxis tickLine={false} axisLine={false} tick={{ fontSize: 11 }} />
                <Tooltip />
                <Bar dataKey="value" fill="#FF9933" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>
    </div>
  );
}

function HRMS() {
  return (
    <div className="animate-slide-up">
      <PageHeader title="HRMS Workspace" description="Workforce planning, PF/ESI contributions status, hiring pipelines, and resource allocations." action="Raise hiring requisition" />
      <div className="grid gap-4 xl:grid-cols-[1fr_1.2fr]">
        <Card className="p-4">
          <SectionTitle title="Resources Utilization" meta="Rolling 30 days" />
          <div className="mt-4 space-y-4">
            {departments.map((dept) => <ProgressRow key={dept.name} label={`${dept.name} · ${dept.headcount} employees`} value={dept.utilization} />)}
          </div>
        </Card>
        <Card className="p-4">
          <SectionTitle title="Recruitment Pipeline" meta="22 active positions" />
          <DataTable headers={['Role Title', 'Interview Stage', 'Active Candidates', 'Target SLA']}>
            {[
              ['Senior Solutions Engineer', 'Final panel', '4', 'On track'],
              ['Product Operations Lead', 'Screening', '18', 'At risk'],
              ['Revenue Analyst', 'Offer letter stage', '1', 'On track'],
              ['Customer Success Lead', 'HR screening', '9', 'On track'],
            ].map((row) => <TableRow key={row[0]} row={row} />)}
          </DataTable>
        </Card>
      </div>
    </div>
  );
}

function Projects() {
  return (
    <div className="animate-slide-up">
      <PageHeader title="Project Deliveries" description="Monitor customer integrations, milestones, e-invoicing updates, and delivery bottlenecks." action="Create implementation project" />
      <ProjectList expanded />
    </div>
  );
}

function Finance() {
  return (
    <div className="animate-slide-up">
      <PageHeader title="Finance & Tax Ledger" description="Reconcile outstanding invoices, GST filings (GSTR-1/3B), and verify TDS allocations." action="Generate tax invoice" />
      <div className="grid gap-4 lg:grid-cols-3">
        {[
          ['Estimated Cash Runway', '29 months', '+2 months'],
          ['Average Profit Margin', '78.6%', '+1.9%'],
          ['Outstanding Receivables', '₹18.19 Lakhs', '-8.1%'],
        ].map(([label, value, delta]) => (
          <Card key={label} className="p-4 border-t-2 border-t-saffron-500">
            <div className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wide">{label}</div>
            <div className="mt-2 text-2xl font-bold">{value}</div>
            <div className="mt-2 text-sm font-semibold text-emerald-600 dark:text-emerald-400">{delta}</div>
          </Card>
        ))}
      </div>
      <Card className="mt-4 p-4">
        <SectionTitle title="Revenue vs Expenses Trend" meta="INR in Thousands (₹)" />
        <div className="mt-4 h-80">
          <ResponsiveContainer>
            <LineChart data={revenueData}>
              <CartesianGrid strokeDasharray="3 3" stroke="currentColor" className="text-slate-100 dark:text-slate-800" />
              <XAxis dataKey="month" tickLine={false} axisLine={false} tick={{ fontSize: 11 }} />
              <YAxis tickLine={false} axisLine={false} tick={{ fontSize: 11 }} />
              <Tooltip />
              <Line dataKey="revenue" name="Inflow Revenue" stroke="#138808" strokeWidth={2} dot={false} />
              <Line dataKey="expenses" name="Outflow Expenses" stroke="#FF9933" strokeWidth={2} dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </Card>
    </div>
  );
}

function Support() {
  return (
    <div className="animate-slide-up">
      <PageHeader title="Client Support Desks" description="Customer support queues, sentiment tracking, and e-way bill generation helpdesk." action="Create support ticket" />
      <div className="grid gap-4 lg:grid-cols-[1fr_1.4fr]">
        <Card className="p-4">
          <SectionTitle title="Daily Ticket Distribution" meta="Today" />
          <div className="mt-4 h-72">
            <ResponsiveContainer>
              <PieChart>
                <Pie data={supportData} dataKey="value" innerRadius={62} outerRadius={96} paddingAngle={3}>
                  {supportData.map((entry) => <Cell key={entry.name} fill={entry.color} />)}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="grid grid-cols-3 gap-2 text-center text-xs">
            {supportData.map((item) => <div key={item.name} className="rounded-md bg-slate-50 dark:bg-slate-900 p-2"><div className="font-bold text-slate-800 dark:text-slate-200">{item.value}%</div><div className="text-slate-500 text-[10px]">{item.name}</div></div>)}
          </div>
        </Card>
        <Card className="p-4">
          <SectionTitle title="Urgent Customer Queries" meta="Priority queue" />
          <DataTable headers={['ID', 'Account Name', 'Issue details', 'Severity', 'Age']}>
            {tickets.map((ticket) => <TableRow key={ticket.id} row={[ticket.id, ticket.account, ticket.issue, ticket.priority, ticket.age]} />)}
          </DataTable>
        </Card>
      </div>
    </div>
  );
}

function Reports() {
  const [selectedReport, setSelectedReport] = useState(reportTemplates[0].name);

  return (
    <div className="animate-slide-up">
      <PageHeader title="Compliance Reports" description="Generate Board-ready PDF/CSV performance folders covering operational and financial metrics." action="Compile report pack" />
      <Card className="mb-4 p-4">
        <SectionTitle title="Operations Report Compiler" meta="PDF and CSV outputs" />
        <div className="mt-4 grid gap-3 lg:grid-cols-[1fr_auto_auto]">
          <select value={selectedReport} onChange={(event) => setSelectedReport(event.target.value)} className="h-10 rounded-md border border-slate-200 bg-white px-3 text-sm outline-none dark:border-slate-850 dark:bg-slate-900 dark:text-white dark:border-slate-800">
            {reportTemplates.map((report) => (
              <option key={report.name}>{report.name}</option>
            ))}
          </select>
          <button onClick={() => exportReportCsv(selectedReport)} className="inline-flex h-10 items-center justify-center gap-2 rounded-md border border-slate-200 bg-white px-3 text-sm font-semibold text-slate-700 shadow-sm hover:bg-slate-50 dark:border-slate-850 dark:bg-[#121422] dark:text-slate-200 dark:hover:bg-slate-900 dark:border-slate-800">
            <Download size={16} />
            CSV Export
          </button>
          <button onClick={() => exportReportPdf(selectedReport)} className="inline-flex h-10 items-center justify-center gap-2 rounded-md bg-saffron-600 hover:bg-saffron-700 px-3 text-sm font-semibold text-white shadow-sm transition-all dark:bg-saffron-600 dark:hover:bg-saffron-700">
            <FileText size={16} />
            PDF Export
          </button>
        </div>
        <DataTable headers={['Report Template', 'Lead Owner', 'Audit Cadence', 'Available formats']}>
          {reportTemplates.map((report) => <TableRow key={report.name} row={[report.name, report.owner, report.cadence, report.format]} />)}
        </DataTable>
      </Card>
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {['Board Operations Pack', 'Revenue & Sales Projection', 'Client Health Indicators', 'HR & Resource Allocation', 'Tax Reconciliations (GST)', 'Automation ROI Summary'].map((report, index) => (
          <Card key={report} className="p-4 hover:border-saffron-300 transition-colors">
            <div className="flex items-center gap-3">
              <div className="grid h-10 w-10 place-items-center rounded-md bg-saffron-50 text-saffron-600 dark:bg-saffron-950/20 dark:text-saffron-400">
                <FileBarChart2 size={18} />
              </div>
              <div>
                <div className="font-semibold text-sm">{report}</div>
                <div className="text-xs text-slate-400">Compiled {index + 1}h ago</div>
              </div>
            </div>
            <p className="mt-4 text-xs leading-5 text-slate-500 dark:text-slate-400">Includes historical tax ledgers, variance alerts, operational parameters, and executive summaries.</p>
          </Card>
        ))}
      </div>
    </div>
  );
}

function Automation() {
  const [command, setCommand] = useState('Show overdue invoices and draft reminder emails');
  const [isRunning, setIsRunning] = useState(false);
  const [workflowError, setWorkflowError] = useState<string | null>(null);
  const [workflowResult, setWorkflowResult] = useState<OverdueInvoiceWorkflowResult | null>(null);

  const runWorkflow = async () => {
    setIsRunning(true);
    setWorkflowError(null);

    try {
      const result = await runOverdueInvoiceWorkflow(command);
      setWorkflowResult(result);
    } catch (error) {
      setWorkflowError(error instanceof Error ? error.message : 'Unable to execute automated invoice reconciliation workflow.');
    } finally {
      setIsRunning(false);
    }
  };

  return (
    <div className="animate-slide-up">
      <PageHeader title="Automation Center" description="Deploy AI automated workflows for GST inputs matching, invoice reconciliation, and customer follow-ups." action="Add custom automation" />
      <WorkflowAutomationBuilder />
      <Card className="mb-4 overflow-hidden">
        <div className="border-b border-slate-200 dark:border-slate-800 p-4">
          <SectionTitle title="Run Invoice Reconciliation Workflow" meta="Finance AI Agent" />
          <p className="mt-2 text-xs leading-5 text-slate-500 dark:text-slate-400">Provide an operational prompt, execute the automated process, audit outstanding collections, and download reminders.</p>
        </div>
        <div className="p-4">
          <div className="flex flex-col gap-3 lg:flex-row">
            <div className="flex min-h-11 flex-1 items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 dark:border-slate-800 dark:bg-slate-900">
              <Command size={17} className="shrink-0 text-slate-400" />
              <input value={command} onChange={(event) => setCommand(event.target.value)} className="min-w-0 flex-1 bg-transparent text-sm outline-none dark:text-white" placeholder="Provide automation instruction for BharatOps Agent..." />
            </div>
            <button onClick={runWorkflow} disabled={isRunning} className="inline-flex h-11 items-center justify-center gap-2 rounded-md bg-saffron-600 hover:bg-saffron-700 px-4 text-sm font-semibold text-white shadow-sm transition-all disabled:opacity-75">
              {isRunning ? <Loader2 size={17} className="animate-spin" /> : <Zap size={17} />}
              {isRunning ? 'Running automated audit...' : 'Run automation'}
            </button>
            <button onClick={() => workflowResult && exportInvoiceReport(workflowResult)} disabled={!workflowResult} className="inline-flex h-11 items-center justify-center gap-2 rounded-md border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-700 shadow-sm hover:bg-slate-50 disabled:opacity-50 dark:border-slate-800 dark:bg-[#121422] dark:text-slate-200 dark:hover:bg-slate-900">
              <Download size={17} />
              Export report
            </button>
          </div>
          {workflowError && <div className="mt-3 rounded-md border border-rose-250 bg-rose-50 p-3 text-xs text-rose-700 dark:border-rose-900/40 dark:bg-rose-950/20 dark:text-rose-300">{workflowError}</div>}
        </div>
      </Card>

      {workflowResult && <InvoiceAutomationReport result={workflowResult} />}

      <Card className="p-4">
        <SectionTitle title="Active Automations Statistics" meta="3,121 runs this month" />
        <DataTable headers={['Automation Workstream', 'Total Executions', 'Operational Hours Saved', 'Current Status']}>
          {automations.map((automation) => <TableRow key={automation.name} row={[automation.name, automation.runs, automation.saved, automation.status]} statusIndex={3} />)}
        </DataTable>
      </Card>
    </div>
  );
}

function InvoiceAutomationReport({ result }: { result: OverdueInvoiceWorkflowResult }) {
  return (
    <div className="mb-4 space-y-4 animate-fade-in">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[
          ['Active Ledger Records Audited', result.totalInvoicesAnalyzed.toString(), 'Corporate customer database'],
          ['Reconciliation Mismatch Count', result.overdueCount.toString(), 'Direct payment outstanding'],
          ['Total Outstanding Amount', formatInr(result.totalOverdueAmount), 'Outstanding accounts receivable'],
          ['Highest Outstanding Account', result.highestRiskCustomer, 'Priority action candidate'],
        ].map(([label, value, detail]) => (
          <Card key={label} className="p-4 border-t-2 border-t-saffron-500">
            <div className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wide">{label}</div>
            <div className="mt-2 truncate text-2xl font-bold">{value}</div>
            <div className="mt-2 text-xs text-slate-400">{detail}</div>
          </Card>
        ))}
      </div>

      <div className="grid gap-4 xl:grid-cols-[1fr_0.9fr]">
        <Card className="p-4">
          <SectionTitle title="AI Agent Findings Brief" meta="Business analysis" />
          <div className="mt-4 whitespace-pre-wrap rounded-md border border-orange-50/20 bg-[#fdfbf7] dark:bg-slate-900/50 p-4 text-xs leading-6 text-slate-700 dark:text-slate-300 border-l-4 border-l-saffron-500">{result.aiAnalysis}</div>
        </Card>
        <Card className="p-4">
          <SectionTitle title="Automated Checklist Steps" meta={new Date(result.generatedAt).toLocaleTimeString()} />
          <div className="mt-4 space-y-3">
            {[
              'Scanned customer invoice ledgers in Tally ERP',
              'Analyzed credit days and payment terms alignment',
              'Calculated exact days overdue and outstanding values',
              'Auto-drafted custom email alerts with transaction details',
              'Compiled downloadable CSV/PDF audit package',
            ].map((step) => (
              <div key={step} className="flex items-center gap-3 rounded-md border border-slate-100 dark:border-slate-800 p-3 text-xs dark:bg-slate-900/30">
                <CheckCircle2 size={17} className="shrink-0 text-emerald-600 dark:text-emerald-400" />
                {step}
              </div>
            ))}
          </div>
        </Card>
      </div>

      <Card className="p-4">
        <SectionTitle title="Outstanding Receivables Audit Ledger" meta={`${result.overdueCount} accounts outstanding`} />
        <DataTable headers={['Invoice ID', 'Client Name', 'Total Amount', 'Due date', 'Days overdue', 'Risk Assessment', 'Relation Manager']}>
          {result.invoices.map((invoice) => (
            <TableRow
              key={invoice.id}
              row={[invoice.id, invoice.customer, formatInr(invoice.amount), invoice.dueDate, invoice.daysOverdue.toString(), invoice.riskLevel, invoice.accountOwner]}
              statusIndex={5}
            />
          ))}
        </DataTable>
      </Card>

      <div className="grid gap-4 xl:grid-cols-2">
        {result.invoices.map((invoice) => (
          <Card key={`${invoice.id}-email`} className="p-4 border-l-4 border-l-saffron-500 hover:shadow-md transition-shadow">
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="flex items-center gap-2 font-bold text-sm">
                  <Mail size={17} className="text-saffron-500" />
                  {invoice.customer}
                </div>
                <div className="mt-1 text-xs text-slate-500 dark:text-slate-400 font-medium">
                  {invoice.id} · {formatInr(invoice.amount)} · {invoice.daysOverdue} days overdue
                </div>
              </div>
              <span className="rounded-full bg-orange-50 dark:bg-orange-950/20 px-2 py-1 text-[10px] font-bold text-saffron-600 dark:text-saffron-400">{invoice.reminderEmail.generatedBy} Agent</span>
            </div>
            <div className="mt-4 rounded-md border border-slate-200 dark:border-slate-800 bg-[#fefbf7] dark:bg-slate-900/40 p-3">
              <div className="text-xs font-bold text-slate-800 dark:text-slate-200">{invoice.reminderEmail.subject}</div>
              <div className="mt-3 whitespace-pre-wrap text-xs leading-5 text-slate-600 dark:text-slate-350">{invoice.reminderEmail.body}</div>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}

function formatInr(amount: number) {
  return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(amount);
}

function exportInvoiceReport(result: OverdueInvoiceWorkflowResult) {
  const headers = Object.keys(result.exportRows[0] ?? {});
  const rows = result.exportRows.map((row) => headers.map((header) => csvEscape(row[header])).join(','));
  const summary = [
    ['command', result.command],
    ['generatedAt', result.generatedAt],
    ['totalInvoicesAnalyzed', result.totalInvoicesAnalyzed],
    ['overdueCount', result.overdueCount],
    ['totalOverdueAmount', result.totalOverdueAmount],
    ['highestRiskCustomer', result.highestRiskCustomer],
  ].map((row) => row.map(csvEscape).join(','));
  const csv = [...summary, '', headers.join(','), ...rows].join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `bharatops-outstanding-invoices-${new Date().toISOString().slice(0, 10)}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

function exportReportCsv(reportName: string) {
  const rows = [
    ['report', reportName],
    ['generatedAt', new Date().toISOString()],
    ['ARR run-rate', '₹8.42 Crores'],
    ['grossMargin', '74.8%'],
    ['businessHealthScore', '86'],
    ['openPipeline', '₹2.18 Crores'],
    ['gstComplianceAttainment', '94.1%'],
  ];
  const csv = rows.map((row) => row.map(csvEscape).join(',').replaceAll('₹', 'INR ')).join('\n');
  downloadBlob(csv, `bharatops-${slugify(reportName)}.csv`, 'text/csv;charset=utf-8;');
}

function exportReportPdf(reportName: string) {
  const html = `
    <html>
      <head>
        <title>${reportName}</title>
        <style>
          body { font-family: Inter, Arial, sans-serif; padding: 40px; color: #1e293b; background: #fafaf9; }
          h1 { margin: 0 0 8px; color: #ea580c; border-bottom: 2px solid #ff9933; padding-bottom: 10px; }
          .meta { color: #64748b; font-size: 13px; margin-bottom: 30px; }
          .grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 16px; margin-bottom: 30px; }
          .card { border: 1px solid #e2e8f0; border-radius: 8px; padding: 20px; background: white; box-shadow: 0 2px 4px rgba(0,0,0,0.02); }
          .label { color: #64748b; font-size: 11px; text-transform: uppercase; font-weight: 600; letter-spacing: 0.5px; }
          .value { font-size: 24px; font-weight: 700; margin-top: 6px; color: #0f172a; }
          .desc { font-size: 14px; line-height: 1.6; color: #475569; }
        </style>
      </head>
      <body>
        <h1>${reportName}</h1>
        <div class="meta">Generated by BharatOps AI on ${new Date().toLocaleString()}</div>
        <div class="grid">
          <div class="card"><div class="label">ARR Run-rate</div><div class="value">INR 8.42 Crores</div></div>
          <div class="card"><div class="label">Gross margin</div><div class="value">74.8%</div></div>
          <div class="card"><div class="label">Business health score</div><div class="value">86/100</div></div>
          <div class="card"><div class="label">GST Audit Compliance</div><div class="value">94.1%</div></div>
        </div>
        <h2>Executive Summary Brief</h2>
        <p class="desc">Operational pipeline matches projections for Q3. Sales expansion momentum is strong. Core compliance tasks (including tax deductions at source and monthly GST submissions) remain fully synced with Tally integration scripts. Outstanding collections workflow is active to reconcile delayed payments.</p>
      </body>
    </html>
  `;
  const printWindow = window.open('', '_blank', 'width=920,height=720');
  if (!printWindow) return;
  printWindow.document.write(html);
  printWindow.document.close();
  printWindow.focus();
  printWindow.print();
}

function downloadBlob(content: string, filename: string, type: string) {
  const blob = new Blob([content], { type });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

function slugify(value: string) {
  return value.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
}

function csvEscape(value: string | number | undefined) {
  const stringValue = String(value ?? '');
  return `"${stringValue.replaceAll('"', '""')}"`;
}

type ChatMessage = {
  id: string;
  role: 'assistant' | 'user';
  text: string;
  isSimulated?: boolean;
};

function Assistant() {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'init-1',
      role: 'assistant',
      text: 'Namaste! Welcome to BharatOps AI Assistant. I am connected to your Tally ERP, CRM pipeline, and HRMS records. How can I help you analyze, summarize, or automate your business operations today?'
    }
  ]);
  const [inputValue, setInputValue] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Check if API Key is configured
  const hasApiKey = !!(localStorage.getItem('VITE_GEMINI_API_KEY') || import.meta.env.VITE_GEMINI_API_KEY);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isGenerating]);

  const handleSendMessage = async (textToSend: string) => {
    if (!textToSend.trim() || isGenerating) return;

    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      role: 'user',
      text: textToSend
    };

    setMessages((prev) => [...prev, userMsg]);
    setInputValue('');
    setIsGenerating(true);

    try {
      // Prompt construction for the agent
      const prompt = `User request: ${textToSend}\nProvide a comprehensive, professional, business operations response. Include data-driven insights, metrics in INR (Rupees), risk analysis, or next steps where applicable.`;
      
      const response = await generateGeminiResponse(prompt, {
        temperature: 0.35,
        maxOutputTokens: 1000
      });

      const assistantMsg: ChatMessage = {
        id: `assistant-${Date.now()}`,
        role: 'assistant',
        text: response.text,
        isSimulated: response.isSimulated
      };

      setMessages((prev) => [...prev, assistantMsg]);
    } catch (error) {
      const errorMsg: ChatMessage = {
        id: `assistant-err-${Date.now()}`,
        role: 'assistant',
        text: `Error generating response: ${error instanceof Error ? error.message : 'Unknown error'}`
      };
      setMessages((prev) => [...prev, errorMsg]);
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="animate-slide-up grid gap-4 xl:grid-cols-[1.3fr_0.7fr]">
      <Card className="overflow-hidden flex flex-col h-[calc(100vh-12rem)] min-h-[480px]">
        <div className="border-b border-slate-200 dark:border-slate-800 p-4 flex items-center justify-between">
          <SectionTitle title="BharatOps Copilot" meta="Tally, CRM, HRMS integrations active" />
          {!hasApiKey && (
            <span className="text-[10px] font-bold bg-amber-50 dark:bg-amber-950/20 text-saffron-600 dark:text-saffron-400 px-2 py-0.5 rounded-full ring-1 ring-amber-500/20">
              Simulation Mode
            </span>
          )}
        </div>
        
        <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-50/50 dark:bg-slate-900/20">
          {messages.map((msg) => (
            <div key={msg.id} className="animate-fade-in">
              <ChatBubble role={msg.role} text={msg.text} isSimulated={msg.isSimulated} />
            </div>
          ))}
          {isGenerating && (
            <div className="flex justify-start">
              <div className="bg-slate-100 dark:bg-slate-800 text-slate-500 rounded-lg px-4 py-3 text-xs flex items-center gap-2 font-medium">
                <Loader2 size={14} className="animate-spin text-saffron-500" />
                BharatOps Agent is analyzing corporate data...
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        <div className="border-t border-slate-200 dark:border-slate-800 p-4 bg-white dark:bg-[#121422]">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSendMessage(inputValue);
            }}
            className="flex gap-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 p-2 focus-within:ring-1 focus-within:ring-saffron-500"
          >
            <input
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              className="min-w-0 flex-1 bg-transparent px-2 text-sm outline-none dark:text-white"
              placeholder="Ask BharatOps Copilot to audit logs, review sales risk, or analyze budgets..."
              disabled={isGenerating}
            />
            <button
              type="submit"
              disabled={isGenerating || !inputValue.trim()}
              className="inline-flex h-9 items-center gap-2 rounded-md bg-saffron-600 hover:bg-saffron-700 px-4 text-sm font-semibold text-white shadow-sm transition-all disabled:opacity-50"
            >
              <Zap size={15} />
              Run
            </button>
          </form>
          {!hasApiKey && (
            <p className="mt-2 text-[10px] text-slate-400 text-center">
              Running simulation mode. Add your Gemini API key in <NavLink to="/settings" className="text-saffron-600 dark:text-saffron-400 font-bold hover:underline">Settings</NavLink> to request live models.
            </p>
          )}
        </div>
      </Card>

      <div className="flex flex-col gap-4">
        <Card className="p-4">
          <SectionTitle title="Suggested prompts" meta="Indian business context" />
          <div className="mt-4 space-y-2">
            {[
              'Which renewals are at risk this week?',
              'Summarize budget variance by department.',
              'Create a workflow for customer payment escalation.',
              'Find projects blocked by external integration vendors.',
              'Recommend hiring strategy based on team utilization.'
            ].map((prompt) => (
              <button
                key={prompt}
                onClick={() => handleSendMessage(prompt)}
                disabled={isGenerating}
                className="flex w-full items-center gap-2 rounded-md border border-slate-100 dark:border-slate-800 p-3 text-left text-xs font-semibold hover:bg-slate-50 dark:hover:bg-slate-900/50 hover:border-saffron-300 transition-colors"
              >
                <Sparkles size={14} className="text-saffron-500 shrink-0" />
                <span className="truncate">{prompt}</span>
              </button>
            ))}
          </div>
        </Card>

        <Card className="p-4 bg-gradient-to-br from-[#fffdfa] to-[#fffcf7] dark:from-[#1b1712] dark:to-[#121422] border-t-2 border-t-saffron-500">
          <h3 className="font-bold text-sm text-slate-900 dark:text-white flex items-center gap-2">
            <Bot size={16} className="text-saffron-500" />
            AI Operations Guardrails
          </h3>
          <p className="mt-2 text-xs leading-5 text-slate-500 dark:text-slate-400">
            BharatOps AI agents execute tasks matching corporate boundaries. Workflows will request approval triggers before mutating billing ledgers, sending emails, or modifying code integrations.
          </p>
        </Card>
      </div>
    </div>
  );
}

function SettingsPage() {
  const [apiKey, setApiKey] = useState(() => localStorage.getItem('VITE_GEMINI_API_KEY') || '');
  const [feedback, setFeedback] = useState<{ type: 'success' | 'info'; text: string } | null>(null);

  const handleSaveKey = () => {
    if (apiKey.trim()) {
      localStorage.setItem('VITE_GEMINI_API_KEY', apiKey.trim());
      setFeedback({ type: 'success', text: 'Gemini API Key saved successfully! Live mode active.' });
      setTimeout(() => setFeedback(null), 3000);
    } else {
      handleClearKey();
    }
  };

  const handleClearKey = () => {
    localStorage.removeItem('VITE_GEMINI_API_KEY');
    setApiKey('');
    setFeedback({ type: 'info', text: 'API Key cleared. BharatOps will run in Simulation Mode.' });
    setTimeout(() => setFeedback(null), 3000);
  };

  return (
    <div className="animate-slide-up">
      <PageHeader title="Settings" description="Configure workspaces, credentials, role privileges, notifications, and AI model routing parameters." />
      
      <div className="mb-4 grid gap-4 xl:grid-cols-[1fr_1fr]">
        <Card className="p-4 border-t-2 border-t-saffron-500">
          <SectionTitle title="Gemini API Configuration" meta="AI Agent credentials" />
          <p className="mt-2 text-xs text-slate-500 dark:text-slate-400 leading-5">
            Input your Google AI Studio Gemini API Key. This will be stored locally in your browser's LocalStorage and used for live queries to Gemini 2.5 models. If left blank, simulation mode will run.
          </p>
          <div className="mt-4 space-y-3">
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-bold text-slate-700 dark:text-slate-350">Gemini API Key (VITE_GEMINI_API_KEY)</label>
              <input
                type="password"
                value={apiKey}
                onChange={(e) => setApiKey(e.target.value)}
                placeholder="Enter AI Studio API Key (e.g. AIzaSy...)"
                className="h-10 rounded-md border border-slate-200 bg-white px-3 text-sm outline-none dark:border-slate-800 dark:bg-slate-900 dark:text-white focus:border-saffron-500"
              />
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={handleSaveKey}
                className="h-9 inline-flex items-center justify-center rounded-md bg-saffron-600 hover:bg-saffron-700 px-4 text-xs font-bold text-white shadow-sm transition-all"
              >
                Save API Key
              </button>
              <button
                onClick={handleClearKey}
                className="h-9 inline-flex items-center justify-center rounded-md border border-slate-200 bg-white hover:bg-slate-50 px-4 text-xs font-bold text-slate-700 shadow-sm dark:border-slate-800 dark:bg-[#121422] dark:text-slate-200 dark:hover:bg-slate-900"
              >
                Clear key
              </button>
            </div>
            {feedback && (
              <div
                className={`mt-2 rounded-md p-3 text-xs font-medium ${
                  feedback.type === 'success'
                    ? 'border border-emerald-100 bg-emerald-50 text-emerald-800 dark:border-emerald-950/20 dark:bg-emerald-950/20 dark:text-emerald-400'
                    : 'border border-slate-200 bg-slate-50 text-slate-700 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-355'
                }`}
              >
                {feedback.text}
              </div>
            )}
          </div>
        </Card>
        <RoleBasedAccessPanel />
      </div>

      <div className="mb-4 grid gap-4 xl:grid-cols-[1fr]">
        <AuditLogsPanel />
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        {[
          ['Identity & SAML SSO Single-Sign On', 'Integrate Active Directory, Okta, SCIM user provisioning, and role authorization policies.'],
          ['AI Governance & Audit bounds', 'Configure data filters, prompt compliance logging, context scopes, and model temperature controls.'],
          ['Enterprise software sync', 'Sync data adapters with Salesforce, HubSpot, Zoho, Tally ERP, Workday, NetSuite, and Jira.'],
          ['Communications digest', 'Configure Slack hooks, Email report cadences, and monthly compliance escalation schedules.'],
        ].map(([title, text]) => (
          <Card key={title} className="p-4 hover:border-saffron-300 transition-colors">
            <div className="flex items-start gap-3">
              <div className="grid h-9 w-9 place-items-center rounded-md bg-saffron-50 text-saffron-600 dark:bg-saffron-950/20 dark:text-saffron-400">
                <UserRoundCog size={17} />
              </div>
              <div>
                <div className="font-semibold text-sm">{title}</div>
                <p className="mt-1 text-xs leading-5 text-slate-500 dark:text-slate-400">{text}</p>
              </div>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}

function PipelineTable({ expanded = false }: { expanded?: boolean }) {
  return (
    <Card className={`p-4 ${expanded ? '' : 'lg:col-span-2'}`}>
      <SectionTitle title="Strategic client portfolios" meta="AI lead score" />
      <DataTable headers={['Client Name', 'Deal Manager', 'Contract Value', 'Integration Stage', 'Risk level']}>
        {accounts.map((account) => <TableRow key={account.company} row={[account.company, account.owner, account.value, account.stage, account.risk]} statusIndex={4} />)}
      </DataTable>
    </Card>
  );
}

function RecentActivityFeed() {
  return (
    <Card className="p-4">
      <SectionTitle title="Recent Operations timeline" meta="Today" />
      <div className="mt-4 space-y-4">
        {recentActivities.map((activity) => (
          <div key={`${activity.time}-${activity.title}`} className="flex gap-3">
            <div className="flex w-14 shrink-0 flex-col items-center">
              <div className="rounded-md border border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 px-2 py-1 text-[10px] font-bold text-slate-500">{activity.time}</div>
              <div className="mt-2 h-full min-h-[32px] w-px bg-slate-200 dark:bg-slate-800" />
            </div>
            <div className="min-w-0 flex-1 pb-1">
              <div className="flex flex-wrap items-center gap-2">
                <div className="font-semibold text-xs text-slate-900 dark:text-white">{activity.title}</div>
                <span className="rounded-full bg-orange-50 dark:bg-orange-950/25 px-2 py-0.5 text-[9px] font-bold text-saffron-600 dark:text-saffron-400">{activity.type}</span>
              </div>
              <p className="mt-1 text-xs leading-5 text-slate-500 dark:text-slate-400">{activity.detail}</p>
            </div>
          </div>
        ))}
      </div>
    </Card>
  );
}

function QuickActionsPanel() {
  const navigate = useNavigate();

  return (
    <Card className="p-4">
      <SectionTitle title="Quick Actions Console" meta="Dashboard triggers" />
      <div className="mt-4 space-y-2">
        {quickActions.map((action) => (
          <button key={action.label} onClick={() => navigate(action.path)} className="flex w-full items-center gap-3 rounded-md border border-slate-100 dark:border-slate-800 p-3 text-left transition hover:bg-slate-50 dark:hover:bg-slate-900/50 hover:border-saffron-300">
            <div className="grid h-9 w-9 shrink-0 place-items-center rounded-md bg-saffron-50 text-saffron-600 dark:bg-saffron-950/20 dark:text-saffron-400 shadow-inner">
              <action.icon size={17} />
            </div>
            <div className="min-w-0">
              <div className="truncate text-xs font-bold text-slate-800 dark:text-slate-250">{action.label}</div>
              <div className="truncate text-[10px] text-slate-500 dark:text-slate-400 mt-0.5">{action.detail}</div>
            </div>
          </button>
        ))}
      </div>
    </Card>
  );
}

function TeamLeaderboard() {
  return (
    <Card className="p-4">
      <SectionTitle title="Team Productivity Board" meta="Weekly stats" />
      <div className="mt-4 space-y-3">
        {teamLeaderboard.map((team, index) => (
          <div key={team.team} className="flex items-center gap-3 rounded-md border border-slate-100 dark:border-slate-800 p-3">
            <div className="grid h-8 w-8 shrink-0 place-items-center rounded-md bg-saffron-50 text-saffron-600 dark:bg-saffron-950/20 text-xs font-bold">
              {index === 0 ? <Trophy size={14} className="text-amber-500" /> : index + 1}
            </div>
            <div className="min-w-0 flex-1">
              <div className="truncate text-xs font-semibold text-slate-800 dark:text-slate-200">{team.team}</div>
              <div className="truncate text-[10px] text-slate-500 dark:text-slate-400 mt-0.5">{team.metric}</div>
            </div>
            <div className="text-sm font-bold text-saffron-600 dark:text-saffron-400">{team.score}</div>
          </div>
        ))}
      </div>
    </Card>
  );
}

function CalendarView() {
  return (
    <Card className="p-4">
      <SectionTitle title="Operating calendar" meta="Upcoming milestones" />
      <div className="mt-4 space-y-3">
        {calendarItems.map((item) => (
          <div key={`${item.date}-${item.title}`} className="flex items-center gap-3 rounded-md border border-slate-100 dark:border-slate-800 p-3">
            <div className="grid h-10 w-12 shrink-0 place-items-center rounded-md bg-orange-50/50 dark:bg-orange-950/10 text-xs font-bold text-saffron-600 dark:text-saffron-400">{item.date}</div>
            <div className="min-w-0">
              <div className="truncate text-xs font-semibold text-slate-800 dark:text-slate-200">{item.title}</div>
              <div className="flex items-center gap-1 text-[10px] text-slate-500 dark:text-slate-400 mt-0.5">
                <CalendarDays size={12} className="text-slate-400" />
                {item.type}
              </div>
            </div>
          </div>
        ))}
      </div>
    </Card>
  );
}

function WorkflowAutomationBuilder() {
  return (
    <Card className="mb-4 p-4">
      <SectionTitle title="Visual Automation Recipe" meta="Flow diagram nodes" />
      <div className="mt-4 grid gap-3 md:grid-cols-2 xl:grid-cols-4">
        {workflowBuilderSteps.map((node) => (
          <div key={node.step} className="rounded-md border border-slate-100 dark:border-slate-800 bg-slate-50/30 dark:bg-[#151726]/40 p-4">
            <div className="flex items-center gap-2 text-xs font-bold">
              <div className="grid h-8 w-8 place-items-center rounded-md bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-350 shadow-sm border border-slate-100 dark:border-slate-800">
                <node.icon size={16} className="text-saffron-500" />
              </div>
              {node.step}
            </div>
            <p className="mt-3 text-[11px] leading-5 text-slate-500 dark:text-slate-400 font-medium">{node.value}</p>
          </div>
        ))}
      </div>
      <div className="mt-4 flex flex-wrap items-center gap-2 text-[10px] font-bold text-slate-500 dark:text-slate-400">
        <span className="rounded-full bg-slate-100 dark:bg-slate-900 px-2 py-1">Guardrail approval locks</span>
        <span className="rounded-full bg-slate-100 dark:bg-slate-900 px-2 py-1">Audit log integration</span>
        <span className="rounded-full bg-slate-100 dark:bg-slate-900 px-2 py-1">CSV/PDF exports</span>
        <span className="rounded-full bg-slate-100 dark:bg-slate-900 px-2 py-1">Gemini AI models</span>
      </div>
    </Card>
  );
}

function RoleBasedAccessPanel() {
  return (
    <Card className="p-4">
      <SectionTitle title="Role Privilege matrix" meta="Enterprise security policies" />
      <DataTable headers={['Access Role', 'Assigned users', 'Policy Permissions Scope', 'Assessed Risk']}>
        {roleMatrix.map((role) => <TableRow key={role.role} row={[role.role, role.users.toString(), role.permissions, role.risk]} statusIndex={3} />)}
      </DataTable>
    </Card>
  );
}

function AuditLogsPanel() {
  return (
    <Card className="p-4">
      <SectionTitle title="Compliance audit events" meta="Immutable events ledger" />
      <div className="mt-4 space-y-3">
        {auditLogs.map((log) => (
          <div key={`${log.time}-${log.action}`} className="flex gap-3 rounded-md border border-slate-100 dark:border-slate-800 p-3">
            <div className="mt-0.5">
              <Clock3 size={16} className="text-slate-400" />
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span className="font-bold text-slate-800 dark:text-slate-200">{log.actor}</span>
                <span className="text-slate-400">{log.time}</span>
                <StatusPill status={normalizeStatus(log.severity)} />
              </div>
              <p className="mt-1 text-xs leading-5 text-slate-500 dark:text-slate-400 font-medium">{log.action} · Area: {log.area}</p>
            </div>
          </div>
        ))}
      </div>
    </Card>
  );
}

function ProjectList({ expanded = false }: { expanded?: boolean }) {
  return (
    <Card className="p-4">
      <SectionTitle title="Client Integration Projects" meta={expanded ? 'Full portfolio view' : 'Highest priorities'} />
      <div className="mt-4 space-y-4">
        {projects.map((project) => (
          <div key={project.name} className="rounded-md border border-slate-100 dark:border-slate-800 p-3">
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="font-semibold text-xs text-slate-900 dark:text-white">{project.name}</div>
                <div className="mt-1 text-[10px] text-slate-500 dark:text-slate-400 font-medium">{project.owner} · Deadline: {project.due}</div>
              </div>
              <StatusPill status={project.status} />
            </div>
            <ProgressRow label={`${project.progress}% completed`} value={project.progress} compact />
          </div>
        ))}
      </div>
    </Card>
  );
}

function SectionTitle({ title, meta }: { title: string; meta: string }) {
  return (
    <div className="flex items-center justify-between gap-3">
      <h2 className="font-bold text-slate-900 dark:text-white text-sm">{title}</h2>
      <span className="text-[10px] font-bold uppercase tracking-wider text-saffron-600 dark:text-saffron-400">{meta}</span>
    </div>
  );
}

function DataTable({ headers, children }: { headers: string[]; children: React.ReactNode }) {
  return (
    <div className="mt-4 overflow-x-auto">
      <table className="w-full min-w-[620px] text-left text-xs">
        <thead className="text-[10px] uppercase tracking-wider text-slate-400 border-b border-slate-100 dark:border-slate-800">
          <tr>{headers.map((header) => <th key={header} className="pb-3 font-bold">{header}</th>)}</tr>
        </thead>
        <tbody className="divide-y divide-slate-100 dark:divide-slate-800">{children}</tbody>
      </table>
    </div>
  );
}

function TableRow({ row, statusIndex }: { row: string[]; statusIndex?: number }) {
  return (
    <tr className="hover:bg-slate-50/40 dark:hover:bg-slate-900/10 transition-colors">
      {row.map((cell, index) => (
        <td key={`${cell}-${index}`} className="py-3 pr-4 align-middle text-slate-700 dark:text-slate-350">
          {index === statusIndex ? <StatusPill status={normalizeStatus(cell)} /> : <span className={index === 0 ? 'font-bold text-slate-900 dark:text-white' : 'font-medium'}>{cell}</span>}
        </td>
      ))}
    </tr>
  );
}

function StatusPill({ status }: { status: Status }) {
  const styles: Record<Status, string> = {
    Healthy: 'bg-emerald-50 text-emerald-700 ring-emerald-600/15 dark:bg-emerald-400/10 dark:text-emerald-450',
    Attention: 'bg-amber-50 text-amber-700 ring-amber-600/15 dark:bg-amber-400/10 dark:text-amber-450',
    Critical: 'bg-rose-50 text-rose-700 ring-rose-600/15 dark:bg-rose-400/10 dark:text-rose-450',
    Automated: 'bg-indigo-50 text-indigo-700 ring-indigo-600/15 dark:bg-indigo-400/10 dark:text-indigo-450',
    Active: 'bg-sky-50 text-sky-700 ring-sky-600/15 dark:bg-sky-400/10 dark:text-sky-450',
    Pending: 'bg-slate-100 text-slate-700 ring-slate-600/15 dark:bg-slate-800 dark:text-slate-350',
  };
  return <span className={`inline-flex rounded-full px-2 py-0.5 text-[10px] font-bold ring-1 ${styles[status]}`}>{status}</span>;
}

function normalizeStatus(value: string): Status {
  if (value === 'High' || value === 'P1' || value === 'Critical') return 'Critical';
  if (value === 'Medium' || value === 'At risk' || value === 'P2' || value === 'Attention') return 'Attention';
  if (value === 'Low' || value === 'On track' || value === 'P3' || value === 'Healthy') return 'Healthy';
  if (value === 'Active') return 'Active';
  if (value === 'Pending') return 'Pending';
  return 'Healthy';
}

function ProgressRow({ label, value, compact = false }: { label: string; value: number; compact?: boolean }) {
  return (
    <div className={compact ? 'mt-3' : ''}>
      <div className="mb-1.5 flex items-center justify-between gap-3 text-xs">
        <span className="text-slate-600 dark:text-slate-450 font-medium">{label}</span>
        {!compact && <span className="font-bold text-slate-800 dark:text-slate-200">{value}%</span>}
      </div>
      <div className="h-1.5 rounded-full bg-slate-100 dark:bg-slate-800">
        <div className="h-1.5 rounded-full bg-gradient-to-r from-saffron-500 to-saffron-600" style={{ width: `${value}%` }} />
      </div>
    </div>
  );
}

function NotificationPanel() {
  return (
    <div className="absolute right-0 top-11 z-50 w-[min(360px,calc(100vw-2rem))] rounded-lg border border-slate-200 bg-white p-2 shadow-panel dark:border-slate-800 dark:bg-[#121422] animate-slide-up">
      <div className="px-2 py-2 text-xs font-bold uppercase tracking-wider text-saffron-600">Notifications</div>
      {notifications.map((item) => (
        <div key={item.title} className="rounded-md p-3 hover:bg-slate-50 dark:hover:bg-slate-900/50">
          <div className="flex items-center justify-between gap-2">
            <div className="text-xs font-bold text-slate-850 dark:text-slate-200">{item.title}</div>
            <div className="text-[9px] text-slate-400 font-medium">{item.time}</div>
          </div>
          <p className="mt-1 text-[11px] leading-4 text-slate-500 dark:text-slate-450">{item.body}</p>
        </div>
      ))}
    </div>
  );
}

function ProfileMenu() {
  return (
    <div className="absolute right-0 top-11 z-50 w-56 rounded-lg border border-slate-200 bg-white p-2 text-xs shadow-panel dark:border-slate-800 dark:bg-[#121422] animate-slide-up">
      {['User profile details', 'Workspace settings', 'Corporate ledger billing', 'Security controls'].map((item) => (
        <button key={item} className="block w-full rounded-md px-3 py-2 text-left font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-900/50">{item}</button>
      ))}
      <div className="my-1 border-t border-slate-100 dark:border-slate-800" />
      <button className="block w-full rounded-md px-3 py-2 text-left font-bold text-rose-600 hover:bg-rose-50 dark:text-rose-450 dark:hover:bg-rose-950/30">Sign out</button>
    </div>
  );
}

function CommandPalette({ onClose }: { onClose: () => void }) {
  const [query, setQuery] = useState('');
  const navigate = useNavigate();
  const actions = useMemo(
    () => [
      ...navItems.map((item) => ({ label: item.label, path: item.path, icon: item.icon, description: `Open ${item.label} workspace` })),
      { label: 'Create custom automation', path: '/automation', icon: WandSparkles, description: 'Deploy a new AI operations workflow' },
      { label: 'Ask BharatOps Copilot', path: '/assistant', icon: Bot, description: 'Query operations data with Gemini agent' },
      { label: 'Generate compliance report', path: '/reports', icon: FileBarChart2, description: 'Compile weekly board presentation pack' },
      { label: 'Visual Automation Builder', path: '/automation', icon: Workflow, description: 'Configure triggers, steps, controls, and tax ledger checks' },
      { label: 'Audit logs check', path: '/settings', icon: ClipboardList, description: 'Audit security configurations and logs' },
      { label: 'Configure API credentials', path: '/settings', icon: LockKeyhole, description: 'Set Gemini API key for live processing' },
      { label: 'Upcoming operating calendar', path: '/', icon: CalendarDays, description: 'Review filing and meeting schedules' },
      { label: 'Productivity board', path: '/', icon: Trophy, description: 'Compare active team parameters' },
      { label: 'Business Health Index', path: '/', icon: ChartNoAxesCombined, description: 'View current GSTR compliance rates' },
    ],
    [],
  );
  const filtered = actions.filter((item) => `${item.label} ${item.description}`.toLowerCase().includes(query.toLowerCase()));

  return (
    <div className="fixed inset-0 z-[80] bg-slate-950/40 p-4 backdrop-blur-sm flex justify-center items-start" onClick={onClose}>
      <div className="mt-16 w-full max-w-2xl overflow-hidden rounded-lg border border-slate-200 bg-white shadow-2xl dark:border-slate-800 dark:bg-[#121422] animate-slide-up" onClick={(event) => event.stopPropagation()}>
        <div className="flex items-center gap-3 border-b border-slate-200 dark:border-slate-800 px-4">
          <Command size={18} className="text-slate-400" />
          <input autoFocus value={query} onChange={(event) => setQuery(event.target.value)} className="h-14 flex-1 bg-transparent text-sm outline-none dark:text-white" placeholder="Search modules, GST filings, automations..." />
          <button className="rounded-md p-1 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-900" onClick={onClose} aria-label="Close command palette">
            <X size={18} />
          </button>
        </div>
        <div className="max-h-[420px] overflow-y-auto p-2">
          {filtered.map((item) => (
            <button
              key={`${item.label}-${item.description}`}
              className="flex w-full items-center gap-3 rounded-md p-2.5 text-left hover:bg-slate-50 dark:hover:bg-slate-900/50"
              onClick={() => {
                navigate(item.path);
                onClose();
              }}
            >
              <div className="grid h-9 w-9 place-items-center rounded-md bg-saffron-50 text-saffron-600 dark:bg-saffron-950/20 dark:text-saffron-400">
                <item.icon size={17} />
              </div>
              <div>
                <div className="text-xs font-bold text-slate-850 dark:text-white">{item.label}</div>
                <div className="text-[10px] text-slate-400 mt-0.5">{item.description}</div>
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

function ChatBubble({ role, text, isSimulated }: { role: 'assistant' | 'user'; text: string; isSimulated?: boolean }) {
  return (
    <div className={`flex ${role === 'user' ? 'justify-end' : 'justify-start'} w-full`}>
      <div className={`max-w-[85%] rounded-lg px-4 py-3 text-xs leading-6 ${role === 'user' ? 'bg-[#ff9933] text-white' : 'chat-assistant text-slate-800 dark:text-slate-100'}`}>
        <div className="whitespace-pre-wrap font-medium">{text}</div>
        {isSimulated && (
          <div className="mt-2 text-[9px] text-amber-600/80 dark:text-amber-500/70 border-t border-amber-500/10 pt-1.5 font-bold">
            Simulated Response (Set Gemini API Key in Settings to get real answers)
          </div>
        )}
      </div>
    </div>
  );
}

export default App;
