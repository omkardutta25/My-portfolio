interface PixelSceneProps {
  reducedMotion: boolean;
}

const MARGIN_ANCHORS = [
  {
    index: '01',
    title: 'P&L & Contribution Margin',
    detail: 'Protecting gross and net contribution before scaling acquisition budgets.',
  },
  {
    index: '02',
    title: 'CAC / LTV Payback Discipline',
    detail: 'Aligning paid spend velocity with realistic payback windows and repeat value.',
  },
  {
    index: '03',
    title: 'Process & Bottleneck Mapping',
    detail: 'Using structured workflow analysis to eliminate silent margin leakage across ops.',
  },
  {
    index: '04',
    title: 'Decision-Ready Reporting',
    detail: 'Translating SQL, Excel, and Power BI inputs into plain founder-level action.',
  },
];

export function PixelScene(_props: PixelSceneProps) {
  return (
    <section
      aria-label="Unit Economics and Margin Auditing"
      className="relative w-full overflow-hidden bg-[#09090B] px-5 py-14 sm:px-6 sm:py-20"
    >
      {/* Matching ambient dark-stage glow for seamless tone continuity */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_65%_55%_at_50%_40%,rgba(52,211,153,0.08),transparent_70%)]"
      />

      <div className="relative z-10 mx-auto max-w-[980px]">
        <div className="text-center max-w-[860px] mx-auto">
          <p className="font-mono text-xs uppercase tracking-[0.08em] text-[#34D399]">
            Unit Economics · Margin First
          </p>
          <h2 className="mt-4 text-3xl sm:text-5xl md:text-[3.5rem] font-extrabold tracking-[-0.035em] leading-[1.08] text-white">
            I anchor growth in{' '}
            <span className="text-[#A7F3D0]">unit economics &amp; margin.</span>
          </h2>
          <p className="mx-auto mt-5 max-w-[60ch] text-base leading-[1.68] text-[#A1A1AA] sm:text-[17px]">
            Every rupee invested in marketing, commerce, or engineering should trace back to
            healthy contribution margin and clear financial accountability.
          </p>
        </div>

        <div className="mt-12 sm:mt-14 grid grid-cols-1 gap-x-10 gap-y-8 sm:grid-cols-2 border-t border-white/[0.08] pt-10">
          {MARGIN_ANCHORS.map((item) => (
            <div key={item.index} className="space-y-2">
              <span className="font-mono text-xs tabular-nums text-[#34D399]">
                {item.index}
              </span>
              <h3 className="text-lg font-semibold tracking-[-0.02em] text-white">
                {item.title}
              </h3>
              <p className="text-sm leading-[1.65] text-[#A1A1AA]">
                {item.detail}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
