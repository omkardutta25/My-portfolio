import { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  Calculator,
  ChevronLeft,
  ClipboardCheck,
  Download,
  FileBarChart2,
  Layers,
  LineChart,
  PieChart,
  Plus,
  Receipt,
  RefreshCw,
  Scale,
  Sparkles,
  Trash2,
  TrendingUp,
  Wallet,
} from 'lucide-react';
import {
  computeBreakEvenPlan,
  computeCashFlowForecast,
  computeFinancialRatios,
  computeFullFinancialCheckup,
  computeGstCalculation,
  computeLedgerSummary,
  computeLoanEmi,
  computeProfitAdvisor,
  computeSipProjection,
  computeUnitEconomics,
  computeWorkingCapital,
  FinanceReportSheet,
  formatINR,
  formatINRCompact,
  formatLedgerCsv,
  LedgerEntry,
} from '../utils/financeSuite';
import { FinanceReportSheetView } from './FinanceReportSheetView';

interface FinanceSuiteViewProps {
  onBackHome: () => void;
  onOpenContact: () => void;
}

type FinanceToolId =
  | 'profit'
  | 'unitecon'
  | 'breakeven'
  | 'cashflow'
  | 'workingcap'
  | 'loan'
  | 'gst'
  | 'sip'
  | 'ledger'
  | 'ratios'
  | 'report';

const FINANCE_TOOLS: Array<{
  id: Exclude<FinanceToolId, 'report'>;
  label: string;
  shortLabel: string;
  tagline: string;
  accent: string;
  Icon: typeof TrendingUp;
}> = [
  {
    id: 'profit',
    label: 'Profit & Margin Advisor',
    shortLabel: 'Profit Advisor',
    tagline: 'Full P&L waterfall with exact value inputs and prioritized CFO next steps.',
    accent: '#A78BFA',
    Icon: Sparkles,
  },
  {
    id: 'unitecon',
    label: 'Unit Economics & CAC / LTV',
    shortLabel: 'Unit Econ & CAC',
    tagline: 'Order-level contribution after discount, GST, shipping, RTO & ad acquisition cost.',
    accent: '#38BDF8',
    Icon: Layers,
  },
  {
    id: 'breakeven',
    label: 'Break-Even Planner',
    shortLabel: 'Break-Even',
    tagline: 'RTO-adjusted order volume to cover fixed costs and hit your target profit.',
    accent: '#C084FC',
    Icon: Scale,
  },
  {
    id: 'cashflow',
    label: 'Cash Flow & Runway',
    shortLabel: 'Cash Runway',
    tagline: '12-month cash balance forecast with inventory restock buffers.',
    accent: '#38BDF8',
    Icon: LineChart,
  },
  {
    id: 'workingcap',
    label: 'Working Capital & Cash Cycle',
    shortLabel: 'Working Capital',
    tagline: 'Track DIO, DSO, DPO, and Cash Conversion Cycle to unlock trapped cash.',
    accent: '#FBBF24',
    Icon: RefreshCw,
  },
  {
    id: 'loan',
    label: 'EMI & Prepayment Planner',
    shortLabel: 'Loan EMI',
    tagline: 'Amortization schedule showing exact interest and months saved.',
    accent: '#FB7185',
    Icon: Calculator,
  },
  {
    id: 'gst',
    label: 'GST & ITC Estimator',
    shortLabel: 'GST & ITC',
    tagline: 'Exclusive/inclusive GST with CGST/SGST, IGST & Input Tax Credit deduction.',
    accent: '#FB7185',
    Icon: Receipt,
  },
  {
    id: 'sip',
    label: 'SIP & Compounding Wealth',
    shortLabel: 'SIP Wealth',
    tagline: 'Inflation-adjusted real compounding projection over 1–40 years.',
    accent: '#A78BFA',
    Icon: TrendingUp,
  },
  {
    id: 'ledger',
    label: 'Budget Ledger & CSV',
    shortLabel: 'Budget Ledger',
    tagline: 'Saved income & expense tracker with category split and CSV export.',
    accent: '#38BDF8',
    Icon: Wallet,
  },
  {
    id: 'ratios',
    label: 'Financial Ratios Check',
    shortLabel: 'Health Ratios',
    tagline: 'Liquidity, leverage, margin, and ROE diagnostics against benchmarks.',
    accent: '#C084FC',
    Icon: PieChart,
  },
];

const LEDGER_STORAGE_KEY = 'omkar_finance_suite_ledger_v1';

const DEFAULT_LEDGER: LedgerEntry[] = [
  { id: 'l1', title: 'Monthly Client Retainers', category: 'Revenue', type: 'income', amount: 320000, date: '2026-12-01' },
  { id: 'l2', title: 'Performance Ad Budgets', category: 'Marketing', type: 'expense', amount: 115000, date: '2026-12-04' },
  { id: 'l3', title: 'Team & Operations Payroll', category: 'Operations', type: 'expense', amount: 95000, date: '2026-12-05' },
  { id: 'l4', title: 'Analytics & Software Tools', category: 'Software', type: 'expense', amount: 18500, date: '2026-12-08' },
];

function NumericSliderField({
  label,
  value,
  min,
  max,
  step,
  prefix,
  suffix,
  helper,
  accent,
  testId,
  onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  prefix?: string;
  suffix?: string;
  helper?: string;
  accent: string;
  testId?: string;
  onChange: (v: number) => void;
}) {
  const sliderVal = Math.min(max, Math.max(min, value));

  const handleNumber = (raw: string) => {
    if (raw.trim() === '') return;
    const parsed = Number(raw);
    if (Number.isFinite(parsed)) {
      onChange(parsed);
    }
  };

  return (
    <div className="space-y-1.5 rounded-xl border border-white/[0.06] bg-white/[0.015] px-3 py-2.5">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <label className="text-[#D4D4D8]">
          {label}
          {helper && <span className="ml-1.5 font-mono text-[10px] text-[#71717A]">{helper}</span>}
        </label>
        <div className="flex items-center rounded-lg border border-white/[0.14] bg-[#09090B]/80 px-2 py-1 focus-within:border-[#A78BFA]">
          {prefix && <span className="mr-1 font-mono text-[11px] text-[#A1A1AA]">{prefix}</span>}
          <input
            type="number"
            step="any"
            value={value}
            data-testid={testId}
            aria-label={`${label} exact value`}
            onChange={(e) => handleNumber(e.target.value)}
            className="w-24 bg-transparent text-right font-mono text-xs font-medium tabular-nums text-white focus:outline-none"
          />
          {suffix && <span className="ml-1 font-mono text-[11px] text-[#A1A1AA]">{suffix}</span>}
        </div>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={sliderVal}
        aria-label={`${label} slider`}
        style={{ accentColor: accent }}
        onChange={(e) => onChange(Number(e.target.value))}
        className="w-full cursor-pointer"
      />
    </div>
  );
}

function KpiTile({
  label,
  value,
  sub,
  accent,
  testId,
}: {
  label: string;
  value: string;
  sub?: string;
  accent?: string;
  testId?: string;
}) {
  return (
    <div className="rounded-2xl border border-white/[0.09] bg-white/[0.03] p-4">
      <p className="font-mono text-[10.5px] tracking-[0.04em] text-[#A1A1AA]">{label}</p>
      <p
        data-testid={testId}
        style={accent ? { color: accent } : undefined}
        className="mt-1 font-mono text-xl sm:text-2xl font-semibold tabular-nums text-white"
      >
        {value}
      </p>
      {sub && <p className="mt-0.5 text-[11px] text-[#71717A]">{sub}</p>}
    </div>
  );
}

function makeReportId(prefix: string): string {
  const num = Math.floor(1000 + Math.random() * 9000);
  return `${prefix}-${num}`;
}

export function FinanceSuiteView({ onBackHome, onOpenContact }: FinanceSuiteViewProps) {
  const [activeTool, setActiveTool] = useState<FinanceToolId>('profit');
  const [lastInputTool, setLastInputTool] = useState<Exclude<FinanceToolId, 'report'>>('profit');
  const [generatedReport, setGeneratedReport] = useState<FinanceReportSheet | null>(null);

  // 1. Profit Advisor state
  const [pRev, setPRev] = useState(1200000);
  const [pCogs, setPCogs] = useState(420000);
  const [pShip, setPShip] = useState(110000);
  const [pFees, setPFees] = useState(45000);
  const [pAds, setPAds] = useState(280000);
  const [pFixed, setPFixed] = useState(140000);
  const [pTax, setPTax] = useState(25);

  // 2. Unit Economics & CAC state
  const [ueAov, setUeAov] = useState(1850);
  const [ueDisc, setUeDisc] = useState(10);
  const [ueGst, setUeGst] = useState(12);
  const [ueCogs, setUeCogs] = useState(490);
  const [uePack, setUePack] = useState(45);
  const [ueFwd, setUeFwd] = useState(75);
  const [ueRto, setUeRto] = useState(12);
  const [ueRevShip, setUeRevShip] = useState(65);
  const [ueGw, setUeGw] = useState(2);
  const [ueCac, setUeCac] = useState(380);
  const [ueRepeats, setUeRepeats] = useState(2.2);

  // 3. Break-Even state
  const [beFixed, setBeFixed] = useState(180000);
  const [bePrice, setBePrice] = useState(1600);
  const [beVar, setBeVar] = useState(760);
  const [beRto, setBeRto] = useState(10);
  const [beTarget, setBeTarget] = useState(250000);

  // 4. Cash Flow state
  const [cfOpen, setCfOpen] = useState(850000);
  const [cfRev, setCfRev] = useState(600000);
  const [cfGrowth, setCfGrowth] = useState(8);
  const [cfExp, setCfExp] = useState(420000);
  const [cfInv, setCfInv] = useState(28);

  // 5. Working Capital state
  const [wcRev, setWcRev] = useState(14400000);
  const [wcCogs, setWcCogs] = useState(5040000);
  const [wcInv, setWcInv] = useState(720000);
  const [wcAr, setWcAr] = useState(680000);
  const [wcAp, setWcAp] = useState(360000);

  // 6. Loan state
  const [lnPrincipal, setLnPrincipal] = useState(1500000);
  const [lnRate, setLnRate] = useState(11.5);
  const [lnTenure, setLnTenure] = useState(48);
  const [lnExtra, setLnExtra] = useState(6000);

  // 7. GST state
  const [gstAmount, setGstAmount] = useState(100000);
  const [gstRate, setGstRate] = useState(18);
  const [gstMode, setGstMode] = useState<'exclusive' | 'inclusive'>('exclusive');
  const [gstInterstate, setGstInterstate] = useState(false);
  const [gstItc, setGstItc] = useState(4500);

  // 8. SIP state
  const [sipLump, setSipLump] = useState(200000);
  const [sipMonthly, setSipMonthly] = useState(25000);
  const [sipRate, setSipRate] = useState(12);
  const [sipYears, setSipYears] = useState(12);
  const [sipInf, setSipInf] = useState(6);

  // 9. Budget Ledger state (persisted in localStorage)
  const [ledgerEntries, setLedgerEntries] = useState<LedgerEntry[]>(() => {
    try {
      const saved = window.localStorage.getItem(LEDGER_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // ignore storage failure
    }
    return DEFAULT_LEDGER;
  });
  const [ledgerFilter, setLedgerFilter] = useState<'all' | 'income' | 'expense'>('all');
  const [newTitle, setNewTitle] = useState('');
  const [newAmount, setNewAmount] = useState('');
  const [newCategory, setNewCategory] = useState('Operations');
  const [newType, setNewType] = useState<'income' | 'expense'>('expense');

  useEffect(() => {
    try {
      window.localStorage.setItem(LEDGER_STORAGE_KEY, JSON.stringify(ledgerEntries));
    } catch {
      // ignore storage failure
    }
  }, [ledgerEntries]);

  // 10. Ratios state
  const [rtAssets, setRtAssets] = useState(1800000);
  const [rtLiab, setRtLiab] = useState(850000);
  const [rtInv, setRtInv] = useState(420000);
  const [rtDebt, setRtDebt] = useState(900000);
  const [rtEquity, setRtEquity] = useState(1400000);
  const [rtNetInc, setRtNetInc] = useState(540000);
  const [rtRev, setRtRev] = useState(3600000);

  const profitRes = useMemo(
    () =>
      computeProfitAdvisor({
        revenue: pRev,
        cogs: pCogs,
        shippingAndPack: pShip,
        platformFees: pFees,
        adSpend: pAds,
        fixedCosts: pFixed,
        taxRatePct: pTax,
      }),
    [pRev, pCogs, pShip, pFees, pAds, pFixed, pTax]
  );

  const unitEconRes = useMemo(
    () =>
      computeUnitEconomics({
        aov: ueAov,
        discountPct: ueDisc,
        gstPct: ueGst,
        cogs: ueCogs,
        packaging: uePack,
        forwardShipping: ueFwd,
        rtoPct: ueRto,
        reverseShipping: ueRevShip,
        gatewayFeePct: ueGw,
        cac: ueCac,
        repeatOrdersPerYear: ueRepeats,
      }),
    [ueAov, ueDisc, ueGst, ueCogs, uePack, ueFwd, ueRto, ueRevShip, ueGw, ueCac, ueRepeats]
  );

  const breakEvenRes = useMemo(
    () =>
      computeBreakEvenPlan({
        fixedCosts: beFixed,
        unitPrice: bePrice,
        variableCostPerUnit: beVar,
        returnRatePct: beRto,
        targetProfit: beTarget,
      }),
    [beFixed, bePrice, beVar, beRto, beTarget]
  );

  const cashFlowRes = useMemo(
    () =>
      computeCashFlowForecast({
        openingCash: cfOpen,
        monthlyRevenue: cfRev,
        monthlyGrowthPct: cfGrowth,
        monthlyExpenses: cfExp,
        inventoryBufferPct: cfInv,
      }),
    [cfOpen, cfRev, cfGrowth, cfExp, cfInv]
  );

  const workingCapRes = useMemo(
    () =>
      computeWorkingCapital({
        annualRevenue: wcRev,
        annualCogs: wcCogs,
        inventoryValue: wcInv,
        accountsReceivable: wcAr,
        accountsPayable: wcAp,
      }),
    [wcRev, wcCogs, wcInv, wcAr, wcAp]
  );

  const loanRes = useMemo(
    () =>
      computeLoanEmi({
        principal: lnPrincipal,
        annualRatePct: lnRate,
        tenureMonths: lnTenure,
        extraMonthlyPayment: lnExtra,
      }),
    [lnPrincipal, lnRate, lnTenure, lnExtra]
  );

  const gstRes = useMemo(
    () =>
      computeGstCalculation({
        amount: gstAmount,
        ratePct: gstRate,
        mode: gstMode,
        interstate: gstInterstate,
        inputTaxCredit: gstItc,
      }),
    [gstAmount, gstRate, gstMode, gstInterstate, gstItc]
  );

  const sipRes = useMemo(
    () =>
      computeSipProjection({
        lumpsum: sipLump,
        monthlySip: sipMonthly,
        annualReturnPct: sipRate,
        years: sipYears,
        inflationPct: sipInf,
      }),
    [sipLump, sipMonthly, sipRate, sipYears, sipInf]
  );

  const ledgerSummary = useMemo(() => computeLedgerSummary(ledgerEntries), [ledgerEntries]);
  const filteredLedger = useMemo(
    () =>
      ledgerFilter === 'all'
        ? ledgerEntries
        : ledgerEntries.filter((e) => e.type === ledgerFilter),
    [ledgerEntries, ledgerFilter]
  );

  const ratios = useMemo(
    () =>
      computeFinancialRatios({
        currentAssets: rtAssets,
        currentLiabilities: rtLiab,
        inventory: rtInv,
        totalDebt: rtDebt,
        totalEquity: rtEquity,
        annualNetIncome: rtNetInc,
        annualRevenue: rtRev,
      }),
    [rtAssets, rtLiab, rtInv, rtDebt, rtEquity, rtNetInc, rtRev]
  );

  const selectTool = (id: Exclude<FinanceToolId, 'report'>) => {
    setActiveTool(id);
    setLastInputTool(id);
  };

  const openReportSheet = (report: FinanceReportSheet) => {
    setGeneratedReport(report);
    setActiveTool('report');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const generateCurrentModuleReport = () => {
    const nowStr = new Date().toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' });
    const target = activeTool === 'report' ? lastInputTool : activeTool;

    switch (target) {
      case 'profit':
        return openReportSheet({
          id: makeReportId('PNL'),
          title: 'Profit & Margin Advisor Report',
          moduleLabel: 'Profit & P&L Waterfall',
          generatedAt: nowStr,
          statusLabel: profitRes.status,
          summaryLine: `On ${formatINR(pRev)} monthly revenue, gross profit is ${formatINR(profitRes.grossProfit)} (${profitRes.grossMarginPct}%) and after-tax net profit is ${formatINR(profitRes.netProfit)} (${profitRes.netMarginPct}%). Break-even ROAS ceiling is ${profitRes.breakEvenRoas ?? 'N/A'}x.`,
          kpis: [
            { label: 'Gross Profit', value: formatINRCompact(profitRes.grossProfit), note: `${profitRes.grossMarginPct}% margin` },
            { label: 'Contribution', value: formatINRCompact(profitRes.contributionProfit), note: `${profitRes.contributionMarginPct}% pre-fixed` },
            { label: 'Net Profit', value: formatINRCompact(profitRes.netProfit), note: `${profitRes.netMarginPct}% after tax` },
            { label: 'Break-Even ROAS', value: profitRes.breakEvenRoas ? `${profitRes.breakEvenRoas}x` : 'N/A', note: `Current ${profitRes.roas}x` },
          ],
          inputs: [
            { label: 'Monthly Revenue', value: formatINR(pRev) },
            { label: 'Product Cost (COGS)', value: formatINR(pCogs) },
            { label: 'Shipping & Packaging', value: formatINR(pShip) },
            { label: 'Payment & Platform Fees', value: formatINR(pFees) },
            { label: 'Marketing / Ad Spend', value: formatINR(pAds) },
            { label: 'Fixed Operating Costs', value: formatINR(pFixed) },
            { label: 'Income Tax Rate', value: `${pTax}%` },
          ],
          breakdown: [
            { label: 'Gross Profit', value: formatINR(profitRes.grossProfit), note: `${profitRes.cogsSharePct}% COGS share` },
            { label: 'Contribution Profit', value: formatINR(profitRes.contributionProfit), note: `${profitRes.adSharePct}% ad share` },
            { label: 'Operating Profit (EBITDA)', value: formatINR(profitRes.operatingProfit), note: `${profitRes.fixedSharePct}% fixed share` },
            { label: 'Estimated Tax', value: formatINR(profitRes.taxAmount) },
            { label: 'Net Profit (After Tax)', value: formatINR(profitRes.netProfit) },
          ],
          actions: profitRes.recommendations,
        });
      case 'unitecon':
        return openReportSheet({
          id: makeReportId('UE'),
          title: 'Unit Economics & CAC / LTV Report',
          moduleLabel: 'Order-Level Economics',
          generatedAt: nowStr,
          statusLabel: unitEconRes.status,
          summaryLine: `After ${ueDisc}% discount, ${ueGst}% GST, and ${ueRto}% RTO, net contribution before ads is ${formatINR(unitEconRes.contributionBeforeAds)}/dispatch. First-order profit after ${formatINR(ueCac)} CAC is ${formatINR(unitEconRes.firstOrderProfit)}.`,
          kpis: [
            { label: 'Contribution / Order', value: formatINR(unitEconRes.contributionBeforeAds), note: `${unitEconRes.contributionMarginPct}%` },
            { label: '1st Order Profit', value: formatINR(unitEconRes.firstOrderProfit), note: `Max CAC ${formatINR(unitEconRes.maxAllowableCac)}` },
            { label: 'Annual LTV:CAC', value: `${unitEconRes.ltvCacRatio}x`, note: `${ueRepeats} orders/yr` },
            { label: 'Payback Orders', value: unitEconRes.paybackOrders ? `${unitEconRes.paybackOrders}` : 'N/A' },
          ],
          inputs: [
            { label: 'Selling Price (AOV)', value: formatINR(ueAov) },
            { label: 'Average Discount', value: `${ueDisc}%` },
            { label: 'GST Included', value: `${ueGst}%` },
            { label: 'Product COGS', value: formatINR(ueCogs) },
            { label: 'Packaging Cost', value: formatINR(uePack) },
            { label: 'Forward / Reverse Shipping', value: `${formatINR(ueFwd)} / ${formatINR(ueRevShip)}` },
            { label: 'RTO / Return Rate', value: `${ueRto}%` },
            { label: 'Payment Gateway Fee', value: `${ueGw}%` },
            { label: 'Paid Acquisition CAC', value: formatINR(ueCac) },
            { label: 'Repeat Orders / Year', value: `${ueRepeats}` },
          ],
          breakdown: [
            { label: 'Net Order Value (post discount)', value: formatINR(unitEconRes.netOrderValue) },
            { label: 'Pre-GST Revenue', value: formatINR(unitEconRes.preGstRevenue), note: `GST ${formatINR(unitEconRes.gstComponent)}` },
            { label: 'Expected Rev / Dispatch', value: formatINR(unitEconRes.expectedRevenuePerDispatch) },
            { label: 'Expected RTO Reverse Loss', value: formatINR(unitEconRes.expectedRtoCost) },
            { label: 'Gateway Fee / Dispatch', value: formatINR(unitEconRes.gatewayFee) },
            { label: 'Total Variable Cost', value: formatINR(unitEconRes.totalVariableCost) },
            { label: 'Annual LTV Contribution', value: formatINR(unitEconRes.annualLtvProfit) },
          ],
          actions: unitEconRes.recommendations,
        });
      case 'breakeven':
        return openReportSheet({
          id: makeReportId('BEP'),
          title: 'Break-Even & Target Profit Report',
          moduleLabel: 'Break-Even Planner',
          generatedAt: nowStr,
          statusLabel: breakEvenRes.breakEvenUnits !== null ? 'Strong' : 'Critical',
          summaryLine:
            breakEvenRes.breakEvenUnits !== null
              ? `You need ${breakEvenRes.breakEvenUnits.toLocaleString('en-IN')} orders (${formatINRCompact(breakEvenRes.breakEvenRevenue ?? 0)}) per month to break even, and ${(breakEvenRes.targetUnits ?? 0).toLocaleString('en-IN')} orders to reach ${formatINR(beTarget)} target profit.`
              : 'Current variable cost exceeds net order realization. Raise selling price or reduce variable costs/RTO immediately.',
          kpis: [
            { label: 'Effective / Order', value: formatINR(breakEvenRes.effectiveUnitRevenue) },
            { label: 'Contribution / Order', value: formatINR(breakEvenRes.contributionPerUnit) },
            { label: 'Break-Even Orders', value: breakEvenRes.breakEvenUnits?.toLocaleString('en-IN') ?? 'Unprofitable' },
            { label: 'Orders for Target', value: breakEvenRes.targetUnits?.toLocaleString('en-IN') ?? 'N/A' },
          ],
          inputs: [
            { label: 'Fixed Monthly Costs', value: formatINR(beFixed) },
            { label: 'Selling Price (AOV)', value: formatINR(bePrice) },
            { label: 'Variable Cost / Order', value: formatINR(beVar) },
            { label: 'Expected RTO Rate', value: `${beRto}%` },
            { label: 'Target Monthly Profit', value: formatINR(beTarget) },
          ],
          breakdown: breakEvenRes.chartPoints.map((pt) => ({
            label: `${pt.units.toLocaleString('en-IN')} orders`,
            value: `Rev ${formatINR(pt.revenue)}`,
            note: `Total Cost ${formatINR(pt.totalCost)}`,
          })),
          actions: [],
        });
      case 'cashflow':
        return openReportSheet({
          id: makeReportId('CF'),
          title: '12-Month Cash Flow & Runway Report',
          moduleLabel: 'Cash Flow Forecast',
          generatedAt: nowStr,
          statusLabel: cashFlowRes.runwayMonths === null ? 'Strong' : cashFlowRes.runwayMonths >= 6 ? 'Watch' : 'Critical',
          summaryLine: `Starting with ${formatINR(cfOpen)} cash and ${cfGrowth}% monthly revenue growth, projected year-end balance is ${formatINR(cashFlowRes.endingYearCash)} with a lowest trough of ${formatINR(cashFlowRes.lowestCash)}.`,
          kpis: [
            { label: 'Year-End Cash', value: formatINRCompact(cashFlowRes.endingYearCash) },
            { label: 'Lowest Balance', value: formatINRCompact(cashFlowRes.lowestCash) },
            { label: 'Runway', value: cashFlowRes.runwayMonths ? `${cashFlowRes.runwayMonths} mo` : '12+ mo' },
            { label: 'Profitable Month', value: cashFlowRes.profitableMonth ? `M${cashFlowRes.profitableMonth}` : 'Not in 12m' },
          ],
          inputs: [
            { label: 'Opening Cash Balance', value: formatINR(cfOpen) },
            { label: 'Starting Monthly Revenue', value: formatINR(cfRev) },
            { label: 'Monthly Growth Rate', value: `${cfGrowth}%` },
            { label: 'Fixed Monthly Burn', value: formatINR(cfExp) },
            { label: 'Inventory Buffer', value: `${cfInv}%` },
          ],
          breakdown: cashFlowRes.months.map((m) => ({
            label: `Month ${m.month}`,
            value: formatINR(m.endingCash),
            note: `In ${formatINRCompact(m.inflow)} · Out ${formatINRCompact(m.outflow)}`,
          })),
          actions: [],
        });
      case 'workingcap':
        return openReportSheet({
          id: makeReportId('WC'),
          title: 'Working Capital & Cash Cycle Report',
          moduleLabel: 'Cash Conversion Cycle',
          generatedAt: nowStr,
          statusLabel: workingCapRes.status,
          summaryLine: `Your Cash Conversion Cycle is ${workingCapRes.cccDays} days (DIO ${workingCapRes.dioDays}d + DSO ${workingCapRes.dsoDays}d − DPO ${workingCapRes.dpoDays}d), locking ${formatINR(workingCapRes.workingCapitalLocked)} in working capital.`,
          kpis: [
            { label: 'Cash Cycle (CCC)', value: `${workingCapRes.cccDays} days` },
            { label: 'Cash Locked', value: formatINRCompact(workingCapRes.workingCapitalLocked) },
            { label: 'Inventory Days', value: `${workingCapRes.dioDays}d` },
            { label: '10-Day Unlock', value: formatINRCompact(workingCapRes.cashReleasedPer10Days) },
          ],
          inputs: [
            { label: 'Annual Revenue', value: formatINR(wcRev) },
            { label: 'Annual COGS', value: formatINR(wcCogs) },
            { label: 'Inventory Value', value: formatINR(wcInv) },
            { label: 'Accounts Receivable', value: formatINR(wcAr) },
            { label: 'Accounts Payable', value: formatINR(wcAp) },
          ],
          breakdown: [
            { label: 'DIO (Inventory Holding)', value: `${workingCapRes.dioDays} days` },
            { label: 'DSO (Receivables Collection)', value: `${workingCapRes.dsoDays} days` },
            { label: 'DPO (Vendor Credit)', value: `${workingCapRes.dpoDays} days` },
            { label: 'Daily Revenue Run-Rate', value: formatINR(workingCapRes.dailyRevenue) },
          ],
          actions: workingCapRes.recommendations,
        });
      case 'loan':
        return openReportSheet({
          id: makeReportId('EMI'),
          title: 'Loan EMI & Prepayment Savings Report',
          moduleLabel: 'Debt Amortization',
          generatedAt: nowStr,
          statusLabel: 'Strong',
          summaryLine: `Monthly EMI is ${formatINR(loanRes.baseEmi)}. Adding ${formatINR(lnExtra)}/mo extra prepayment saves ${formatINR(loanRes.interestSaved)} in interest and closes the loan ${loanRes.monthsSaved} months early.`,
          kpis: [
            { label: 'Monthly EMI', value: formatINR(loanRes.baseEmi) },
            { label: 'Total Interest', value: formatINRCompact(loanRes.totalInterestWithExtra) },
            { label: 'Interest Saved', value: formatINRCompact(loanRes.interestSaved) },
            { label: 'Time Saved', value: `${loanRes.monthsSaved} mo` },
          ],
          inputs: [
            { label: 'Loan Principal', value: formatINR(lnPrincipal) },
            { label: 'Annual Interest Rate', value: `${lnRate}%` },
            { label: 'Original Tenure', value: `${lnTenure} mo` },
            { label: 'Extra Monthly Prepayment', value: formatINR(lnExtra) },
          ],
          breakdown: loanRes.schedule.map((row) => ({
            label: `Year ${row.year}`,
            value: `Bal ${formatINR(row.balance)}`,
            note: `Principal ${formatINR(row.principalPaid)} · Interest ${formatINR(row.interestPaid)}`,
          })),
          actions: [],
        });
      case 'gst':
        return openReportSheet({
          id: makeReportId('GST'),
          title: 'India GST & ITC Settlement Sheet',
          moduleLabel: 'Tax Compliance',
          generatedAt: nowStr,
          statusLabel: 'Strong',
          summaryLine: `Taxable base of ${formatINR(gstRes.baseAmount)} at ${gstRate}% (${gstMode}) yields ${formatINR(gstRes.gstAmount)} total GST and ${formatINR(gstRes.netPayableAfterItc)} net payable after ${formatINR(gstItc)} ITC.`,
          kpis: [
            { label: 'Taxable Value', value: formatINR(gstRes.baseAmount) },
            { label: 'Total GST', value: formatINR(gstRes.gstAmount) },
            { label: 'Invoice Total', value: formatINR(gstRes.totalAmount) },
            { label: 'Net Due (After ITC)', value: formatINR(gstRes.netPayableAfterItc) },
          ],
          inputs: [
            { label: 'Entered Amount', value: formatINR(gstAmount) },
            { label: 'Mode', value: gstMode === 'exclusive' ? 'Exclusive (Add GST)' : 'Inclusive (Extract GST)' },
            { label: 'GST Rate', value: `${gstRate}%` },
            { label: 'Supply Type', value: gstInterstate ? 'Inter-state (IGST)' : 'Intra-state (CGST+SGST)' },
            { label: 'Input Tax Credit (ITC)', value: formatINR(gstItc) },
          ],
          breakdown: gstInterstate
            ? [{ label: `IGST (${gstRate}%)`, value: formatINR(gstRes.igst) }]
            : [
                { label: `CGST (${gstRate / 2}%)`, value: formatINR(gstRes.cgst) },
                { label: `SGST (${gstRate / 2}%)`, value: formatINR(gstRes.sgst) },
              ],
          actions: [],
        });
      case 'sip':
        return openReportSheet({
          id: makeReportId('SIP'),
          title: 'SIP & Wealth Compounding Report',
          moduleLabel: 'Investment Projection',
          generatedAt: nowStr,
          statusLabel: 'Strong',
          summaryLine: `Investing ${formatINR(sipLump)} lumpsum plus ${formatINR(sipMonthly)}/mo for ${sipYears} years at ${sipRate}% compounds to ${formatINR(sipRes.futureValue)} (${formatINR(sipRes.realFutureValue)} inflation-adjusted at ${sipInf}%).`,
          kpis: [
            { label: 'Total Invested', value: formatINRCompact(sipRes.totalInvested) },
            { label: 'Future Value', value: formatINRCompact(sipRes.futureValue), note: `${sipRes.multiple}x` },
            { label: 'Wealth Gain', value: formatINRCompact(sipRes.estimatedGains) },
            { label: 'Real Value (Today ₹)', value: formatINRCompact(sipRes.realFutureValue) },
          ],
          inputs: [
            { label: 'Initial Lumpsum', value: formatINR(sipLump) },
            { label: 'Monthly SIP', value: formatINR(sipMonthly) },
            { label: 'Expected Return (p.a.)', value: `${sipRate}%` },
            { label: 'Duration', value: `${sipYears} yrs` },
            { label: 'Inflation Rate', value: `${sipInf}%` },
          ],
          breakdown: sipRes.series.filter((_, i) => i % 2 === 1 || i === sipRes.series.length - 1).map((pt) => ({
            label: `Year ${pt.year}`,
            value: formatINR(pt.value),
            note: `Invested ${formatINRCompact(pt.invested)} · Real ${formatINRCompact(pt.realValue)}`,
          })),
          actions: [],
        });
      case 'ledger':
        return openReportSheet({
          id: makeReportId('LDG'),
          title: 'Budget Ledger Summary Sheet',
          moduleLabel: 'Income & Expense Tracker',
          generatedAt: nowStr,
          statusLabel: ledgerSummary.netSurplus >= 0 ? 'Strong' : 'Critical',
          summaryLine: `Total recorded income is ${formatINR(ledgerSummary.totalIncome)} against ${formatINR(ledgerSummary.totalExpense)} expenses, leaving a net surplus of ${formatINR(ledgerSummary.netSurplus)} (${ledgerSummary.savingsRatePct}% savings rate).`,
          kpis: [
            { label: 'Total Income', value: formatINR(ledgerSummary.totalIncome) },
            { label: 'Total Expenses', value: formatINR(ledgerSummary.totalExpense) },
            { label: 'Net Surplus', value: formatINR(ledgerSummary.netSurplus) },
            { label: 'Savings Rate', value: `${ledgerSummary.savingsRatePct}%` },
          ],
          inputs: ledgerEntries.slice(0, 12).map((e) => ({
            label: `${e.title} (${e.category})`,
            value: `${e.type === 'income' ? '+' : '-'}${formatINR(e.amount)}`,
          })),
          breakdown: ledgerSummary.byCategory.map((c) => ({
            label: c.category,
            value: formatINR(c.amount),
            note: `${c.sharePct}% of expenses`,
          })),
          actions: [],
        });
      case 'ratios':
        return openReportSheet({
          id: makeReportId('RAT'),
          title: 'Financial Health Ratios Report',
          moduleLabel: 'Accounting Diagnostics',
          generatedAt: nowStr,
          statusLabel: ratios.some((r) => r.status === 'Risk') ? 'Critical' : ratios.some((r) => r.status === 'Watch') ? 'Watch' : 'Strong',
          summaryLine: `Diagnostic summary across liquidity, solvency, profitability, and equity return ratios based on ${formatINR(rtRev)} annual revenue and ${formatINR(rtEquity)} owner equity.`,
          kpis: ratios.slice(0, 4).map((r) => ({ label: r.label, value: r.value, note: r.status })),
          inputs: [
            { label: 'Current Assets', value: formatINR(rtAssets) },
            { label: 'Current Liabilities', value: formatINR(rtLiab) },
            { label: 'Inventory Value', value: formatINR(rtInv) },
            { label: 'Total Debt', value: formatINR(rtDebt) },
            { label: 'Total Equity', value: formatINR(rtEquity) },
            { label: 'Annual Net Income', value: formatINR(rtNetInc) },
            { label: 'Annual Revenue', value: formatINR(rtRev) },
          ],
          breakdown: ratios.map((r) => ({ label: r.label, value: r.value, note: `${r.status} · ${r.benchmark}` })),
          actions: [],
        });
    }
  };

  const generateFullCheckupReport = () => {
    const chk = computeFullFinancialCheckup({
      monthlyRevenue: pRev,
      monthlyCogs: pCogs,
      monthlyShippingFees: pShip + pFees,
      monthlyAdSpend: pAds,
      monthlyFixedCosts: pFixed,
      taxRatePct: pTax,
      openingCash: cfOpen,
      totalDebt: rtDebt,
      totalEquity: rtEquity,
      inventoryValue: wcInv,
      receivables: wcAr,
      payables: wcAp,
    });
    const nowStr = new Date().toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' });
    openReportSheet({
      id: makeReportId('CFO'),
      title: 'Full Business Financial Health Checkup',
      moduleLabel: 'Combined 360° Diagnostic',
      generatedAt: nowStr,
      healthScore: chk.overallScore,
      grade: chk.grade,
      statusLabel: chk.status,
      summaryLine:
        chk.flags.length > 0
          ? `Overall score ${chk.overallScore}/100 (Grade ${chk.grade}). Priority risks detected: ${chk.flags.join(' ')}`
          : `Overall score ${chk.overallScore}/100 (Grade ${chk.grade}). Profitability, marketing efficiency, liquidity, and capital structure are well balanced.`,
      kpis: chk.pillars.map((p) => ({
        label: p.label,
        value: `${p.score}/100`,
        note: p.note,
      })),
      inputs: [
        { label: 'Monthly Revenue', value: formatINR(pRev) },
        { label: 'Monthly COGS', value: formatINR(pCogs) },
        { label: 'Shipping & Platform Fees', value: formatINR(pShip + pFees) },
        { label: 'Monthly Ad Spend', value: formatINR(pAds) },
        { label: 'Fixed Monthly Overhead', value: formatINR(pFixed) },
        { label: 'Opening Cash Balance', value: formatINR(cfOpen) },
        { label: 'Total Debt / Equity', value: `${formatINR(rtDebt)} / ${formatINR(rtEquity)}` },
        { label: 'Inventory / AR / AP', value: `${formatINRCompact(wcInv)} / ${formatINRCompact(wcAr)} / ${formatINRCompact(wcAp)}` },
      ],
      breakdown: [
        { label: 'Net Monthly Profit', value: formatINR(chk.profit.netProfit), note: `${chk.profit.netMarginPct}% margin` },
        { label: 'Break-Even ROAS', value: chk.profit.breakEvenRoas ? `${chk.profit.breakEvenRoas}x` : 'N/A' },
        { label: 'Cash Runway', value: chk.cashRunwayMonths ? `${chk.cashRunwayMonths} months` : 'Cash-flow positive' },
        { label: 'Debt-to-Equity', value: `${chk.debtToEquity}x` },
        { label: 'Cash Conversion Cycle', value: `${chk.workingCapital.cccDays} days`, note: `Locked ${formatINRCompact(chk.workingCapital.workingCapitalLocked)}` },
      ],
      actions: chk.actionPlan,
    });
  };

  const activeMeta =
    activeTool === 'report'
      ? {
          label: 'Generated Report Sheet',
          tagline: 'Detailed executive summary ready to share, download, or print.',
          accent: '#A78BFA',
        }
      : FINANCE_TOOLS.find((t) => t.id === activeTool) ?? FINANCE_TOOLS[0];

  const handleDownloadCsv = () => {
    const csv = formatLedgerCsv(ledgerEntries);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'finance-ledger.csv';
    link.click();
    URL.revokeObjectURL(url);
  };

  const handleAddLedger = (e: React.FormEvent) => {
    e.preventDefault();
    const title = newTitle.trim();
    const amount = Number(newAmount);
    if (!title || !Number.isFinite(amount) || amount <= 0) return;
    const today = new Date().toISOString().slice(0, 10);
    setLedgerEntries((prev) => [
      {
        id: String(Date.now()),
        title,
        category: newType === 'income' ? 'Revenue' : newCategory,
        type: newType,
        amount: Math.round(amount),
        date: today,
      },
      ...prev,
    ]);
    setNewTitle('');
    setNewAmount('');
  };

  return (
    <section
      aria-label="Interactive Finance Suite"
      className="relative min-h-screen w-full bg-transparent px-4 pt-24 pb-20 sm:px-6 lg:px-10"
    >
      <div className="mx-auto max-w-[1320px]">
        {/* Top Action Row */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/[0.08] pb-6">
          <div>
            <button
              type="button"
              data-no-sheen="true"
              data-testid="finance-back-home"
              onClick={onBackHome}
              className="mb-3 inline-flex min-h-[40px] cursor-pointer items-center gap-1 rounded-full border border-white/12 bg-white/[0.04] px-3 py-1 text-xs font-medium text-[#38BDF8] transition-colors hover:border-white/30 hover:text-white sm:border-transparent sm:bg-transparent sm:px-0 sm:text-[#A1A1AA]"
            >
              <ChevronLeft className="h-4 w-4 sm:hidden" aria-hidden="true" />
              <ArrowLeft className="hidden h-3.5 w-3.5 sm:block" aria-hidden="true" />
              <span className="sm:hidden">Back</span>
              <span className="hidden sm:inline">Back to Portfolio</span>
            </button>
            <h1 className="font-display text-3xl sm:text-5xl font-extrabold tracking-[-0.035em] text-white">
              Executive Finance Suite
            </h1>
            <p className="mt-2 max-w-[62ch] text-sm sm:text-base text-[#A1A1AA]">
              Type exact figures or drag sliders across 10 financial tools — then generate a shareable, downloadable executive report sheet in a dedicated tab.
            </p>
          </div>

          <div className="no-print flex flex-wrap items-center gap-2">
            <button
              type="button"
              data-no-sheen="true"
              data-testid="finance-full-checkup-btn"
              onClick={generateFullCheckupReport}
              className="inline-flex min-h-[40px] cursor-pointer items-center gap-2 rounded-full border border-[#A78BFA]/55 bg-[#A78BFA]/15 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#A78BFA]/28"
            >
              <ClipboardCheck className="h-3.5 w-3.5 text-[#C4B5FD]" />
              <span>Full Checkup Report</span>
            </button>
            <button
              type="button"
              data-no-sheen="true"
              data-testid="finance-generate-report-btn"
              onClick={generateCurrentModuleReport}
              className="inline-flex min-h-[40px] cursor-pointer items-center gap-2 rounded-full bg-white px-5 py-2 text-xs font-semibold text-[#09090B] hover:bg-[#E4E4E7]"
            >
              <FileBarChart2 className="h-3.5 w-3.5" />
              <span>Generate Report</span>
            </button>
            <button
              type="button"
              data-no-sheen="true"
              onClick={onOpenContact}
              className="inline-flex min-h-[40px] cursor-pointer items-center gap-2 rounded-full border border-white/15 bg-white/[0.04] px-4 py-2 text-xs font-medium text-white transition-colors hover:border-white/35 hover:bg-white/[0.08]"
            >
              <span>Review with Omkar</span>
            </button>
          </div>
        </div>

        {/* Main Workspace Split */}
        <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Sidebar Tool Navigation + Dedicated Report Tab */}
          <nav
            aria-label="Finance Suite Modules"
            className="no-print grid grid-cols-2 gap-2 sm:grid-cols-3 lg:col-span-3 lg:flex lg:flex-col lg:gap-1.5"
          >
            {FINANCE_TOOLS.map((tool) => {
              const Icon = tool.Icon;
              const active = tool.id === activeTool;
              return (
                <button
                  key={tool.id}
                  type="button"
                  data-no-sheen="true"
                  data-testid={`finance-tab-${tool.id}`}
                  onClick={() => selectTool(tool.id)}
                  className={`flex cursor-pointer items-center gap-2.5 rounded-2xl border px-3 py-2.5 text-left transition-all duration-200 ${
                    active
                      ? 'border-white/25 bg-white/[0.09] text-white shadow-lg'
                      : 'border-white/[0.07] bg-white/[0.02] text-[#A1A1AA] hover:border-white/18 hover:bg-white/[0.05] hover:text-white'
                  }`}
                >
                  <span
                    className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-white/[0.05]"
                    style={{ color: active ? tool.accent : '#A1A1AA' }}
                  >
                    <Icon className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <span className="min-w-0 truncate text-xs font-medium">
                    {tool.shortLabel}
                  </span>
                </button>
              );
            })}

            <div className="col-span-2 mt-1 border-t border-white/[0.08] pt-2 sm:col-span-3 lg:col-span-1">
              <button
                type="button"
                data-no-sheen="true"
                data-testid="finance-tab-report"
                onClick={() => {
                  if (generatedReport) setActiveTool('report');
                  else generateCurrentModuleReport();
                }}
                className={`flex w-full cursor-pointer items-center justify-between gap-2 rounded-2xl border px-3.5 py-3 text-left transition-all ${
                  activeTool === 'report'
                    ? 'border-[#A78BFA]/70 bg-[#A78BFA]/20 text-white'
                    : 'border-[#A78BFA]/30 bg-[#A78BFA]/[0.07] text-[#DDD6FE] hover:bg-[#A78BFA]/15'
                }`}
              >
                <span className="flex items-center gap-2.5 min-w-0">
                  <FileBarChart2 className="h-4 w-4 shrink-0 text-[#C4B5FD]" aria-hidden="true" />
                  <span className="truncate text-xs font-semibold">Report Sheet</span>
                </span>
                {generatedReport && (
                  <span className="font-mono text-[9.5px] text-[#C4B5FD]">READY</span>
                )}
              </button>
            </div>
          </nav>

          {/* Active Workspace Canvas */}
          <div className="rounded-3xl border border-white/[0.12] bg-white/[0.03] p-5 shadow-[0_28px_80px_rgba(0,0,0,0.42)] backdrop-blur-xl sm:p-7 lg:col-span-9">
            {activeTool !== 'report' && (
              <div className="mb-6 flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.08] pb-4">
                <div>
                  <p className="font-mono text-[11px] tracking-[0.06em]" style={{ color: activeMeta.accent }}>
                    {activeMeta.label}
                  </p>
                  <p className="mt-1 text-sm text-[#A1A1AA]">{activeMeta.tagline}</p>
                </div>
                <button
                  type="button"
                  data-no-sheen="true"
                  onClick={generateCurrentModuleReport}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.04] px-3.5 py-1.5 text-xs font-medium text-white hover:border-[#A78BFA]/60 hover:bg-[#A78BFA]/15"
                >
                  <FileBarChart2 className="h-3.5 w-3.5 text-[#C4B5FD]" />
                  <span>Open Report Sheet</span>
                </button>
              </div>
            )}

            {/* Dedicated Report Sheet Tab */}
            {activeTool === 'report' && generatedReport && (
              <FinanceReportSheetView
                report={generatedReport}
                onBack={() => setActiveTool(lastInputTool)}
              />
            )}

            {/* 1. Profit & Margin Advisor */}
            {activeTool === 'profit' && (
              <div className="space-y-6">
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                  <KpiTile label="Gross Profit" value={formatINRCompact(profitRes.grossProfit)} sub={`${profitRes.grossMarginPct}% margin`} accent="#38BDF8" />
                  <KpiTile label="Contribution" value={formatINRCompact(profitRes.contributionProfit)} sub={`${profitRes.contributionMarginPct}% before fixed`} accent="#C084FC" />
                  <KpiTile
                    label="Net Profit"
                    testId="finance-net-profit"
                    value={formatINRCompact(profitRes.netProfit)}
                    sub={`${profitRes.netMarginPct}% · ${profitRes.status}`}
                    accent={profitRes.netProfit >= 0 ? '#A78BFA' : '#FB7185'}
                  />
                  <KpiTile label="Break-Even ROAS" value={profitRes.breakEvenRoas !== null ? `${profitRes.breakEvenRoas}x` : '—'} sub={`Current ${profitRes.roas}x`} accent="#FBBF24" />
                </div>

                <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                  <div className="space-y-2.5 lg:col-span-6">
                    <NumericSliderField label="Monthly Revenue" testId="input-profit-revenue" value={pRev} min={100000} max={10000000} step={25000} prefix="₹" accent="#A78BFA" onChange={setPRev} />
                    <NumericSliderField label="Product Cost (COGS)" value={pCogs} min={0} max={6000000} step={10000} prefix="₹" helper={`${profitRes.cogsSharePct}%`} accent="#38BDF8" onChange={setPCogs} />
                    <NumericSliderField label="Shipping & Packaging" value={pShip} min={0} max={1500000} step={5000} prefix="₹" accent="#C084FC" onChange={setPShip} />
                    <NumericSliderField label="Payment & Platform Fees" value={pFees} min={0} max={1000000} step={5000} prefix="₹" accent="#FBBF24" onChange={setPFees} />
                    <NumericSliderField label="Marketing / Ad Spend" value={pAds} min={0} max={4000000} step={10000} prefix="₹" helper={`${profitRes.adSharePct}%`} accent="#FB7185" onChange={setPAds} />
                    <NumericSliderField label="Fixed Operating Costs" value={pFixed} min={0} max={2500000} step={10000} prefix="₹" helper={`${profitRes.fixedSharePct}%`} accent="#E4E4E7" onChange={setPFixed} />
                    <NumericSliderField label="Income Tax Rate" value={pTax} min={0} max={40} step={0.5} suffix="%" accent="#A78BFA" onChange={setPTax} />
                  </div>

                  <div className="space-y-5 lg:col-span-6">
                    <div className="rounded-2xl border border-white/[0.08] bg-[#09090B]/55 p-4">
                      <p className="mb-3 font-mono text-[11px] text-[#A1A1AA]">P&amp;L Waterfall</p>
                      <div className="space-y-2.5 text-xs">
                        {[
                          { label: 'Revenue', val: pRev, color: '#E4E4E7' },
                          { label: 'Gross Profit', val: profitRes.grossProfit, color: '#38BDF8' },
                          { label: 'Contribution', val: profitRes.contributionProfit, color: '#C084FC' },
                          { label: 'Operating (EBITDA)', val: profitRes.operatingProfit, color: '#FBBF24' },
                          { label: 'Net Profit (After Tax)', val: profitRes.netProfit, color: profitRes.netProfit >= 0 ? '#A78BFA' : '#FB7185' },
                        ].map((row) => {
                          const width = Math.max(4, Math.min(100, (Math.abs(row.val) / Math.max(1, pRev)) * 100));
                          return (
                            <div key={row.label}>
                              <div className="mb-1 flex items-center justify-between">
                                <span className="text-[#D4D4D8]">{row.label}</span>
                                <span className="font-mono tabular-nums text-white">{formatINR(row.val)}</span>
                              </div>
                              <div className="h-2 w-full overflow-hidden rounded-full bg-white/[0.07]">
                                <div className="h-full rounded-full transition-all duration-300" style={{ width: `${width}%`, backgroundColor: row.color }} />
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    <div className="space-y-2.5">
                      <p className="font-mono text-[11px] text-[#C4B5FD]">What Next To Do — Action Plan</p>
                      {profitRes.recommendations.map((rec) => (
                        <div key={rec.title} className="rounded-2xl border border-white/[0.09] bg-white/[0.025] p-3.5">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <span className="text-xs sm:text-[13px] font-semibold text-white">{rec.title}</span>
                            <span className="font-mono text-[10.5px] text-[#C4B5FD]">{rec.priority} · {rec.impactLabel}</span>
                          </div>
                          <p className="mt-1.5 text-xs leading-[1.6] text-[#A1A1AA]">{rec.action}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* 2. Deep Unit Economics & CAC / LTV */}
            {activeTool === 'unitecon' && (
              <div className="space-y-6">
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                  <KpiTile label="Contribution / Order" value={formatINR(unitEconRes.contributionBeforeAds)} sub={`${unitEconRes.contributionMarginPct}% pre-ads`} accent="#38BDF8" />
                  <KpiTile label="1st Order Profit" value={formatINR(unitEconRes.firstOrderProfit)} sub={`Max CAC ${formatINR(unitEconRes.maxAllowableCac)}`} accent={unitEconRes.firstOrderProfit >= 0 ? '#A78BFA' : '#FB7185'} />
                  <KpiTile label="Annual LTV:CAC" value={`${unitEconRes.ltvCacRatio}x`} sub={`${ueRepeats} orders/yr`} accent="#C084FC" />
                  <KpiTile label="Payback Orders" value={unitEconRes.paybackOrders !== null ? `${unitEconRes.paybackOrders}` : 'N/A'} sub={unitEconRes.status} accent="#FBBF24" />
                </div>

                <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
                  <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:col-span-8">
                    <NumericSliderField label="Selling Price (AOV)" value={ueAov} min={300} max={15000} step={50} prefix="₹" accent="#38BDF8" onChange={setUeAov} />
                    <NumericSliderField label="Discount Rate" value={ueDisc} min={0} max={50} step={1} suffix="%" accent="#FBBF24" onChange={setUeDisc} />
                    <NumericSliderField label="GST Rate Included" value={ueGst} min={0} max={28} step={1} suffix="%" accent="#FB7185" onChange={setUeGst} />
                    <NumericSliderField label="Product COGS" value={ueCogs} min={50} max={8000} step={10} prefix="₹" accent="#38BDF8" onChange={setUeCogs} />
                    <NumericSliderField label="Packaging / Order" value={uePack} min={0} max={500} step={5} prefix="₹" accent="#C084FC" onChange={setUePack} />
                    <NumericSliderField label="Forward Shipping" value={ueFwd} min={0} max={500} step={5} prefix="₹" accent="#C084FC" onChange={setUeFwd} />
                    <NumericSliderField label="RTO / Return Rate" value={ueRto} min={0} max={45} step={1} suffix="%" accent="#FB7185" onChange={setUeRto} />
                    <NumericSliderField label="Reverse Shipping" value={ueRevShip} min={0} max={400} step={5} prefix="₹" accent="#FB7185" onChange={setUeRevShip} />
                    <NumericSliderField label="Payment Gateway Fee" value={ueGw} min={0} max={6} step={0.2} suffix="%" accent="#FBBF24" onChange={setUeGw} />
                    <NumericSliderField label="Paid CAC / Order" value={ueCac} min={0} max={4000} step={10} prefix="₹" accent="#A78BFA" onChange={setUeCac} />
                    <NumericSliderField label="Repeat Orders / Year" value={ueRepeats} min={1} max={12} step={0.1} suffix="x" accent="#A78BFA" onChange={setUeRepeats} />
                  </div>

                  <div className="space-y-3 lg:col-span-4">
                    <div className="rounded-2xl border border-white/[0.08] bg-[#09090B]/55 p-4 text-xs space-y-2">
                      <p className="font-mono text-[10.5px] text-[#38BDF8]">Per-Dispatch Reality</p>
                      {[
                        ['Net Order Value', formatINR(unitEconRes.netOrderValue)],
                        ['GST Component', formatINR(unitEconRes.gstComponent)],
                        ['Pre-GST Revenue', formatINR(unitEconRes.preGstRevenue)],
                        ['Expected Rev / Dispatch', formatINR(unitEconRes.expectedRevenuePerDispatch)],
                        ['Expected RTO Loss', formatINR(unitEconRes.expectedRtoCost)],
                        ['Gateway Fee', formatINR(unitEconRes.gatewayFee)],
                        ['Total Variable Cost', formatINR(unitEconRes.totalVariableCost)],
                      ].map(([k, v]) => (
                        <div key={k} className="flex justify-between border-b border-white/[0.05] pb-1.5">
                          <span className="text-[#A1A1AA]">{k}</span>
                          <span className="font-mono text-white">{v}</span>
                        </div>
                      ))}
                    </div>
                    {unitEconRes.recommendations.map((rec) => (
                      <div key={rec.title} className="rounded-2xl border border-white/[0.09] bg-white/[0.025] p-3">
                        <p className="text-xs font-semibold text-white">{rec.title}</p>
                        <p className="mt-1 text-[11px] leading-[1.55] text-[#A1A1AA]">{rec.action}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* 3. Break-Even Planner */}
            {activeTool === 'breakeven' && (
              <div className="space-y-6">
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                  <KpiTile label="Effective / Order" value={formatINR(breakEvenRes.effectiveUnitRevenue)} sub={`After ${beRto}% returns`} accent="#38BDF8" />
                  <KpiTile label="Contribution / Order" value={formatINR(breakEvenRes.contributionPerUnit)} accent={breakEvenRes.contributionPerUnit > 0 ? '#A78BFA' : '#FB7185'} />
                  <KpiTile label="Break-Even Orders" value={breakEvenRes.breakEvenUnits !== null ? breakEvenRes.breakEvenUnits.toLocaleString('en-IN') : 'Unprofitable'} sub={breakEvenRes.breakEvenRevenue !== null ? formatINRCompact(breakEvenRes.breakEvenRevenue) : 'Adjust pricing'} accent="#FBBF24" />
                  <KpiTile label="Orders for Target" value={breakEvenRes.targetUnits !== null ? breakEvenRes.targetUnits.toLocaleString('en-IN') : '—'} sub={`Target ${formatINRCompact(beTarget)}`} accent="#C084FC" />
                </div>

                <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                  <div className="space-y-2.5 lg:col-span-5">
                    <NumericSliderField label="Fixed Monthly Costs" value={beFixed} min={20000} max={2000000} step={10000} prefix="₹" accent="#E4E4E7" onChange={setBeFixed} />
                    <NumericSliderField label="Selling Price (AOV)" value={bePrice} min={300} max={12000} step={50} prefix="₹" accent="#38BDF8" onChange={setBePrice} />
                    <NumericSliderField label="Variable Cost / Order" value={beVar} min={100} max={8000} step={20} prefix="₹" accent="#FB7185" onChange={setBeVar} />
                    <NumericSliderField label="Expected Return / RTO" value={beRto} min={0} max={45} step={1} suffix="%" accent="#FBBF24" onChange={setBeRto} />
                    <NumericSliderField label="Target Monthly Profit" value={beTarget} min={0} max={3000000} step={25000} prefix="₹" accent="#A78BFA" onChange={setBeTarget} />
                  </div>

                  <div className="rounded-2xl border border-white/[0.08] bg-[#09090B]/55 p-4 lg:col-span-7">
                    <p className="mb-3 font-mono text-[11px] text-[#A1A1AA]">Revenue vs. Total Cost Curve</p>
                    {breakEvenRes.chartPoints.length > 0 ? (
                      <div className="space-y-3">
                        <svg viewBox="0 0 420 190" className="h-48 w-full" role="img" aria-label="Break-even revenue vs total cost chart">
                          <line x1="36" y1="160" x2="404" y2="160" stroke="rgba(255,255,255,0.16)" strokeWidth="1" />
                          <line x1="36" y1="18" x2="36" y2="160" stroke="rgba(255,255,255,0.16)" strokeWidth="1" />
                          {(() => {
                            const maxY = Math.max(1, ...breakEvenRes.chartPoints.map((p) => Math.max(p.revenue, p.totalCost)));
                            const pts = breakEvenRes.chartPoints;
                            const toX = (i: number) => 36 + (i / Math.max(1, pts.length - 1)) * 360;
                            const toY = (v: number) => 156 - (v / maxY) * 130;
                            const revPath = pts.map((p, i) => `${i === 0 ? 'M' : 'L'} ${toX(i)} ${toY(p.revenue)}`).join(' ');
                            const costPath = pts.map((p, i) => `${i === 0 ? 'M' : 'L'} ${toX(i)} ${toY(p.totalCost)}`).join(' ');
                            return (
                              <>
                                <path d={costPath} fill="none" stroke="#FB7185" strokeWidth="2.5" />
                                <path d={revPath} fill="none" stroke="#A78BFA" strokeWidth="2.5" />
                                {pts.map((p, i) => (
                                  <text key={p.units} x={toX(i)} y="177" textAnchor="middle" fill="#A1A1AA" fontSize="10" fontFamily="monospace">
                                    {p.units}
                                  </text>
                                ))}
                              </>
                            );
                          })()}
                        </svg>
                        <div className="flex flex-wrap items-center gap-4 text-xs text-[#D4D4D8]">
                          <span className="inline-flex items-center gap-1.5"><span className="h-2 w-4 rounded bg-[#A78BFA]" /> Revenue</span>
                          <span className="inline-flex items-center gap-1.5"><span className="h-2 w-4 rounded bg-[#FB7185]" /> Total Cost (Fixed + Variable)</span>
                        </div>
                      </div>
                    ) : (
                      <p className="py-12 text-center text-sm text-[#FB7185]">
                        Variable cost exceeds net unit revenue. Raise price or reduce returns/costs to reach break-even.
                      </p>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* 4. Cash Flow & Runway */}
            {activeTool === 'cashflow' && (
              <div className="space-y-6">
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                  <KpiTile label="Ending Cash (M12)" value={formatINRCompact(cashFlowRes.endingYearCash)} accent={cashFlowRes.endingYearCash >= 0 ? '#A78BFA' : '#FB7185'} />
                  <KpiTile label="Lowest Cash Balance" value={formatINRCompact(cashFlowRes.lowestCash)} accent="#38BDF8" />
                  <KpiTile label="Runway" value={cashFlowRes.runwayMonths !== null ? `${cashFlowRes.runwayMonths} mo` : '12+ mo'} accent={cashFlowRes.runwayMonths !== null ? '#FB7185' : '#C084FC'} />
                  <KpiTile label="Profitable Month" value={cashFlowRes.profitableMonth !== null ? `Month ${cashFlowRes.profitableMonth}` : 'Not in 12m'} accent="#FBBF24" />
                </div>

                <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                  <div className="space-y-2.5 lg:col-span-5">
                    <NumericSliderField label="Opening Cash Balance" value={cfOpen} min={50000} max={10000000} step={50000} prefix="₹" accent="#38BDF8" onChange={setCfOpen} />
                    <NumericSliderField label="Starting Monthly Revenue" value={cfRev} min={50000} max={6000000} step={25000} prefix="₹" accent="#A78BFA" onChange={setCfRev} />
                    <NumericSliderField label="Monthly Revenue Growth" value={cfGrowth} min={-10} max={35} step={1} suffix="%" accent="#C084FC" onChange={setCfGrowth} />
                    <NumericSliderField label="Fixed Monthly Burn" value={cfExp} min={50000} max={4000000} step={25000} prefix="₹" accent="#FB7185" onChange={setCfExp} />
                    <NumericSliderField label="Variable Inventory Buffer" value={cfInv} min={0} max={60} step={1} suffix="%" accent="#FBBF24" onChange={setCfInv} />
                  </div>

                  <div className="rounded-2xl border border-white/[0.08] bg-[#09090B]/55 p-4 lg:col-span-7">
                    <p className="mb-3 font-mono text-[11px] text-[#A1A1AA]">12-Month Ending Cash Trajectory</p>
                    <div className="flex h-44 items-end gap-1.5 sm:gap-2">
                      {cashFlowRes.months.map((m) => {
                        const maxAbs = Math.max(1, ...cashFlowRes.months.map((x) => Math.abs(x.endingCash)));
                        const pct = Math.max(8, Math.round((Math.abs(m.endingCash) / maxAbs) * 100));
                        return (
                          <div key={m.month} className="flex h-full flex-1 flex-col items-center justify-end gap-1">
                            <div
                              title={`${m.label}: ${formatINR(m.endingCash)}`}
                              className="w-full rounded-t-md transition-all duration-300"
                              style={{ height: `${pct}%`, backgroundColor: m.endingCash >= 0 ? '#A78BFA' : '#FB7185' }}
                            />
                            <span className="font-mono text-[9.5px] text-[#A1A1AA]">{m.label}</span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* 5. Working Capital & CCC */}
            {activeTool === 'workingcap' && (
              <div className="space-y-6">
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                  <KpiTile label="Cash Cycle (CCC)" value={`${workingCapRes.cccDays} days`} sub={workingCapRes.status} accent={workingCapRes.cccDays <= 35 ? '#A78BFA' : workingCapRes.cccDays <= 70 ? '#FBBF24' : '#FB7185'} />
                  <KpiTile label="Cash Locked" value={formatINRCompact(workingCapRes.workingCapitalLocked)} accent="#FB7185" />
                  <KpiTile label="DIO / DSO / DPO" value={`${workingCapRes.dioDays}/${workingCapRes.dsoDays}/${workingCapRes.dpoDays}`} sub="days" accent="#38BDF8" />
                  <KpiTile label="10-Day Unlock" value={formatINRCompact(workingCapRes.cashReleasedPer10Days)} accent="#C084FC" />
                </div>

                <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                  <div className="space-y-2.5 lg:col-span-6">
                    <NumericSliderField label="Annual Revenue" value={wcRev} min={500000} max={100000000} step={250000} prefix="₹" accent="#A78BFA" onChange={setWcRev} />
                    <NumericSliderField label="Annual COGS" value={wcCogs} min={200000} max={60000000} step={100000} prefix="₹" accent="#38BDF8" onChange={setWcCogs} />
                    <NumericSliderField label="Inventory Value" value={wcInv} min={0} max={20000000} step={50000} prefix="₹" accent="#FBBF24" onChange={setWcInv} />
                    <NumericSliderField label="Accounts Receivable" value={wcAr} min={0} max={20000000} step={50000} prefix="₹" accent="#C084FC" onChange={setWcAr} />
                    <NumericSliderField label="Accounts Payable" value={wcAp} min={0} max={20000000} step={50000} prefix="₹" accent="#FB7185" onChange={setWcAp} />
                  </div>
                  <div className="space-y-3 lg:col-span-6">
                    <div className="rounded-2xl border border-white/[0.08] bg-[#09090B]/55 p-4 space-y-3 text-xs">
                      <p className="font-mono text-[11px] text-[#A1A1AA]">Cycle Breakdown (DIO + DSO − DPO)</p>
                      {[
                        { label: 'Inventory Holding (DIO)', days: workingCapRes.dioDays, color: '#FBBF24' },
                        { label: 'Receivables Collection (DSO)', days: workingCapRes.dsoDays, color: '#38BDF8' },
                        { label: 'Vendor Credit (DPO)', days: workingCapRes.dpoDays, color: '#A78BFA' },
                      ].map((row) => (
                        <div key={row.label}>
                          <div className="mb-1 flex justify-between">
                            <span className="text-[#D4D4D8]">{row.label}</span>
                            <span className="font-mono text-white">{row.days} days</span>
                          </div>
                          <div className="h-2 w-full overflow-hidden rounded-full bg-white/[0.07]">
                            <div className="h-full rounded-full" style={{ width: `${Math.min(100, Math.max(4, (row.days / 120) * 100))}%`, backgroundColor: row.color }} />
                          </div>
                        </div>
                      ))}
                    </div>
                    {workingCapRes.recommendations.map((rec) => (
                      <div key={rec.title} className="rounded-2xl border border-white/[0.09] bg-white/[0.025] p-3.5">
                        <div className="flex justify-between gap-2 text-xs font-semibold text-white">
                          <span>{rec.title}</span>
                          <span className="font-mono text-[10.5px] text-[#C4B5FD]">{rec.impactLabel}</span>
                        </div>
                        <p className="mt-1 text-xs text-[#A1A1AA]">{rec.action}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* 6. Loan / EMI Calculator */}
            {activeTool === 'loan' && (
              <div className="space-y-6">
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                  <KpiTile label="Monthly EMI" value={formatINR(loanRes.baseEmi)} accent="#FBBF24" />
                  <KpiTile label="Total Interest" value={formatINRCompact(loanRes.totalInterestWithExtra)} accent="#FB7185" />
                  <KpiTile label="Interest Saved" value={formatINRCompact(loanRes.interestSaved)} accent="#A78BFA" />
                  <KpiTile label="Time Saved" value={`${loanRes.monthsSaved} mo`} sub={`Paid in ${loanRes.actualMonths} mo`} accent="#38BDF8" />
                </div>

                <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                  <div className="space-y-2.5 lg:col-span-5">
                    <NumericSliderField label="Loan Principal" value={lnPrincipal} min={50000} max={25000000} step={50000} prefix="₹" accent="#FBBF24" onChange={setLnPrincipal} />
                    <NumericSliderField label="Annual Interest Rate" value={lnRate} min={4} max={28} step={0.25} suffix="%" accent="#FB7185" onChange={setLnRate} />
                    <NumericSliderField label="Tenure (Months)" value={lnTenure} min={6} max={240} step={6} suffix="mo" accent="#38BDF8" onChange={setLnTenure} />
                    <NumericSliderField label="Extra Prepayment / mo" value={lnExtra} min={0} max={250000} step={1000} prefix="₹" accent="#A78BFA" onChange={setLnExtra} />
                  </div>

                  <div className="overflow-x-auto rounded-2xl border border-white/[0.08] bg-[#09090B]/55 p-4 lg:col-span-7">
                    <p className="mb-3 font-mono text-[11px] text-[#A1A1AA]">Year-by-Year Repayment Schedule</p>
                    <table className="w-full text-left font-mono text-xs tabular-nums">
                      <thead>
                        <tr className="border-b border-white/[0.08] text-[#A1A1AA]">
                          <th className="py-2">Year</th>
                          <th className="py-2">Principal</th>
                          <th className="py-2">Interest</th>
                          <th className="py-2 text-right">Balance</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-white/[0.05] text-[#E4E4E7]">
                        {loanRes.schedule.slice(0, 10).map((row) => (
                          <tr key={row.year}>
                            <td className="py-2">Y{row.year}</td>
                            <td className="py-2 text-[#A78BFA]">{formatINR(row.principalPaid)}</td>
                            <td className="py-2 text-[#FB7185]">{formatINR(row.interestPaid)}</td>
                            <td className="py-2 text-right">{formatINR(row.balance)}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}

            {/* 7. India GST & ITC Estimator */}
            {activeTool === 'gst' && (
              <div className="space-y-6">
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                  <KpiTile label="Base Amount" value={formatINR(gstRes.baseAmount)} accent="#E4E4E7" />
                  <KpiTile label="Total GST" value={formatINR(gstRes.gstAmount)} sub={gstInterstate ? 'IGST' : 'CGST + SGST'} accent="#FB7185" />
                  <KpiTile label="Invoice Total" value={formatINR(gstRes.totalAmount)} accent="#38BDF8" />
                  <KpiTile label="Net Payable (After ITC)" value={formatINR(gstRes.netPayableAfterItc)} accent="#A78BFA" />
                </div>

                <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                  <div className="space-y-3">
                    <div className="flex flex-wrap gap-2">
                      {(['exclusive', 'inclusive'] as const).map((mode) => (
                        <button key={mode} type="button" data-no-sheen="true" onClick={() => setGstMode(mode)} className={`cursor-pointer rounded-xl px-4 py-2 text-xs font-semibold transition-colors ${gstMode === mode ? 'bg-white text-[#09090B]' : 'border border-white/15 bg-white/[0.04] text-[#D4D4D8]'}`}>
                          {mode === 'exclusive' ? 'Add GST (Exclusive)' : 'Extract GST (Inclusive)'}
                        </button>
                      ))}
                    </div>

                    <div className="flex flex-wrap gap-2">
                      {[5, 12, 18, 28].map((rate) => (
                        <button key={rate} type="button" data-no-sheen="true" onClick={() => setGstRate(rate)} className={`cursor-pointer rounded-lg px-3.5 py-1.5 font-mono text-xs transition-colors ${gstRate === rate ? 'bg-[#FB7185] text-[#09090B] font-semibold' : 'border border-white/15 text-[#D4D4D8]'}`}>
                          {rate}%
                        </button>
                      ))}
                    </div>

                    <NumericSliderField label="Amount" value={gstAmount} min={1000} max={5000000} step={1000} prefix="₹" accent="#FB7185" onChange={setGstAmount} />
                    <NumericSliderField label="Input Tax Credit (ITC)" value={gstItc} min={0} max={500000} step={500} prefix="₹" accent="#A78BFA" onChange={setGstItc} />

                    <button type="button" data-no-sheen="true" onClick={() => setGstInterstate((v) => !v)} className="cursor-pointer rounded-xl border border-white/15 bg-white/[0.04] px-4 py-2 text-xs text-white hover:bg-white/[0.08]">
                      Supply Type: {gstInterstate ? 'Inter-state (IGST)' : 'Intra-state (CGST + SGST)'}
                    </button>
                  </div>

                  <div className="rounded-2xl border border-white/[0.08] bg-[#09090B]/55 p-5 space-y-3 text-sm">
                    <p className="font-mono text-[11px] text-[#A1A1AA]">Tax Breakdown</p>
                    <div className="flex justify-between border-b border-white/[0.07] pb-2">
                      <span className="text-[#D4D4D8]">Taxable Value</span>
                      <span className="font-mono tabular-nums text-white">{formatINR(gstRes.baseAmount)}</span>
                    </div>
                    {gstInterstate ? (
                      <div className="flex justify-between border-b border-white/[0.07] pb-2">
                        <span className="text-[#D4D4D8]">IGST ({gstRate}%)</span>
                        <span className="font-mono tabular-nums text-[#FB7185]">{formatINR(gstRes.igst)}</span>
                      </div>
                    ) : (
                      <>
                        <div className="flex justify-between border-b border-white/[0.07] pb-2">
                          <span className="text-[#D4D4D8]">CGST ({gstRate / 2}%)</span>
                          <span className="font-mono tabular-nums text-[#FB7185]">{formatINR(gstRes.cgst)}</span>
                        </div>
                        <div className="flex justify-between border-b border-white/[0.07] pb-2">
                          <span className="text-[#D4D4D8]">SGST ({gstRate / 2}%)</span>
                          <span className="font-mono tabular-nums text-[#FB7185]">{formatINR(gstRes.sgst)}</span>
                        </div>
                      </>
                    )}
                    <div className="flex justify-between pt-1 font-semibold">
                      <span className="text-white">Net GST Due (after ITC)</span>
                      <span className="font-mono tabular-nums text-[#A78BFA]">{formatINR(gstRes.netPayableAfterItc)}</span>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* 8. SIP & Compounding */}
            {activeTool === 'sip' && (
              <div className="space-y-6">
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                  <KpiTile label="Total Invested" value={formatINRCompact(sipRes.totalInvested)} accent="#38BDF8" />
                  <KpiTile label="Future Value" value={formatINRCompact(sipRes.futureValue)} sub={`${sipRes.multiple}x multiple`} accent="#A78BFA" />
                  <KpiTile label="Est. Wealth Gain" value={formatINRCompact(sipRes.estimatedGains)} accent="#C084FC" />
                  <KpiTile label="Inflation Adjusted" value={formatINRCompact(sipRes.realFutureValue)} sub={`At ${sipInf}% inflation`} accent="#FBBF24" />
                </div>

                <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                  <div className="space-y-2.5 lg:col-span-5">
                    <NumericSliderField label="Initial Lumpsum" value={sipLump} min={0} max={10000000} step={25000} prefix="₹" accent="#38BDF8" onChange={setSipLump} />
                    <NumericSliderField label="Monthly SIP" value={sipMonthly} min={500} max={500000} step={1000} prefix="₹" accent="#A78BFA" onChange={setSipMonthly} />
                    <NumericSliderField label="Expected Return (p.a.)" value={sipRate} min={4} max={28} step={0.5} suffix="%" accent="#C084FC" onChange={setSipRate} />
                    <NumericSliderField label="Duration (Years)" value={sipYears} min={1} max={40} step={1} suffix="yrs" accent="#E4E4E7" onChange={setSipYears} />
                    <NumericSliderField label="Inflation Rate (p.a.)" value={sipInf} min={0} max={14} step={0.5} suffix="%" accent="#FBBF24" onChange={setSipInf} />
                  </div>

                  <div className="rounded-2xl border border-white/[0.08] bg-[#09090B]/55 p-4 lg:col-span-7">
                    <p className="mb-3 font-mono text-[11px] text-[#A1A1AA]">Compounding Growth Curve</p>
                    <div className="flex h-44 items-end gap-1.5">
                      {sipRes.series.map((pt) => {
                        const maxV = Math.max(1, sipRes.futureValue);
                        const valPct = Math.max(8, Math.round((pt.value / maxV) * 100));
                        const invPct = Math.max(4, Math.round((pt.invested / maxV) * 100));
                        return (
                          <div key={pt.year} className="flex h-full flex-1 flex-col items-center justify-end gap-1">
                            <div className="relative flex h-full w-full items-end overflow-hidden rounded-t-md bg-white/[0.03]" title={`Year ${pt.year}: ${formatINR(pt.value)}`}>
                              <div className="w-full rounded-t-md bg-[#A78BFA]" style={{ height: `${valPct}%` }} />
                              <div className="absolute inset-x-0 bottom-0 bg-[#38BDF8]/80" style={{ height: `${invPct}%` }} />
                            </div>
                            <span className="font-mono text-[9px] text-[#A1A1AA]">Y{pt.year}</span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* 9. Interactive Budget Ledger */}
            {activeTool === 'ledger' && (
              <div className="space-y-6">
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                  <KpiTile label="Total Income" value={formatINR(ledgerSummary.totalIncome)} accent="#38BDF8" />
                  <KpiTile label="Total Expenses" value={formatINR(ledgerSummary.totalExpense)} accent="#FB7185" />
                  <KpiTile label="Net Surplus" value={formatINR(ledgerSummary.netSurplus)} accent={ledgerSummary.netSurplus >= 0 ? '#A78BFA' : '#FB7185'} />
                  <KpiTile label="Savings Rate" value={`${ledgerSummary.savingsRatePct}%`} accent="#FBBF24" />
                </div>

                <form onSubmit={handleAddLedger} className="grid grid-cols-1 gap-2.5 sm:grid-cols-12">
                  <input type="text" value={newTitle} onChange={(e) => setNewTitle(e.target.value)} placeholder="Description (e.g. Client retainer, ad spend)" className="rounded-xl border border-white/[0.12] bg-white/[0.04] px-3 py-2 text-xs text-white placeholder:text-[#71717A] focus:border-[#A78BFA] focus:outline-none sm:col-span-4" />
                  <input type="number" min={1} value={newAmount} onChange={(e) => setNewAmount(e.target.value)} placeholder="Amount (₹)" className="rounded-xl border border-white/[0.12] bg-white/[0.04] px-3 py-2 font-mono text-xs text-white placeholder:text-[#71717A] focus:border-[#A78BFA] focus:outline-none sm:col-span-2" />
                  <select value={newType} onChange={(e) => setNewType(e.target.value as 'income' | 'expense')} className="rounded-xl border border-white/[0.12] bg-[#14141A] px-3 py-2 text-xs text-white focus:border-[#A78BFA] focus:outline-none sm:col-span-2">
                    <option value="expense">Expense</option>
                    <option value="income">Income</option>
                  </select>
                  <select value={newCategory} onChange={(e) => setNewCategory(e.target.value)} disabled={newType === 'income'} className="rounded-xl border border-white/[0.12] bg-[#14141A] px-3 py-2 text-xs text-white disabled:opacity-45 sm:col-span-2">
                    <option value="Operations">Operations</option>
                    <option value="Marketing">Marketing</option>
                    <option value="Software">Software</option>
                    <option value="Inventory">Inventory</option>
                    <option value="Personal">Personal</option>
                  </select>
                  <button type="submit" data-no-sheen="true" className="inline-flex min-h-[38px] cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-white px-3 text-xs font-semibold text-[#09090B] hover:bg-[#E4E4E7] sm:col-span-2">
                    <Plus className="h-3.5 w-3.5" /> Add
                  </button>
                </form>

                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex gap-1.5">
                    {(['all', 'income', 'expense'] as const).map((f) => (
                      <button key={f} type="button" data-no-sheen="true" onClick={() => setLedgerFilter(f)} className={`cursor-pointer rounded-lg px-3 py-1 text-xs capitalize ${ledgerFilter === f ? 'bg-[#A78BFA] text-[#09090B] font-semibold' : 'border border-white/15 text-[#A1A1AA]'}`}>
                        {f}
                      </button>
                    ))}
                  </div>
                  <button type="button" data-no-sheen="true" onClick={handleDownloadCsv} className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-white/20 bg-white/[0.04] px-3 py-1.5 text-xs text-white hover:bg-white/[0.1]">
                    <Download className="h-3.5 w-3.5" /> Export CSV
                  </button>
                </div>

                <div className="overflow-x-auto rounded-2xl border border-white/[0.08] bg-[#09090B]/55">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-white/[0.08] font-mono text-[#A1A1AA]">
                        <th className="p-3">Description</th>
                        <th className="p-3">Category</th>
                        <th className="p-3">Date</th>
                        <th className="p-3 text-right">Amount</th>
                        <th className="p-3 text-right">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/[0.05]">
                      {filteredLedger.map((entry) => (
                        <tr key={entry.id} className="text-[#E4E4E7]">
                          <td className="p-3 font-medium text-white">{entry.title}</td>
                          <td className="p-3 text-[#A1A1AA]">{entry.category}</td>
                          <td className="p-3 font-mono text-[#71717A]">{entry.date}</td>
                          <td className="p-3 text-right font-mono tabular-nums" style={{ color: entry.type === 'income' ? '#38BDF8' : '#FB7185' }}>
                            {entry.type === 'income' ? '+' : '-'}{formatINR(entry.amount)}
                          </td>
                          <td className="p-3 text-right">
                            <button type="button" aria-label={`Delete ${entry.title}`} onClick={() => setLedgerEntries((prev) => prev.filter((x) => x.id !== entry.id))} className="cursor-pointer text-[#71717A] hover:text-[#FB7185]">
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* 10. Financial Ratios Check */}
            {activeTool === 'ratios' && (
              <div className="space-y-6">
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  <NumericSliderField label="Current Assets" value={rtAssets} min={100000} max={20000000} step={50000} prefix="₹" accent="#38BDF8" onChange={setRtAssets} />
                  <NumericSliderField label="Current Liabilities" value={rtLiab} min={50000} max={12000000} step={50000} prefix="₹" accent="#FB7185" onChange={setRtLiab} />
                  <NumericSliderField label="Inventory Value" value={rtInv} min={0} max={10000000} step={25000} prefix="₹" accent="#FBBF24" onChange={setRtInv} />
                  <NumericSliderField label="Total Debt" value={rtDebt} min={0} max={20000000} step={50000} prefix="₹" accent="#FB7185" onChange={setRtDebt} />
                  <NumericSliderField label="Total Equity" value={rtEquity} min={100000} max={20000000} step={50000} prefix="₹" accent="#A78BFA" onChange={setRtEquity} />
                  <NumericSliderField label="Annual Net Income" value={rtNetInc} min={-2000000} max={10000000} step={25000} prefix="₹" accent="#C084FC" onChange={setRtNetInc} />
                  <NumericSliderField label="Annual Revenue" value={rtRev} min={200000} max={50000000} step={100000} prefix="₹" accent="#38BDF8" onChange={setRtRev} />
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  {ratios.map((r) => (
                    <div key={r.label} className="rounded-2xl border border-white/[0.09] bg-[#09090B]/55 p-4">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-medium text-[#D4D4D8]">{r.label}</span>
                        <span className="font-mono text-[10.5px]" style={{ color: r.status === 'Strong' ? '#A78BFA' : r.status === 'Watch' ? '#FBBF24' : '#FB7185' }}>
                          {r.status}
                        </span>
                      </div>
                      <p className="mt-1.5 font-mono text-2xl font-semibold tabular-nums text-white">{r.value}</p>
                      <p className="mt-1 text-[11px] text-[#71717A]">{r.benchmark}</p>
                      <p className="mt-2 text-xs leading-[1.55] text-[#A1A1AA]">{r.insight}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
