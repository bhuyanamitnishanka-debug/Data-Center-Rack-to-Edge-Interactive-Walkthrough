import type { Provenance, ValidationConfidence } from '../data/simulatorModel';

interface ProvenanceBadgeProps {
  type: Provenance;
  compact?: boolean;
}

const PROVENANCE_STYLES: Record<Provenance, { classes: string; title: string; label: string }> = {
  MEASURED: {
    classes: 'border-[#34D399]/70 bg-[#064E3B]/70 text-[#6EE7B7]',
    title: 'Verified physical instrument or sensor reading (unavailable in offline simulation).',
    label: 'MEASURED',
  },
  'USER-REPORTED': {
    classes: 'border-[#38BDF8]/65 bg-[#0C4A6E]/55 text-[#7DD3FC]',
    title: 'Operator-entered reading; not independently verified by an instrument.',
    label: 'USER-REPORTED',
  },
  CALCULATED: {
    classes: 'border-[#E8C477]/55 bg-[#422D08]/55 text-[#F3D899]',
    title: 'Derived mathematically from simplified equations (origin only — not validation status).',
    label: 'CALCULATED',
  },
  ILLUSTRATIVE: {
    classes: 'border-[#3B6F5F] bg-[#0A251E] text-[#A3BFB4]',
    title: 'Example default, rack layout, nameplate rating, or design assumption.',
    label: 'ILLUSTRATIVE',
  },
};

export function ProvenanceBadge({ type, compact = false }: ProvenanceBadgeProps) {
  const cfg = PROVENANCE_STYLES[type];
  return (
    <span
      title={cfg.title}
      className={`inline-flex items-center rounded border font-mono uppercase tracking-wider shrink-0 select-none ${
        compact ? 'px-1.5 py-px text-[9px] leading-tight' : 'px-1.5 py-0.5 text-[10px] leading-none'
      } ${cfg.classes}`}
    >
      {cfg.label}
    </span>
  );
}

interface ConfidenceBadgeProps {
  status: ValidationConfidence;
  compact?: boolean;
}

const CONFIDENCE_STYLES: Record<
  ValidationConfidence,
  { classes: string; title: string; label: string }
> = {
  'SOFTWARE VERIFIED': {
    classes: 'border-[#34D399]/55 bg-[#064E3B]/45 text-[#6EE7B7]',
    title: 'Implementation passed automated numerical checks in this session.',
    label: 'SOFTWARE VERIFIED',
  },
  'CHECK FAILED': {
    classes: 'border-[#EF4444]/70 bg-[#450A0A]/60 text-[#FCA5A5]',
    title: 'One or more automated numerical or allocation checks failed.',
    label: 'CHECK FAILED',
  },
  'EXPERIMENTALLY UNVALIDATED': {
    classes: 'border-[#F59E0B]/55 bg-[#451A03]/55 text-[#FCD34D]',
    title: 'Physical agreement with real rack hardware measurements has not been established.',
    label: 'EXP. UNVALIDATED',
  },
  'HARDWARE UNAVAILABLE': {
    classes: 'border-[#64748B]/55 bg-[#0F172A]/60 text-[#CBD5E1]',
    title: 'No physical sensors or live telemetry hardware are connected.',
    label: 'NO TELEMETRY',
  },
};

export function ConfidenceBadge({ status, compact = false }: ConfidenceBadgeProps) {
  const cfg = CONFIDENCE_STYLES[status];
  return (
    <span
      title={cfg.title}
      className={`inline-flex items-center rounded border font-mono uppercase tracking-wider shrink-0 select-none ${
        compact ? 'px-1.5 py-px text-[9px] leading-tight' : 'px-1.5 py-0.5 text-[10px] leading-none'
      } ${cfg.classes}`}
    >
      {cfg.label}
    </span>
  );
}
