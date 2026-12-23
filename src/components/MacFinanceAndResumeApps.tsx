import { useMemo, useState } from 'react';
import {
  ArrowUpRight,
  Award,
  Briefcase,
  Check,
  ClipboardCheck,
  Copy,
  FileBarChart2,
  GraduationCap,
  Heart,
  Layers,
  Sparkles,
  UserCheck,
} from 'lucide-react';
import {
  CERTIFICATIONS_LIST,
  CONSOLIDATED_SKILLS,
  EDUCATION_LIST,
  EXECUTIVE_PROFILE,
  EXPERIENCE_TIMELINE,
  LEADERSHIP_AND_HONORS,
} from '../data/portfolioData';
import {
  computeBreakEvenPlan,
  computeCashFlowForecast,
  computeFullFinancialCheckup,
  computeGstCalculation,
  computeLoanEmi,
  computeSipProjection,
  computeUnitEconomics,
  FinanceReportSheet,
  formatINR,
  formatINRCompact,
} from '../utils/financeSuite';
import { FinanceReportSheetView } from './FinanceReportSheetView';

type InAppFinanceTab = 'checkup' | 'unitecon' | 'breakeven' | 'cashflow' | 'gst' | 'loan' | 'sip';

function CompactNumInput({
  label,
  value,
  prefix,
  suffix,
  onChange,
}: {
  label: string;
  value: number;
  prefix?: string;
  suffix?: string;
  onChange: (v: number) => void;
}) {
  return (
    <label className="flex flex-col gap-1 rounded-lg border border-white/[0.08] bg-white/[0.025] px-2.5 py-1.5">
      <span className="text-[10px] text-[#A1A1AA] truncate">{label}</span>
      <span className="flex items-center font-mono text-[11px] text-white">
        {prefix && <span className="mr-0.5 text-[#71717A]">{prefix}</span>}
        <input
          type="number"
          step="any"
          value={value}
          onChange={(e) => {
            const n = Number(e.target.value);
            if (e.target.value.trim() !== '' && Number.isFinite(n)) onChange(n);
          }}
          className="w-full min-w-0 bg-transparent tabular-nums text-white focus:outline-none"
        />
        {suffix && <span className="ml-0.5 text-[#71717A]">{suffix}</span>}
      </span>
    </label>
  );
}

export function MacFinanceApp({ onExpandFullPage }: { onExpandFullPage: () => void }) {
  const [tab, setTab] = useState<InAppFinanceTab>('checkup');
  const [reportView, setReportView] = useState<FinanceReportSheet | null>(null);

  // Shared Full Checkup inputs
  const [rev, setRev] = useState(1400000);
  const [cogs, setCogs] = useState(480000);
  const [shipFees, setShipFees] = useState(150000);
  const [ads, setAds] = useState(310000);
  const [fixed, setFixed] = useState(165000);
  const [tax, setTax] = useState(25);
  const [cash, setCash] = useState(950000);
  const [debt, setDebt] = useState(350000);
  const [equity, setEquity] = useState(1400000);
  const [inv, setInv] = useState(380000);
  const [ar, setAr] = useState(210000);
  const [ap, setAp] = useState(190000);

  // Quick tool states
  const [aov, setAov] = useState(1850);
  const [rto, setRto] = useState(12);
  const [cac, setCac] = useState(380);
  const [unitCogs, setUnitCogs] = useState(490);
  const [gstAmt, setGstAmt] = useState(100000);
  const [gstRate, setGstRate] = useState(18);
  const [loanP, setLoanP] = useState(1000000);
  const [loanR, setLoanR] = useState(11.5);
  const [loanM, setLoanM] = useState(48);
  const [sipM, setSipM] = useState(25000);
  const [sipY, setSipY] = useState(12);
  const [sipR, setSipR] = useState(12);

  const checkup = useMemo(
    () =>
      computeFullFinancialCheckup({
        monthlyRevenue: rev,
        monthlyCogs: cogs,
        monthlyShippingFees: shipFees,
        monthlyAdSpend: ads,
        monthlyFixedCosts: fixed,
        taxRatePct: tax,
        openingCash: cash,
        totalDebt: debt,
        totalEquity: equity,
        inventoryValue: inv,
        receivables: ar,
        payables: ap,
      }),
    [rev, cogs, shipFees, ads, fixed, tax, cash, debt, equity, inv, ar, ap]
  );

  const ue = useMemo(
    () =>
      computeUnitEconomics({
        aov,
        discountPct: 8,
        gstPct: 12,
        cogs: unitCogs,
        packaging: 45,
        forwardShipping: 75,
        rtoPct: rto,
        reverseShipping: 65,
        gatewayFeePct: 2,
        cac,
        repeatOrdersPerYear: 2.2,
      }),
    [aov, rto, cac, unitCogs]
  );

  const be = useMemo(
    () =>
      computeBreakEvenPlan({
        fixedCosts: fixed,
        unitPrice: aov,
        variableCostPerUnit: unitCogs + 140,
        returnRatePct: rto,
        targetProfit: 200000,
      }),
    [fixed, aov, unitCogs, rto]
  );

  const cf = useMemo(
    () =>
      computeCashFlowForecast({
        openingCash: cash,
        monthlyRevenue: rev,
        monthlyGrowthPct: 6,
        monthlyExpenses: fixed + ads + shipFees,
        inventoryBufferPct: 25,
      }),
    [cash, rev, fixed, ads, shipFees]
  );

  const gst = useMemo(
    () =>
      computeGstCalculation({
        amount: gstAmt,
        ratePct: gstRate,
        mode: 'exclusive',
        interstate: false,
        inputTaxCredit: 0,
      }),
    [gstAmt, gstRate]
  );

  const loan = useMemo(
    () =>
      computeLoanEmi({
        principal: loanP,
        annualRatePct: loanR,
        tenureMonths: loanM,
        extraMonthlyPayment: 5000,
      }),
    [loanP, loanR, loanM]
  );

  const sip = useMemo(
    () =>
      computeSipProjection({
        lumpsum: 100000,
        monthlySip: sipM,
        annualReturnPct: sipR,
        years: sipY,
        inflationPct: 6,
      }),
    [sipM, sipR, sipY]
  );

  const handleGenerateCheckupReport = () => {
    const nowStr = new Date().toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' });
    setReportView({
      id: `CFO-${Math.floor(1000 + Math.random() * 9000)}`,
      title: 'In-Screen 360° Financial Checkup',
      moduleLabel: 'CFO Health Diagnostic',
      generatedAt: nowStr,
      healthScore: checkup.overallScore,
      grade: checkup.grade,
      statusLabel: checkup.status,
      summaryLine:
        checkup.flags.length > 0
          ? `Health score ${checkup.overallScore}/100 (${checkup.grade}). Key flags: ${checkup.flags.join(' ')}`
          : `Health score ${checkup.overallScore}/100 (${checkup.grade}). Business fundamentals, margins, and working capital look healthy.`,
      kpis: checkup.pillars.map((p) => ({ label: p.label, value: `${p.score}/100`, note: p.note })),
      inputs: [
        { label: 'Monthly Revenue', value: formatINR(rev) },
        { label: 'COGS / Shipping & Fees', value: `${formatINRCompact(cogs)} / ${formatINRCompact(shipFees)}` },
        { label: 'Ad Spend / Fixed Costs', value: `${formatINRCompact(ads)} / ${formatINRCompact(fixed)}` },
        { label: 'Opening Cash', value: formatINR(cash) },
        { label: 'Total Debt / Equity', value: `${formatINRCompact(debt)} / ${formatINRCompact(equity)}` },
        { label: 'Inventory / AR / AP', value: `${formatINRCompact(inv)} / ${formatINRCompact(ar)} / ${formatINRCompact(ap)}` },
      ],
      breakdown: [
        { label: 'Net Monthly Profit', value: formatINR(checkup.profit.netProfit), note: `${checkup.profit.netMarginPct}%` },
        { label: 'Break-Even ROAS', value: checkup.profit.breakEvenRoas ? `${checkup.profit.breakEvenRoas}x` : 'N/A' },
        { label: 'Cash Runway', value: checkup.cashRunwayMonths ? `${checkup.cashRunwayMonths} mo` : 'Positive' },
        { label: 'Cash Conversion Cycle', value: `${checkup.workingCapital.cccDays} days` },
        { label: 'Debt-to-Equity', value: `${checkup.debtToEquity}x` },
      ],
      actions: checkup.actionPlan,
    });
  };

  if (reportView) {
    return (
      <div className="p-3 sm:p-4">
        <FinanceReportSheetView report={reportView} compact onBack={() => setReportView(null)} />
      </div>
    );
  }

  const tabs: Array<{ id: InAppFinanceTab; label: string }> = [
    { id: 'checkup', label: 'Checkup' },
    { id: 'unitecon', label: 'Unit Econ' },
    { id: 'breakeven', label: 'Break-Even' },
    { id: 'cashflow', label: 'Cash' },
    { id: 'gst', label: 'GST' },
    { id: 'loan', label: 'EMI' },
    { id: 'sip', label: 'SIP' },
  ];

  const scoreColor =
    checkup.status === 'Strong' ? '#A78BFA' : checkup.status === 'Watch' ? '#FBBF24' : '#FB7185';

  return (
    <div data-testid="mac-finance-app" className="flex h-full flex-col gap-3 p-3 sm:p-4 text-left text-xs">
      {/* Header + Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.08] pb-2.5">
        <div className="flex flex-wrap gap-1">
          {tabs.map((t) => (
            <button
              key={t.id}
              type="button"
              data-no-sheen="true"
              onClick={() => setTab(t.id)}
              className={`cursor-pointer rounded-lg px-2.5 py-1 font-mono text-[10px] transition-colors ${
                tab === t.id
                  ? 'bg-[#A78BFA] text-[#09090B] font-semibold'
                  : 'bg-white/[0.04] text-[#A1A1AA] hover:text-white'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <button
          type="button"
          data-no-sheen="true"
          onClick={onExpandFullPage}
          className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-white/15 bg-white/[0.04] px-2 py-1 text-[10px] text-[#D4D4D8] hover:text-white"
        >
          <span>Full Page</span>
          <ArrowUpRight className="h-3 w-3" />
        </button>
      </div>

      {/* 360° Checkup Tab */}
      {tab === 'checkup' && (
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-white/[0.1] bg-white/[0.03] p-3">
            <div className="flex items-center gap-3">
              <div
                className="flex h-12 w-12 shrink-0 flex-col items-center justify-center rounded-2xl border bg-[#09090B]/70 font-mono"
                style={{ borderColor: `${scoreColor}80`, color: scoreColor }}
              >
                <span className="text-base font-bold leading-none">{checkup.overallScore}</span>
                <span className="text-[9px] text-[#A1A1AA]">{checkup.grade}</span>
              </div>
              <div>
                <p className="flex items-center gap-1.5 text-xs font-semibold text-white">
                  <ClipboardCheck className="h-3.5 w-3.5 text-[#C4B5FD]" />
                  <span>Full Financial Checkup</span>
                </p>
                <p className="text-[10.5px] text-[#A1A1AA]">
                  Net {formatINRCompact(checkup.profit.netProfit)}/mo · CCC {checkup.workingCapital.cccDays}d · D/E {checkup.debtToEquity}x
                </p>
              </div>
            </div>

            <button
              type="button"
              data-no-sheen="true"
              data-testid="mac-finance-generate-report"
              onClick={handleGenerateCheckupReport}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-white px-3 py-1.5 text-[10.5px] font-semibold text-[#09090B] hover:bg-[#E4E4E7]"
            >
              <FileBarChart2 className="h-3.5 w-3.5" />
              <span>Generate Report</span>
            </button>
          </div>

          {/* 4 Pillar Scores */}
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            {checkup.pillars.map((p) => {
              const col = p.status === 'Strong' ? '#A78BFA' : p.status === 'Watch' ? '#FBBF24' : '#FB7185';
              return (
                <div key={p.label} className="rounded-xl border border-white/[0.08] bg-white/[0.025] p-2">
                  <p className="truncate font-mono text-[9.5px] text-[#A1A1AA]">{p.label}</p>
                  <p className="mt-0.5 font-mono text-sm font-bold" style={{ color: col }}>{p.score}/100</p>
                  <div className="mt-1 h-1 w-full rounded-full bg-white/10">
                    <div className="h-full rounded-full" style={{ width: `${p.score}%`, backgroundColor: col }} />
                  </div>
                </div>
              );
            })}
          </div>

          {/* Exact Direct Inputs Grid */}
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
            <CompactNumInput label="Revenue / mo" prefix="₹" value={rev} onChange={setRev} />
            <CompactNumInput label="COGS / mo" prefix="₹" value={cogs} onChange={setCogs} />
            <CompactNumInput label="Ship & Fees" prefix="₹" value={shipFees} onChange={setShipFees} />
            <CompactNumInput label="Ad Spend / mo" prefix="₹" value={ads} onChange={setAds} />
            <CompactNumInput label="Fixed Costs" prefix="₹" value={fixed} onChange={setFixed} />
            <CompactNumInput label="Cash Balance" prefix="₹" value={cash} onChange={setCash} />
            <CompactNumInput label="Tax Rate" suffix="%" value={tax} onChange={setTax} />
            <CompactNumInput label="Total Debt" prefix="₹" value={debt} onChange={setDebt} />
            <CompactNumInput label="Total Equity" prefix="₹" value={equity} onChange={setEquity} />
            <CompactNumInput label="Inventory" prefix="₹" value={inv} onChange={setInv} />
            <CompactNumInput label="Receivables" prefix="₹" value={ar} onChange={setAr} />
            <CompactNumInput label="Payables" prefix="₹" value={ap} onChange={setAp} />
          </div>

          {checkup.flags.length > 0 && (
            <div className="rounded-xl border border-[#FB7185]/30 bg-[#FB7185]/10 px-3 py-2 text-[10.5px] text-[#FECDD3]">
              <strong>Critical Checks:</strong> {checkup.flags[0]}
            </div>
          )}
        </div>
      )}

      {tab === 'unitecon' && (
        <div className="space-y-3">
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            <CompactNumInput label="AOV" prefix="₹" value={aov} onChange={setAov} />
            <CompactNumInput label="COGS" prefix="₹" value={unitCogs} onChange={setUnitCogs} />
            <CompactNumInput label="RTO %" suffix="%" value={rto} onChange={setRto} />
            <CompactNumInput label="CAC" prefix="₹" value={cac} onChange={setCac} />
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div className="rounded-xl border border-white/[0.08] bg-white/[0.03] p-3">
              <p className="font-mono text-[9.5px] text-[#A1A1AA]">Contribution / Order</p>
              <p className="mt-1 font-mono text-lg font-bold text-[#38BDF8]">{formatINR(ue.contributionBeforeAds)}</p>
            </div>
            <div className="rounded-xl border border-white/[0.08] bg-white/[0.03] p-3">
              <p className="font-mono text-[9.5px] text-[#A1A1AA]">1st Order Profit</p>
              <p className="mt-1 font-mono text-lg font-bold" style={{ color: ue.firstOrderProfit >= 0 ? '#A78BFA' : '#FB7185' }}>{formatINR(ue.firstOrderProfit)}</p>
            </div>
            <div className="rounded-xl border border-white/[0.08] bg-white/[0.03] p-3">
              <p className="font-mono text-[9.5px] text-[#A1A1AA]">Max Safe CAC</p>
              <p className="mt-1 font-mono text-base font-bold text-[#FBBF24]">{formatINR(ue.maxAllowableCac)}</p>
            </div>
            <div className="rounded-xl border border-white/[0.08] bg-white/[0.03] p-3">
              <p className="font-mono text-[9.5px] text-[#A1A1AA]">Annual LTV:CAC</p>
              <p className="mt-1 font-mono text-base font-bold text-[#C084FC]">{ue.ltvCacRatio}x</p>
            </div>
          </div>
        </div>
      )}

      {tab === 'breakeven' && (
        <div className="space-y-3">
          <div className="grid grid-cols-3 gap-2">
            <CompactNumInput label="Fixed / mo" prefix="₹" value={fixed} onChange={setFixed} />
            <CompactNumInput label="Price" prefix="₹" value={aov} onChange={setAov} />
            <CompactNumInput label="RTO %" suffix="%" value={rto} onChange={setRto} />
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div className="rounded-xl border border-white/[0.08] bg-white/[0.03] p-3">
              <p className="font-mono text-[9.5px] text-[#A1A1AA]">Break-Even Orders</p>
              <p className="mt-1 font-mono text-lg font-bold text-[#FBBF24]">{be.breakEvenUnits?.toLocaleString('en-IN') ?? '—'}</p>
            </div>
            <div className="rounded-xl border border-white/[0.08] bg-white/[0.03] p-3">
              <p className="font-mono text-[9.5px] text-[#A1A1AA]">Revenue Needed</p>
              <p className="mt-1 font-mono text-lg font-bold text-[#A78BFA]">{be.breakEvenRevenue ? formatINRCompact(be.breakEvenRevenue) : '—'}</p>
            </div>
          </div>
        </div>
      )}

      {tab === 'cashflow' && (
        <div className="space-y-3">
          <div className="grid grid-cols-2 gap-2">
            <div className="rounded-xl border border-white/[0.08] bg-white/[0.03] p-3">
              <p className="font-mono text-[9.5px] text-[#A1A1AA]">12-Mo Ending Cash</p>
              <p className="mt-1 font-mono text-lg font-bold text-[#A78BFA]">{formatINRCompact(cf.endingYearCash)}</p>
            </div>
            <div className="rounded-xl border border-white/[0.08] bg-white/[0.03] p-3">
              <p className="font-mono text-[9.5px] text-[#A1A1AA]">Runway Status</p>
              <p className="mt-1 font-mono text-lg font-bold text-[#38BDF8]">{cf.runwayMonths ? `${cf.runwayMonths} mo` : '12+ mo'}</p>
            </div>
          </div>
          <div className="flex h-28 items-end gap-1 rounded-xl border border-white/[0.08] bg-[#09090B]/55 p-3">
            {cf.months.map((m) => {
              const maxAbs = Math.max(1, ...cf.months.map((x) => Math.abs(x.endingCash)));
              const pct = Math.max(10, Math.round((Math.abs(m.endingCash) / maxAbs) * 100));
              return (
                <div key={m.month} className="flex h-full flex-1 flex-col items-center justify-end gap-0.5">
                  <div className="w-full rounded-t" style={{ height: `${pct}%`, backgroundColor: m.endingCash >= 0 ? '#A78BFA' : '#FB7185' }} />
                  <span className="font-mono text-[8px] text-[#A1A1AA]">{m.label}</span>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {tab === 'gst' && (
        <div className="space-y-3">
          <div className="grid grid-cols-2 gap-2">
            <CompactNumInput label="Taxable Amount" prefix="₹" value={gstAmt} onChange={setGstAmt} />
            <CompactNumInput label="GST Rate" suffix="%" value={gstRate} onChange={setGstRate} />
          </div>
          <div className="rounded-xl border border-white/[0.08] bg-white/[0.03] p-3 space-y-1.5 font-mono text-[11px]">
            <div className="flex justify-between"><span className="text-[#A1A1AA]">CGST ({gstRate / 2}%)</span><span className="text-[#FB7185]">{formatINR(gst.cgst)}</span></div>
            <div className="flex justify-between"><span className="text-[#A1A1AA]">SGST ({gstRate / 2}%)</span><span className="text-[#FB7185]">{formatINR(gst.sgst)}</span></div>
            <div className="flex justify-between border-t border-white/10 pt-1.5"><span className="text-white">Invoice Total</span><span className="font-bold text-[#A78BFA]">{formatINR(gst.totalAmount)}</span></div>
          </div>
        </div>
      )}

      {tab === 'loan' && (
        <div className="space-y-3">
          <div className="grid grid-cols-3 gap-2">
            <CompactNumInput label="Principal" prefix="₹" value={loanP} onChange={setLoanP} />
            <CompactNumInput label="Rate" suffix="%" value={loanR} onChange={setLoanR} />
            <CompactNumInput label="Months" suffix="m" value={loanM} onChange={setLoanM} />
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div className="rounded-xl border border-white/[0.08] bg-white/[0.03] p-3">
              <p className="font-mono text-[9.5px] text-[#A1A1AA]">Monthly EMI</p>
              <p className="mt-1 font-mono text-lg font-bold text-[#FBBF24]">{formatINR(loan.baseEmi)}</p>
            </div>
            <div className="rounded-xl border border-white/[0.08] bg-white/[0.03] p-3">
              <p className="font-mono text-[9.5px] text-[#A1A1AA]">Interest Saved (+₹5K/mo)</p>
              <p className="mt-1 font-mono text-lg font-bold text-[#A78BFA]">{formatINRCompact(loan.interestSaved)}</p>
            </div>
          </div>
        </div>
      )}

      {tab === 'sip' && (
        <div className="space-y-3">
          <div className="grid grid-cols-3 gap-2">
            <CompactNumInput label="Monthly SIP" prefix="₹" value={sipM} onChange={setSipM} />
            <CompactNumInput label="Return %" suffix="%" value={sipR} onChange={setSipR} />
            <CompactNumInput label="Years" suffix="y" value={sipY} onChange={setSipY} />
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div className="rounded-xl border border-white/[0.08] bg-white/[0.03] p-3">
              <p className="font-mono text-[9.5px] text-[#A1A1AA]">Future Value</p>
              <p className="mt-1 font-mono text-lg font-bold text-[#A78BFA]">{formatINRCompact(sip.futureValue)}</p>
            </div>
            <div className="rounded-xl border border-white/[0.08] bg-white/[0.03] p-3">
              <p className="font-mono text-[9.5px] text-[#A1A1AA]">Real (Inflation Adj.)</p>
              <p className="mt-1 font-mono text-lg font-bold text-[#38BDF8]">{formatINRCompact(sip.realFutureValue)}</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

type ResumeTabId = 'overview' | 'experience' | 'education' | 'certs' | 'skills';

export function MacResumeApp({ onOpenFullResume }: { onOpenFullResume: () => void }) {
  const [tab, setTab] = useState<ResumeTabId>('overview');
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    const text = `${EXECUTIVE_PROFILE.name} — ${EXECUTIVE_PROFILE.title}\n${EXECUTIVE_PROFILE.summary}\nEmails: ${EXECUTIVE_PROFILE.directEmails.join(', ')}\nPhone: ${EXECUTIVE_PROFILE.phoneDisplay}`;
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      // ignore
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  };

  const tabs: Array<{ id: ResumeTabId; label: string; Icon: typeof UserCheck }> = [
    { id: 'overview', label: 'Profile', Icon: UserCheck },
    { id: 'experience', label: 'Experience', Icon: Briefcase },
    { id: 'education', label: 'Education', Icon: GraduationCap },
    { id: 'certs', label: 'Certs', Icon: Award },
    { id: 'skills', label: 'Skills', Icon: Layers },
  ];

  return (
    <div data-testid="mac-resume-app" className="flex h-full flex-col gap-3 p-3 sm:p-4 text-left text-xs">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.08] pb-2.5">
        <div className="flex flex-wrap gap-1">
          {tabs.map((t) => {
            const Icon = t.Icon;
            return (
              <button
                key={t.id}
                type="button"
                data-no-sheen="true"
                onClick={() => setTab(t.id)}
                className={`inline-flex cursor-pointer items-center gap-1 rounded-lg px-2.5 py-1 font-mono text-[10px] transition-colors ${
                  tab === t.id
                    ? 'bg-[#C084FC] text-[#09090B] font-semibold'
                    : 'bg-white/[0.04] text-[#A1A1AA] hover:text-white'
                }`}
              >
                <Icon className="h-3 w-3" />
                <span>{t.label}</span>
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            data-no-sheen="true"
            onClick={handleCopy}
            className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-white/15 bg-white/[0.04] px-2 py-1 text-[10px] text-[#E4E4E7] hover:text-white"
          >
            {copied ? <Check className="h-3 w-3 text-[#C4B5FD]" /> : <Copy className="h-3 w-3" />}
            <span>{copied ? 'Copied' : 'Copy'}</span>
          </button>
          <button
            type="button"
            data-no-sheen="true"
            onClick={onOpenFullResume}
            className="inline-flex cursor-pointer items-center gap-1 rounded-lg bg-white px-2.5 py-1 text-[10px] font-semibold text-[#09090B]"
          >
            <span>Full CV</span>
            <ArrowUpRight className="h-3 w-3" />
          </button>
        </div>
      </div>

      {tab === 'overview' && (
        <div className="space-y-3">
          <div className="rounded-xl border border-white/[0.1] bg-gradient-to-br from-[#A78BFA]/15 via-white/[0.02] to-[#38BDF8]/10 p-3.5">
            <p className="font-mono text-[10px] text-[#C4B5FD]">Co-Founder of Desi Muchads</p>
            <h3 className="font-display mt-0.5 text-xl font-extrabold text-white">{EXECUTIVE_PROFILE.name}</h3>
            <p className="text-[11px] font-medium text-[#D4D4D8]">{EXECUTIVE_PROFILE.title}</p>
            <p className="mt-2 text-[11.5px] leading-[1.55] text-[#A1A1AA]">{EXECUTIVE_PROFILE.summary}</p>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div className="rounded-xl border border-white/[0.08] bg-white/[0.025] p-2.5">
              <p className="font-mono text-[9.5px] text-[#A1A1AA]">Direct Emails</p>
              {EXECUTIVE_PROFILE.directEmails.map((em) => (
                <a key={em} href={`mailto:${em}`} className="mt-0.5 block truncate font-mono text-[10.5px] text-[#38BDF8] hover:underline">
                  {em}
                </a>
              ))}
            </div>
            <div className="rounded-xl border border-white/[0.08] bg-white/[0.025] p-2.5">
              <p className="font-mono text-[9.5px] text-[#A1A1AA]">Location &amp; Line</p>
              <p className="mt-0.5 text-[10.5px] text-white">{EXECUTIVE_PROFILE.location}</p>
              <p className="mt-0.5 font-mono text-[10.5px] text-[#C4B5FD]">{EXECUTIVE_PROFILE.phoneDisplay}</p>
            </div>
          </div>

          <div className="rounded-xl border border-white/[0.08] bg-white/[0.025] p-2.5">
            <p className="flex items-center gap-1 font-mono text-[9.5px] text-[#FBBF24]">
              <Heart className="h-3 w-3" /> Personal Interests &amp; Languages
            </p>
            <p className="mt-1 text-[11px] text-[#E4E4E7]">{EXECUTIVE_PROFILE.interests.join(' · ')}</p>
            <p className="mt-0.5 text-[10.5px] text-[#A1A1AA]">Languages: {EXECUTIVE_PROFILE.languages.join(', ')}</p>
          </div>
        </div>
      )}

      {tab === 'experience' && (
        <div className="space-y-2.5">
          {EXPERIENCE_TIMELINE.map((exp) => (
            <div key={exp.id} className="rounded-xl border border-white/[0.09] bg-white/[0.025] p-3">
              <div className="flex flex-wrap items-center justify-between gap-1">
                <p className="text-xs font-bold text-white">{exp.role}</p>
                <span className="font-mono text-[9.5px] text-[#C4B5FD]">{exp.period}</span>
              </div>
              <p className="text-[10.5px] font-medium text-[#38BDF8]">{exp.organization}</p>
              <p className="mt-1 text-[11px] leading-[1.5] text-[#A1A1AA]">{exp.summary}</p>
              <ul className="mt-1.5 space-y-1 text-[10.5px] text-[#D4D4D8]">
                {exp.highlights.slice(0, 2).map((h) => (
                  <li key={h} className="flex gap-1.5">
                    <span className="text-[#A78BFA]">•</span>
                    <span>{h}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      )}

      {tab === 'education' && (
        <div className="space-y-2.5">
          {EDUCATION_LIST.map((edu) => (
            <div key={edu.id} className="rounded-xl border border-white/[0.09] bg-white/[0.025] p-3">
              <div className="flex flex-wrap items-center justify-between gap-1">
                <p className="text-xs font-bold text-white">{edu.degree}</p>
                <span className="font-mono text-[9.5px] text-[#C4B5FD]">{edu.period}</span>
              </div>
              <p className="text-[10.5px] text-[#38BDF8]">{edu.institution}</p>
              {edu.summary && <p className="mt-1 text-[11px] text-[#A1A1AA]">{edu.summary}</p>}
              {edu.note && <p className="mt-1 font-mono text-[10px] text-[#FBBF24]">{edu.note}</p>}
            </div>
          ))}

          {LEADERSHIP_AND_HONORS.map((item) => (
            <div key={item.id} className="rounded-xl border border-[#A78BFA]/35 bg-[#A78BFA]/[0.08] p-3">
              <p className="flex items-center gap-1.5 text-xs font-bold text-white">
                <Sparkles className="h-3.5 w-3.5 text-[#C4B5FD]" />
                <span>{item.title}</span>
              </p>
              <p className="text-[10.5px] text-[#C4B5FD]">{item.organization}</p>
              <p className="mt-1 text-[11px] text-[#E4E4E7]">{item.summary}</p>
            </div>
          ))}
        </div>
      )}

      {tab === 'certs' && (
        <div className="space-y-2">
          {CERTIFICATIONS_LIST.map((cert) => (
            <div key={cert.id} className="rounded-xl border border-white/[0.09] bg-white/[0.025] p-3">
              <p className="text-xs font-semibold text-white">{cert.title}</p>
              <p className="text-[10.5px] text-[#38BDF8]">
                {cert.issuer}{cert.date ? ` · ${cert.date}` : ''}
              </p>
              <p className="mt-1 text-[11px] text-[#A1A1AA]">{cert.detail}</p>
            </div>
          ))}
        </div>
      )}

      {tab === 'skills' && (
        <div className="space-y-2.5">
          <div className="flex flex-wrap gap-1.5">
            {CONSOLIDATED_SKILLS.map((skill) => (
              <span key={skill} className="rounded-lg border border-white/[0.1] bg-white/[0.04] px-2.5 py-1 text-[10.5px] text-[#E4E4E7]">
                {skill}
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
