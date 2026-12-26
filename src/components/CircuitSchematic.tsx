import { useEffect, useRef } from 'react';
import {
  MODULE_MAP,
  type ModuleId,
  TRACE_COLOR_MAP,
  TRACE_DOMAINS,
  type TraceDomain,
} from '../data/circuitData';

interface CircuitSchematicProps {
  selectedModule: ModuleId;
  fiberCut: boolean;
  onSelectModule: (id: ModuleId) => void;
}

const TRACE_TO_PRIMARY_MODULE: Record<TraceDomain, ModuleId> = {
  vrm: 'vrm',
  bmc: 'bmc',
  cpu: 'cpu',
  copper: 'optical',
  ofc: 'optical',
  '5g': 'tower',
  sat: 'sat',
  cooling: 'cooling',
};

const SVG_VIEWBOX_WIDTH = 860;

// Horizontal centers (x + w / 2) of each ChipBlock in SVG viewBox coordinates
const CHIP_CENTER_X: Record<ModuleId, number> = {
  vrm: 134,
  cpu: 318,
  bmc: 134,
  optical: 456,
  tower: 664,
  sat: 664,
  cooling: 134,
};

export function CircuitSchematic({
  selectedModule,
  fiberCut,
  onSelectModule,
}: CircuitSchematicProps) {
  const scrollContainerRef = useRef<HTMLDivElement | null>(null);
  const svgRef = useRef<SVGSVGElement | null>(null);

  useEffect(() => {
    const container = scrollContainerRef.current;
    const svg = svgRef.current;
    if (!container || !svg) return;

    const maxScroll = container.scrollWidth - container.clientWidth;
    if (maxScroll <= 0) return;

    const centerX = CHIP_CENTER_X[selectedModule];
    const svgRect = svg.getBoundingClientRect();
    const containerRect = container.getBoundingClientRect();
    const chipOffsetInContent =
      container.scrollLeft + (svgRect.left - containerRect.left) + (centerX / SVG_VIEWBOX_WIDTH) * svgRect.width;
    const targetScrollLeft = Math.max(
      0,
      Math.min(maxScroll, chipOffsetInContent - container.clientWidth / 2)
    );
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    container.scrollTo({
      left: targetScrollLeft,
      behavior: prefersReducedMotion ? 'auto' : 'smooth',
    });
  }, [selectedModule]);

  const activeMod = MODULE_MAP[selectedModule];
  const allowedTraces: TraceDomain[] = fiberCut
    ? ['vrm', 'cpu', 'copper', 'ofc', 'sat']
    : activeMod.connectedTraces;

  const isTraceActive = (trace: TraceDomain): boolean =>
    allowedTraces.includes(trace);

  const getTraceOpacity = (trace: TraceDomain): number =>
    isTraceActive(trace) ? 1 : 0.28;

  const getTraceFlowClass = (trace: TraceDomain): string =>
    isTraceActive(trace) ? 'trace-flow' : '';

  const getChipOpacity = (id: ModuleId): number =>
    selectedModule === id ? 1 : 0.8;

  return (
    <section
      aria-label="Interactive Semiconductor and Telecom Circuit Diagram"
      className="h-full rounded-xl bg-[#0A251E] border border-[#1E4A3D] flex flex-col overflow-hidden"
    >
      {/* Minimal Header */}
      <div className="px-5 py-4 border-b border-[#1E4A3D] bg-[#0E2E26] flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="font-headline text-base font-semibold text-white tracking-tight">
            System PCB Schematic
          </h2>
          <p className="text-xs text-[#A3BFB4] mt-0.5">
            Click any chip or trace to inspect its circuit path
          </p>
        </div>
        <span className="font-mono text-xs text-[#E8C477] tabular-nums">
          {activeMod.designator} · {activeMod.shortName}
        </span>
      </div>

      {/* Spacious Interactive SVG Canvas */}
      <div ref={scrollContainerRef} className="relative flex-1 pcb-grid p-4 sm:p-6 overflow-x-auto">
        <svg
          ref={svgRef}
          viewBox="0 0 860 520"
          className="w-full min-w-[640px] h-auto max-w-[860px] mx-auto select-none"
          role="img"
          aria-label="Interactive circuit board schematic connecting VRM Power ICs, Host CPU/GPU, BMC Controller, Optical Transceiver DSP, 5G Baseband ASIC, and Satellite RF Amplifier"
        >
          {/* Zone Boundaries */}
          <rect
            x="16"
            y="16"
            width="524"
            height="488"
            rx="12"
            fill="none"
            stroke="#1E4A3D"
            strokeWidth="1.25"
            strokeDasharray="5 5"
          />
          <text
            x="32"
            y="38"
            fill="#86A89B"
            fontFamily="Source Code Pro, monospace"
            fontSize="11"
            fontWeight="500"
          >
            42U SERVER RACK · BOARD LEVEL
          </text>

          <rect
            x="558"
            y="16"
            width="286"
            height="488"
            rx="12"
            fill="none"
            stroke="#1E4A3D"
            strokeWidth="1.25"
            strokeDasharray="5 5"
          />
          <text
            x="574"
            y="38"
            fill="#86A89B"
            fontFamily="Source Code Pro, monospace"
            fontSize="11"
            fontWeight="500"
          >
            EXTERNAL EDGE &amp; SPACE LINKS
          </text>

          {/* Mounting Holes */}
          <circle cx="30" cy="490" r="3.5" fill="none" stroke="#3B6F5F" strokeWidth="1.2" />
          <circle cx="526" cy="490" r="3.5" fill="none" stroke="#3B6F5F" strokeWidth="1.2" />
          <circle cx="830" cy="490" r="3.5" fill="none" stroke="#3B6F5F" strokeWidth="1.2" />

          {/* 1. RED: VRM Power (48V DC Rail) */}
          <g
            className={`trace-path cursor-pointer ${getTraceFlowClass('vrm')}`}
            style={{ opacity: getTraceOpacity('vrm') }}
            onClick={() => onSelectModule(TRACE_TO_PRIMARY_MODULE.vrm)}
          >
            <path d="M 38 118 L 62 118" fill="none" stroke={TRACE_COLOR_MAP.vrm} strokeWidth="3.2" strokeLinecap="round" className="flow-line" />
            <path d="M 206 118 L 236 118" fill="none" stroke={TRACE_COLOR_MAP.vrm} strokeWidth="3" strokeLinecap="round" className="flow-line" />
            <path d="M 134 166 L 134 364" fill="none" stroke={TRACE_COLOR_MAP.vrm} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" className="flow-line" />
            <path d="M 206 142 L 222 142 L 222 252 L 386 252" fill="none" stroke={TRACE_COLOR_MAP.vrm} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" className="flow-line" />
            <path d="M 464 218 L 464 134 L 584 134" fill="none" stroke={TRACE_COLOR_MAP.vrm} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="flow-line" />
            <path d="M 464 334 L 464 388 L 584 388" fill="none" stroke={TRACE_COLOR_MAP.vrm} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="flow-line" />

            <circle cx="38" cy="118" r="4.5" fill={TRACE_COLOR_MAP.vrm} />
            <circle cx="206" cy="118" r="3" fill={TRACE_COLOR_MAP.vrm} />
            <circle cx="236" cy="118" r="3" fill={TRACE_COLOR_MAP.vrm} />
            <circle cx="134" cy="364" r="3" fill={TRACE_COLOR_MAP.vrm} />
            <circle cx="386" cy="252" r="3" fill={TRACE_COLOR_MAP.vrm} />
            <circle cx="584" cy="134" r="3" fill={TRACE_COLOR_MAP.vrm} />
            <circle cx="584" cy="388" r="3" fill={TRACE_COLOR_MAP.vrm} />
          </g>

          {/* 2. PURPLE: PCIe Gen5 & NVLink Compute Bus */}
          <g
            className={`trace-path cursor-pointer ${getTraceFlowClass('cpu')}`}
            style={{ opacity: getTraceOpacity('cpu') }}
            onClick={() => onSelectModule(TRACE_TO_PRIMARY_MODULE.cpu)}
          >
            <path d="M 326 174 L 326 238 L 386 238" fill="none" stroke={TRACE_COLOR_MAP.cpu} strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" className="flow-line" />
            <path d="M 310 174 L 310 226 L 386 226" fill="none" stroke={TRACE_COLOR_MAP.cpu} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="flow-line" />
            <circle cx="326" cy="174" r="3" fill={TRACE_COLOR_MAP.cpu} />
            <circle cx="386" cy="238" r="3" fill={TRACE_COLOR_MAP.cpu} />
          </g>

          {/* 3. ORANGE: BMC Out-of-Band I2C / SMBus Thermal & Fan PWM */}
          <g
            className={`trace-path cursor-pointer ${getTraceFlowClass('bmc')}`}
            style={{ opacity: getTraceOpacity('bmc') }}
            onClick={() => onSelectModule(TRACE_TO_PRIMARY_MODULE.bmc)}
          >
            <path d="M 206 392 L 266 392 L 266 174" fill="none" stroke={TRACE_COLOR_MAP.bmc} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" className="flow-line" />
            <path d="M 206 414 L 336 414 L 336 300 L 386 300" fill="none" stroke={TRACE_COLOR_MAP.bmc} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" className="flow-line" />
            <path d="M 134 316 L 134 364" fill="none" stroke={TRACE_COLOR_MAP.bmc} strokeWidth="2.0" strokeLinecap="round" className="flow-line" />
            <circle cx="206" cy="392" r="3" fill={TRACE_COLOR_MAP.bmc} />
            <circle cx="266" cy="174" r="3" fill={TRACE_COLOR_MAP.bmc} />
            <circle cx="386" cy="300" r="3" fill={TRACE_COLOR_MAP.bmc} />
          </g>

          {/* 3b. TEAL: CDU Liquid Cooling Loop */}
          <g
            className={`trace-path cursor-pointer ${getTraceFlowClass('cooling')}`}
            style={{ opacity: getTraceOpacity('cooling') }}
            onClick={() => onSelectModule(TRACE_TO_PRIMARY_MODULE.cooling)}
          >
            <path d="M 206 264 L 250 264 L 250 174" fill="none" stroke={TRACE_COLOR_MAP.cooling} strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" className="flow-line" />
            <path d="M 206 280 L 236 280 L 236 164 L 236 154" fill="none" stroke={TRACE_COLOR_MAP.cooling} strokeWidth="2.0" strokeLinecap="round" strokeLinejoin="round" className="flow-line" opacity="0.7" />
            <circle cx="206" cy="264" r="3" fill={TRACE_COLOR_MAP.cooling} />
            <circle cx="250" cy="174" r="3" fill={TRACE_COLOR_MAP.cooling} />
          </g>

          {/* 4. GREEN: Copper LAN */}
          <g
            className={`trace-path cursor-pointer ${getTraceFlowClass('copper')}`}
            style={{ opacity: getTraceOpacity('copper') }}
            onClick={() => onSelectModule(TRACE_TO_PRIMARY_MODULE.copper)}
          >
            <path d="M 62 414 L 38 414" fill="none" stroke={TRACE_COLOR_MAP.copper} strokeWidth="2.8" strokeLinecap="round" className="flow-line" />
            <path d="M 288 174 L 288 282 L 386 282" fill="none" stroke={TRACE_COLOR_MAP.copper} strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" className="flow-line" />
            <circle cx="38" cy="414" r="4.5" fill={TRACE_COLOR_MAP.copper} />
            <circle cx="288" cy="174" r="3" fill={TRACE_COLOR_MAP.copper} />
            <circle cx="386" cy="282" r="3" fill={TRACE_COLOR_MAP.copper} />
          </g>

          {/* 5. BLUE: OFC Optical Fiber Trunk */}
          <g
            className={`trace-path cursor-pointer ${getTraceFlowClass('ofc')}`}
            style={{ opacity: getTraceOpacity('ofc') }}
            onClick={() => onSelectModule(TRACE_TO_PRIMARY_MODULE.ofc)}
          >
            <path d="M 526 248 L 548 248 L 548 166 L 584 166" fill="none" stroke={TRACE_COLOR_MAP.ofc} strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" className="flow-line" />
            <path d="M 526 304 L 548 304 L 548 358 L 584 358" fill="none" stroke={TRACE_COLOR_MAP.ofc} strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" className="flow-line" />
            <path opacity={fiberCut ? 0.15 : 1} d="M 526 276 L 784 276" fill="none" stroke={TRACE_COLOR_MAP.ofc} strokeWidth="3.4" strokeLinecap="round" className="flow-line" />
            <circle cx="526" cy="276" r="3.2" fill={TRACE_COLOR_MAP.ofc} />
            <circle cx="584" cy="166" r="3" fill={TRACE_COLOR_MAP.ofc} />
            <circle cx="584" cy="358" r="3" fill={TRACE_COLOR_MAP.ofc} />
            <circle cx="784" cy="276" r="4.8" fill={TRACE_COLOR_MAP.ofc} />
          </g>

          {/* 6. CYAN: 5G Tower mmWave Output */}
          <g
            className={`trace-path cursor-pointer ${getTraceFlowClass('5g')}`}
            style={{ opacity: getTraceOpacity('5g') }}
            onClick={() => onSelectModule(TRACE_TO_PRIMARY_MODULE['5g'])}
          >
            <path d="M 744 150 L 784 150" fill="none" stroke={TRACE_COLOR_MAP['5g']} strokeWidth="3.2" strokeLinecap="round" className="flow-line" />
            <path d="M 797 137 A 18 18 0 0 1 797 163" fill="none" stroke={TRACE_COLOR_MAP['5g']} strokeWidth="2.2" strokeLinecap="round" />
            <path d="M 808 128 A 29 29 0 0 1 808 172" fill="none" stroke={TRACE_COLOR_MAP['5g']} strokeWidth="1.9" strokeLinecap="round" opacity="0.72" />
            <path d="M 819 120 A 38 38 0 0 1 819 180" fill="none" stroke={TRACE_COLOR_MAP['5g']} strokeWidth="1.5" strokeLinecap="round" opacity="0.45" />
            <circle cx="744" cy="150" r="3.5" fill={TRACE_COLOR_MAP['5g']} />
          </g>

          {/* 7. GOLD: Satellite Ka-Band Uplink */}
          <g
            className={`trace-path cursor-pointer ${getTraceFlowClass('sat')}`}
            style={{ opacity: getTraceOpacity('sat') }}
            onClick={() => onSelectModule(TRACE_TO_PRIMARY_MODULE.sat)}
          >
            <path d="M 744 374 L 784 374" fill="none" stroke={TRACE_COLOR_MAP.sat} strokeWidth="3.2" strokeLinecap="round" className="flow-line" />
            <path d="M 797 361 A 18 18 0 0 1 797 387" fill="none" stroke={TRACE_COLOR_MAP.sat} strokeWidth="2.2" strokeLinecap="round" />
            <path d="M 808 352 A 29 29 0 0 1 808 396" fill="none" stroke={TRACE_COLOR_MAP.sat} strokeWidth="1.9" strokeLinecap="round" opacity="0.72" />
            <path d="M 819 344 A 38 38 0 0 1 819 404" fill="none" stroke={TRACE_COLOR_MAP.sat} strokeWidth="1.5" strokeLinecap="round" opacity="0.45" />
            <circle cx="744" cy="374" r="3.5" fill={TRACE_COLOR_MAP.sat} />
          </g>

          {fiberCut && (
            <g>
              <path d="M 650 266 L 670 286 M 670 266 L 650 286" stroke="#FF6B5E" strokeWidth="4" strokeLinecap="round" />
              <text x="660" y="304" textAnchor="middle" fill="#FF6B5E" fontSize="12" fontWeight="600">Fiber cut</text>
            </g>
          )}

          {/* External Edge Port Labels */}
          <text x="26" y="102" fill={TRACE_COLOR_MAP.vrm} fontFamily="Source Code Pro, monospace" fontSize="10.5" fontWeight="500">48V IN</text>
          <text x="26" y="438" fill={TRACE_COLOR_MAP.copper} fontFamily="Source Code Pro, monospace" fontSize="10.5" fontWeight="500">1GbE LAN</text>
          <text x="742" y="262" fill={TRACE_COLOR_MAP.ofc} fontFamily="Source Code Pro, monospace" fontSize="10.5" fontWeight="500">OFC TRUNK</text>
          <text x="752" y="114" fill={TRACE_COLOR_MAP['5g']} fontFamily="Source Code Pro, monospace" fontSize="10.5" fontWeight="500">5G TOWER</text>
          <text x="758" y="336" fill={TRACE_COLOR_MAP.sat} fontFamily="Source Code Pro, monospace" fontSize="10.5" fontWeight="500">LEO SAT RF</text>

          {/* 6 Clickable Semiconductor Blocks */}
          <ChipBlock
            moduleId="vrm"
            x={62}
            y={72}
            w={144}
            h={94}
            selected={selectedModule === 'vrm'}
            opacity={getChipOpacity('vrm')}
            titleLine1="VRM & GaN"
            titleLine2="Power ICs"
            subtitle="48V → 1.2V Core"
            onSelect={onSelectModule}
          />

          <ChipBlock
            moduleId="cpu"
            x={236}
            y={72}
            w={164}
            h={102}
            selected={selectedModule === 'cpu'}
            opacity={getChipOpacity('cpu')}
            titleLine1="CPU / GPU"
            subtitle="PCIe Gen5 · NVLink"
            showTopPins
            onSelect={onSelectModule}
          />

          <ChipBlock
            moduleId="cooling"
            x={62}
            y={224}
            w={144}
            h={92}
            selected={selectedModule === 'cooling'}
            opacity={getChipOpacity('cooling')}
            titleLine1="CDU & Liquid"
            titleLine2="Cooling Unit"
            subtitle="Cold-Plate · Pumps"
            onSelect={onSelectModule}
          />

          <ChipBlock
            moduleId="bmc"
            x={62}
            y={364}
            w={144}
            h={92}
            selected={selectedModule === 'bmc'}
            opacity={getChipOpacity('bmc')}
            titleLine1="BMC Controller"
            subtitle="I2C · Fan PWM"
            onSelect={onSelectModule}
          />

          <ChipBlock
            moduleId="optical"
            x={386}
            y={218}
            w={140}
            h={116}
            selected={selectedModule === 'optical'}
            opacity={getChipOpacity('optical')}
            titleLine1="Optical"
            titleLine2="Transceiver DSP"
            subtitle="800G ZR+ PAM4"
            onSelect={onSelectModule}
          />

          <ChipBlock
            moduleId="tower"
            x={584}
            y={102}
            w={160}
            h={96}
            selected={selectedModule === 'tower'}
            opacity={getChipOpacity('tower')}
            titleLine1="5G Baseband"
            titleLine2="ASIC & GaN PA"
            subtitle="eCPRI · 28 GHz"
            onSelect={onSelectModule}
          />

          <ChipBlock
            moduleId="sat"
            x={584}
            y={326}
            w={160}
            h={96}
            selected={selectedModule === 'sat'}
            opacity={getChipOpacity('sat')}
            titleLine1="Satellite Modem"
            titleLine2="& Ka-Band Amp"
            subtitle="GaN · LEO Failover"
            onSelect={onSelectModule}
          />
        </svg>
      </div>

      {/* Quiet Single-Row Color Legend */}
      <div className="px-5 py-3 border-t border-[#1E4A3D] bg-[#0E2E26] flex flex-wrap items-center justify-center gap-x-5 gap-y-2">
        {TRACE_DOMAINS.map((domain) => {
          const active = isTraceActive(domain.id);
          return (
            <button
              key={domain.id}
              type="button"
              onClick={() => onSelectModule(TRACE_TO_PRIMARY_MODULE[domain.id])}
              className={`inline-flex items-center gap-2 text-xs transition-opacity whitespace-nowrap ${
                active ? 'text-[#ECF3EE] opacity-100' : 'text-[#A3BFB4] opacity-55 hover:opacity-90'
              }`}
            >
              <span
                className="w-3 h-0.5 rounded-full shrink-0"
                style={{ backgroundColor: domain.color }}
                aria-hidden="true"
              />
              <span>{domain.label}</span>
            </button>
          );
        })}
      </div>
    </section>
  );
}

interface ChipBlockProps {
  moduleId: ModuleId;
  x: number;
  y: number;
  w: number;
  h: number;
  selected: boolean;
  opacity: number;
  titleLine1: string;
  titleLine2?: string;
  subtitle: string;
  showTopPins?: boolean;
  onSelect: (id: ModuleId) => void;
}

function ChipBlock({
  moduleId,
  x,
  y,
  w,
  h,
  selected,
  opacity,
  titleLine1,
  titleLine2,
  subtitle,
  showTopPins,
  onSelect,
}: ChipBlockProps) {
  const mod = MODULE_MAP[moduleId];
  const strokeColor = selected ? mod.primaryColor : '#3B6F5F';

  return (
    <g
      data-module-id={moduleId}
      className="cursor-pointer transition-opacity duration-150 focus:outline-none"
      style={{ opacity }}
      tabIndex={0}
      role="button"
      aria-pressed={selected}
      aria-label={`Select ${mod.designator} ${mod.shortName}`}
      onClick={() => onSelect(moduleId)}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onSelect(moduleId);
        }
      }}
    >
      {showTopPins &&
        [20, 44, 68, 92, 116, 140].map((offset) => (
          <line
            key={offset}
            x1={x + offset}
            y1={y - 8}
            x2={x + offset}
            y2={y}
            stroke="#585E73"
            strokeWidth="2"
          />
        ))}

      <rect
        x={x}
        y={y}
        width={w}
        height={h}
        rx="10"
        fill={selected ? '#143D32' : '#06130F'}
        stroke={strokeColor}
        strokeWidth={selected ? 2.4 : 1.4}
      />

      <text
        x={x + 12}
        y={y + 22}
        fill={selected ? mod.primaryColor : '#E8C477'}
        fontFamily="Source Code Pro, monospace"
        fontSize="11"
        fontWeight="600"
      >
        {mod.designator}
      </text>
      <circle cx={x + w - 14} cy={y + 18} r="3" fill={mod.primaryColor} />

      {titleLine2 ? (
        <>
          <text
            x={x + 12}
            y={y + 49}
            fill="#F1F3FA"
            fontFamily="Wix Madefor Display, sans-serif"
            fontSize="13.5"
            fontWeight="600"
          >
            {titleLine1}
          </text>
          <text
            x={x + 12}
            y={y + 67}
            fill="#F1F3FA"
            fontFamily="Wix Madefor Display, sans-serif"
            fontSize="13.5"
            fontWeight="600"
          >
            {titleLine2}
          </text>
          <text
            x={x + 12}
            y={y + h - 14}
            fill="#A3BFB4"
            fontFamily="Source Code Pro, monospace"
            fontSize="10.2"
          >
            {subtitle}
          </text>
        </>
      ) : (
        <>
          <text
            x={x + 12}
            y={y + 52}
            fill="#F1F3FA"
            fontFamily="Wix Madefor Display, sans-serif"
            fontSize="14.5"
            fontWeight="600"
          >
            {titleLine1}
          </text>
          <text
            x={x + 12}
            y={y + h - 18}
            fill="#A3BFB4"
            fontFamily="Source Code Pro, monospace"
            fontSize="10.5"
          >
            {subtitle}
          </text>
        </>
      )}
    </g>
  );
}
