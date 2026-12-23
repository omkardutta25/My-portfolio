import { useState } from 'react';
import {
  ArrowLeft,
  Check,
  ChevronLeft,
  Copy,
  Download,
  FileCode2,
  Printer,
  Share2,
} from 'lucide-react';
import {
  buildReportCsv,
  buildReportHtml,
  buildReportText,
  FinanceReportSheet,
} from '../utils/financeSuite';

interface FinanceReportSheetViewProps {
  report: FinanceReportSheet;
  compact?: boolean;
  onBack: () => void;
}

function triggerDownload(content: string, filename: string, mime: string) {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}

export function FinanceReportSheetView({
  report,
  compact = false,
  onBack,
}: FinanceReportSheetViewProps) {
  const [copied, setCopied] = useState(false);
  const [sharedMsg, setSharedMsg] = useState<string | null>(null);

  const safeSlug = report.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

  const handleCopy = async () => {
    const text = buildReportText(report);
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      // restricted clipboard fallback
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  };

  const handleShare = async () => {
    const text = buildReportText(report);
    if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
      try {
        await navigator.share({ title: report.title, text });
        setSharedMsg('Shared');
        window.setTimeout(() => setSharedMsg(null), 1800);
        return;
      } catch {
        // user cancelled or unavailable -> fallback to copy
      }
    }
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      // ignore
    }
    setSharedMsg('Summary copied to share');
    window.setTimeout(() => setSharedMsg(null), 2200);
  };

  const handleDownloadHtml = () => {
    triggerDownload(
      buildReportHtml(report),
      `${safeSlug}-${report.id.toLowerCase()}.html`,
      'text/html;charset=utf-8;'
    );
  };

  const handleDownloadCsv = () => {
    triggerDownload(
      buildReportCsv(report),
      `${safeSlug}-${report.id.toLowerCase()}.csv`,
      'text/csv;charset=utf-8;'
    );
  };

  const statusColor =
    report.statusLabel === 'Strong' || report.statusLabel === 'Healthy'
      ? '#A78BFA'
      : report.statusLabel === 'Watch'
        ? '#FBBF24'
        : '#FB7185';

  return (
    <div
      data-testid="finance-report-sheet"
      className={compact ? 'space-y-3.5 text-left text-xs' : 'space-y-6 text-left'}
    >
      {/* Top Action Bar */}
      <div className="no-print flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.1] pb-3.5">
        <button
          type="button"
          data-no-sheen="true"
          onClick={onBack}
          className="inline-flex min-h-[38px] cursor-pointer items-center gap-1 rounded-full border border-white/15 bg-white/[0.04] px-3 py-1.5 text-xs font-medium text-[#38BDF8] transition-colors hover:border-white/35 hover:text-white sm:text-[#E4E4E7]"
        >
          <ChevronLeft className="h-4 w-4 sm:hidden" aria-hidden="true" />
          <ArrowLeft className="hidden h-3.5 w-3.5 sm:block" aria-hidden="true" />
          <span className="sm:hidden">Back</span>
          <span className="hidden sm:inline">Back to Inputs</span>
        </button>

        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            data-no-sheen="true"
            onClick={handleShare}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-white px-3.5 py-1.5 text-[11px] font-semibold text-[#09090B] hover:bg-[#E4E4E7]"
          >
            <Share2 className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{sharedMsg ?? 'Share Report'}</span>
          </button>
          <button
            type="button"
            data-no-sheen="true"
            onClick={handleDownloadHtml}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[#A78BFA]/45 bg-[#A78BFA]/15 px-3 py-1.5 text-[11px] font-medium text-white hover:bg-[#A78BFA]/28"
          >
            <FileCode2 className="h-3.5 w-3.5 text-[#C4B5FD]" aria-hidden="true" />
            <span>Download Sheet</span>
          </button>
          <button
            type="button"
            data-no-sheen="true"
            onClick={handleDownloadCsv}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.05] px-3 py-1.5 text-[11px] font-medium text-[#E4E4E7] hover:bg-white/12"
          >
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
            <span>CSV</span>
          </button>
          <button
            type="button"
            data-no-sheen="true"
            onClick={handleCopy}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.05] px-3 py-1.5 text-[11px] font-medium text-[#E4E4E7] hover:bg-white/12"
          >
            {copied ? <Check className="h-3.5 w-3.5 text-[#C4B5FD]" /> : <Copy className="h-3.5 w-3.5" />}
            <span>{copied ? 'Copied' : 'Copy'}</span>
          </button>
          {!compact && (
            <button
              type="button"
              data-no-sheen="true"
              onClick={() => window.print()}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.05] px-3 py-1.5 text-[11px] font-medium text-[#E4E4E7] hover:bg-white/12"
            >
              <Printer className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Print / PDF</span>
            </button>
          )}
        </div>
      </div>

      {/* Formal Executive Document Sheet */}
      <div className={`rounded-2xl border border-white/[0.14] bg-[#0B0B10]/90 ${compact ? 'p-3.5 space-y-3.5' : 'p-5 sm:p-7 space-y-6'}`}>
        <div className="flex flex-wrap items-end justify-between gap-3 border-b border-white/[0.1] pb-4">
          <div>
            <p className="font-mono text-[10px] tracking-[0.08em] uppercase text-[#C4B5FD]">
              Desi Muchads · Executive Report Sheet
            </p>
            <h2 className={`font-display mt-1 font-extrabold tracking-[-0.03em] text-white ${compact ? 'text-lg' : 'text-2xl sm:text-3xl'}`}>
              {report.title}
            </h2>
            <p className="mt-1 font-mono text-[10.5px] text-[#A1A1AA]">
              ID: {report.id} · {report.moduleLabel} · {report.generatedAt}
            </p>
          </div>

          <div className="rounded-xl border border-white/[0.12] bg-white/[0.03] px-3.5 py-2 text-right">
            <p className="font-mono text-[9.5px] uppercase tracking-[0.06em] text-[#A1A1AA]">
              Diagnostic Status
            </p>
            <p className="font-mono text-base font-bold" style={{ color: statusColor }}>
              {report.statusLabel}
              {report.healthScore !== undefined && ` · ${report.healthScore}/100 (${report.grade})`}
            </p>
          </div>
        </div>

        <p className={`leading-[1.6] text-[#D4D4D8] ${compact ? 'text-[11.5px]' : 'text-sm'}`}>
          {report.summaryLine}
        </p>

        {/* Key Result Cards */}
        <div className={`grid gap-2.5 ${compact ? 'grid-cols-2' : 'grid-cols-2 sm:grid-cols-4'}`}>
          {report.kpis.map((k) => (
            <div
              key={k.label}
              className="rounded-xl border border-white/[0.09] bg-white/[0.03] p-3"
            >
              <p className="font-mono text-[10px] text-[#A1A1AA]">{k.label}</p>
              <p className={`mt-1 font-mono font-semibold tabular-nums text-white ${compact ? 'text-sm' : 'text-lg'}`}>
                {k.value}
              </p>
              {k.note && <p className="mt-0.5 text-[10px] text-[#71717A]">{k.note}</p>}
            </div>
          ))}
        </div>

        {/* Inputs + Detailed Breakdown Tables */}
        <div className={`grid gap-4 ${compact ? 'grid-cols-1' : 'grid-cols-1 lg:grid-cols-2'}`}>
          <div className="overflow-hidden rounded-xl border border-white/[0.08] bg-white/[0.02]">
            <div className="border-b border-white/[0.08] bg-white/[0.03] px-3.5 py-2 font-mono text-[10.5px] font-semibold text-[#C4B5FD]">
              Entered Values &amp; Assumptions
            </div>
            <table className="w-full text-left text-[11.5px]">
              <tbody className="divide-y divide-white/[0.05]">
                {report.inputs.map((row) => (
                  <tr key={row.label}>
                    <td className="px-3.5 py-2 text-[#D4D4D8]">{row.label}</td>
                    <td className="px-3.5 py-2 text-right font-mono font-medium tabular-nums text-white">
                      {row.value}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="overflow-hidden rounded-xl border border-white/[0.08] bg-white/[0.02]">
            <div className="border-b border-white/[0.08] bg-white/[0.03] px-3.5 py-2 font-mono text-[10.5px] font-semibold text-[#38BDF8]">
              Calculated Breakdown
            </div>
            <table className="w-full text-left text-[11.5px]">
              <tbody className="divide-y divide-white/[0.05]">
                {report.breakdown.map((row) => (
                  <tr key={row.label}>
                    <td className="px-3.5 py-2 text-[#D4D4D8]">
                      <span>{row.label}</span>
                      {row.note && (
                        <span className="block text-[10px] text-[#71717A]">{row.note}</span>
                      )}
                    </td>
                    <td className="px-3.5 py-2 text-right font-mono font-medium tabular-nums text-white">
                      {row.value}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Prioritized Action Plan */}
        {report.actions.length > 0 && (
          <div className="space-y-2">
            <p className="font-mono text-[10.5px] font-semibold uppercase tracking-[0.06em] text-[#C4B5FD]">
              Prioritized Action Plan
            </p>
            <div className="space-y-2">
              {report.actions.map((a) => (
                <div
                  key={a.title}
                  className="rounded-xl border border-white/[0.08] bg-white/[0.025] p-3"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-white">{a.title}</span>
                    <span
                      className="font-mono text-[10px]"
                      style={{
                        color:
                          a.priority === 'High'
                            ? '#FB7185'
                            : a.priority === 'Medium'
                              ? '#FBBF24'
                              : '#A78BFA',
                      }}
                    >
                      {a.priority} · {a.impactLabel}
                    </span>
                  </div>
                  <p className="mt-1 text-[11.5px] leading-[1.55] text-[#A1A1AA]">{a.action}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/[0.08] pt-3 text-[10.5px] text-[#71717A]">
          <span>Prepared with Omkar Dutta · Co-Founder &amp; CFO, Desi Muchads</span>
          <span className="font-mono">omkardutta25@gmail.com</span>
        </div>
      </div>
    </div>
  );
}
