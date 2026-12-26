import {
  type Language,
  MODULE_MAP,
  type ModuleId,
  UI_COPY,
} from '../data/circuitData';

interface EngineeringEssayCardProps {
  selectedModule: ModuleId;
  language: Language;
}

export function EngineeringEssayCard({
  selectedModule,
  language,
}: EngineeringEssayCardProps) {
  const copy = UI_COPY[language];
  const mod = MODULE_MAP[selectedModule];
  const content = mod.essay[language];

  return (
    <article className="flex-1 rounded-xl bg-[#0E2E26] border border-[#1E4A3D] flex flex-col overflow-hidden">
      {/* Minimal Header */}
      <header className="px-5 py-3.5 border-b border-[#1E4A3D] flex items-center justify-between gap-3">
        <div className="min-w-0">
          <h2 className="font-headline text-sm font-semibold text-white tracking-tight truncate">
            {copy.essayHeading}
          </h2>
        </div>
        <div className="flex items-center gap-2 text-xs text-[#A3BFB4] shrink-0">
          <span
            className="w-2 h-2 rounded-full shrink-0"
            style={{ backgroundColor: mod.primaryColor }}
            aria-hidden="true"
          />
          <span className="font-mono text-[#ECF3EE]">{mod.designator}</span>
          <span aria-hidden="true">·</span>
          <span>{content.badge}</span>
        </div>
      </header>

      {/* Focused Multilingual Explanation */}
      <div className="p-5 flex-1 flex flex-col justify-between gap-4">
        <div className="flex flex-col gap-3">
          <div className="flex flex-col gap-1">
            <h3 className="font-headline text-lg font-semibold text-white leading-snug text-balance">
              {content.title}
            </h3>
            <p className="text-xs sm:text-sm text-[#B5BAC9] leading-relaxed">
              {content.summary}
            </p>
          </div>

          <dl className="flex flex-col gap-2">
            {content.points.map(([heading, body]) => (
              <div
                key={heading}
                className="p-3 rounded-lg bg-[#071A16] border border-[#1E4A3D] flex flex-col gap-1"
              >
                <dt className="text-xs font-semibold text-[#ECF3EE]">{heading}</dt>
                <dd className="text-xs text-[#B5BAC9] leading-relaxed">{body}</dd>
              </div>
            ))}
          </dl>
        </div>

        {/* Clean 3-Metric Strip */}
        <div className="grid grid-cols-3 gap-2.5 pt-3 border-t border-[#1E4A3D]">
          <div className="min-w-0">
            <p className="text-[11px] text-[#A3BFB4] truncate">{copy.mediumLabel}</p>
            <p className="font-mono text-xs font-medium text-[#ECF3EE] mt-0.5 truncate tabular-nums">
              {mod.medium}
            </p>
          </div>
          <div className="min-w-0">
            <p className="text-[11px] text-[#A3BFB4] truncate">{copy.bandwidthLabel}</p>
            <p className="font-mono text-xs font-medium text-[#E8C477] mt-0.5 truncate tabular-nums">
              {mod.bandwidth}
            </p>
          </div>
          <div className="min-w-0">
            <p className="text-[11px] text-[#A3BFB4] truncate">{copy.latencyLabel}</p>
            <p className="font-mono text-xs font-medium text-[#ECF3EE] mt-0.5 truncate tabular-nums">
              {mod.latency}
            </p>
          </div>
        </div>
      </div>
    </article>
  );
}
