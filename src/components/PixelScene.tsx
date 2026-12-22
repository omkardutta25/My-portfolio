interface PixelSceneProps {
  reducedMotion: boolean;
}

const MARGIN_ANCHORS = [
  {
    index: '01',
    title: 'Profit Margins First',
    detail: 'Know what you keep on every order before increasing ad spend.',
  },
  {
    index: '02',
    title: 'Smart Spend Discipline',
    detail: 'Match marketing budgets with realistic payback time and repeat orders.',
  },
  {
    index: '03',
    title: 'Find Hidden Leaks',
    detail: 'Map simple workflows to spot wasted spend and slow processes early.',
  },
  {
    index: '04',
    title: 'Clear Reporting',
    detail: 'Turn SQL, Excel, and Power BI data into simple decisions you can act on.',
  },
];

export function PixelScene(_props: PixelSceneProps) {
  return (
    <section
      aria-label="Unit Economics and Margin Auditing"
      className="relative w-full overflow-hidden bg-transparent px-5 py-14 sm:px-6 sm:py-20"
    >
      {/* Matching ambient dark-stage glow for seamless tone continuity */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_65%_55%_at_50%_40%,rgba(167,139,250,0.09),transparent_70%)]"
      />

      <div className="relative z-10 mx-auto max-w-[980px]">
        <div className="text-center max-w-[820px] mx-auto">
          <p className="font-mono text-xs uppercase tracking-[0.08em] text-[#A78BFA]">
            Margin First
          </p>
          <h2 className="mt-4 text-3xl sm:text-5xl md:text-[3.5rem] font-extrabold tracking-[-0.035em] leading-[1.08] text-white">
            I anchor growth in{' '}
            <span className="text-[#C4B5FD]">unit economics &amp; margin.</span>
          </h2>
          <p className="mx-auto mt-5 max-w-[54ch] text-base leading-[1.68] text-[#A1A1AA] sm:text-[17px]">
            Every rupee spent on marketing, commerce, or tech should lead back to real profit.
          </p>
        </div>

        <div className="mt-12 sm:mt-14 grid grid-cols-1 gap-x-10 gap-y-8 sm:grid-cols-2 border-t border-white/[0.08] pt-10">
          {MARGIN_ANCHORS.map((item) => (
            <div key={item.index} className="space-y-2">
              <span className="font-mono text-xs tabular-nums text-[#A78BFA]">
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
