import {
  AlertTriangle,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Download,
  RotateCcw,
  ShieldAlert,
  Thermometer,
  XCircle,
  Zap,
} from 'lucide-react';
import { MODULE_MAP, type ModuleId } from '../data/circuitData';
import {
  APP_VERSION,
  type CoolingMode,
  MODEL_VERSION,
  RACK_EQUIPMENT,
  RACK_TOTAL_RATED_WATTS,
  type RackUnitId,
  SIMULATION_EQUATIONS,
  type SimulatorInputs,
  type SimulatorOutputs,
  computeScenarioId,
  exportScenarioJson,
  getInputProvenance,
  runValidationChecks,
  updateOperatorInput,
} from '../data/simulatorModel';
import { ConfidenceBadge, ProvenanceBadge } from './ProvenanceBadge';

interface MeasuredToggleProps {
  measuredMode: boolean;
  onToggle: (next: boolean) => void;
}

function MeasuredModeBanner({ measuredMode, onToggle }: MeasuredToggleProps) {
  return (
    <div className="p-2.5 rounded-lg bg-[#071A16] border border-[#1E4A3D] flex items-center justify-between gap-2">
      <div className="min-w-0">
        <p className="text-[11px] font-medium text-[#ECF3EE]">
          User-reported input mode
        </p>
        <p className="text-[10px] text-[#A3BFB4] leading-snug">
          Untouched defaults stay ILLUSTRATIVE; edited values become USER-REPORTED (not instrument MEASURED).
        </p>
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={measuredMode}
        onClick={() => onToggle(!measuredMode)}
        className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full border transition-colors ${
          measuredMode
            ? 'bg-[#0C4A6E] border-[#38BDF8]'
            : 'bg-[#0E2E26] border-[#3B6F5F]'
        }`}
      >
        <span
          className={`inline-block h-4 w-4 rounded-full transition-transform ${
            measuredMode ? 'translate-x-5 bg-[#7DD3FC]' : 'translate-x-1 bg-[#A3BFB4]'
          }`}
        />
      </button>
    </div>
  );
}

interface InspectPanelProps {
  selectedUnitId: RackUnitId;
  onSelectUnit: (id: RackUnitId) => void;
  onJumpToModule: (moduleId: ModuleId, openEssay: boolean) => void;
  outputs: SimulatorOutputs;
}

export function InspectPanel({
  selectedUnitId,
  onSelectUnit,
  onJumpToModule,
  outputs,
}: InspectPanelProps) {
  const unit = RACK_EQUIPMENT.find((e) => e.id === selectedUnitId) ?? RACK_EQUIPMENT[6];
  const linkedMod = MODULE_MAP[unit.moduleId];

  const zoneTemp =
    unit.id === 'gpu-nodes' || unit.id === 'cpu-nodes'
      ? outputs.thermal.cpuGpuTempC
      : unit.id === 'tor-optical' || unit.id === 'edge-handoff'
        ? outputs.thermal.opticalTempC
        : unit.id === 'ups' || unit.id === 'battery' || unit.id === 'pdu'
          ? outputs.thermal.powerZoneTempC
          : outputs.thermal.outletTempC;

  return (
    <div className="flex flex-col gap-3.5">
      {/* Compact 42U Elevation Selector */}
      <div className="flex flex-col gap-1.5">
        <div className="flex items-center justify-between gap-2">
          <span className="text-[11px] font-medium text-[#A3BFB4]">42U Rack Elevation (Top U42 → Bottom U1)</span>
          <ProvenanceBadge type="ILLUSTRATIVE" compact />
        </div>
        <div className="grid grid-cols-2 gap-1.5 max-h-[156px] overflow-y-auto pr-1">
          {[...RACK_EQUIPMENT].reverse().map((eq) => {
            const active = eq.id === unit.id;
            return (
              <button
                key={eq.id}
                type="button"
                aria-pressed={active}
                onClick={() => onSelectUnit(eq.id)}
                className={`px-2 py-1.5 rounded-md border text-left flex items-center justify-between gap-1.5 transition-colors ${
                  active
                    ? 'bg-[#17443A] border-[#E8C477] text-white'
                    : 'bg-[#071A16] border-[#1E4A3D] text-[#A3BFB4] hover:border-[#3B6F5F] hover:text-white'
                }`}
              >
                <span className="flex items-center gap-1.5 min-w-0">
                  <span
                    className="w-2 h-2 rounded-full shrink-0"
                    style={{ backgroundColor: eq.accentColor }}
                    aria-hidden="true"
                  />
                  <span className="text-[11px] font-medium truncate">{eq.shortName}</span>
                </span>
                <span className="font-mono text-[10px] text-[#E8C477] shrink-0">
                  U{eq.uStart === eq.uEnd ? eq.uStart : `${eq.uStart}-${eq.uEnd}`}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Selected Unit Card */}
      <div className="p-3.5 rounded-lg bg-[#071A16] border border-[#1E4A3D] flex flex-col gap-3">
        <div className="flex items-start justify-between gap-2">
          <div>
            <p className="font-mono text-[10px] text-[#E8C477] uppercase tracking-wider">
              U{unit.uStart === unit.uEnd ? unit.uStart : `${unit.uStart}–U${unit.uEnd}`} · {unit.category}
            </p>
            <h3 className="font-headline text-base font-semibold text-white mt-0.5 leading-snug">
              {unit.name}
            </h3>
          </div>
          <span
            className="w-2.5 h-2.5 rounded-full mt-1.5 shrink-0"
            style={{ backgroundColor: unit.accentColor }}
            aria-hidden="true"
          />
        </div>

        <p className="text-xs text-[#A3BFB4] leading-relaxed">{unit.description}</p>

        <div className="grid grid-cols-2 gap-2">
          <div className="p-2 rounded-md bg-[#0E2E26] border border-[#1E4A3D]">
            <div className="flex items-center justify-between gap-1">
              <span className="text-[10px] text-[#A3BFB4]">Nameplate Rating</span>
              <ProvenanceBadge type="ILLUSTRATIVE" compact />
            </div>
            <p className="font-mono text-sm font-semibold text-white mt-1 tabular-nums">
              {(unit.ratedWatts / 1000).toFixed(2)} kW
            </p>
          </div>

          <div className="p-2 rounded-md bg-[#0E2E26] border border-[#1E4A3D]">
            <div className="flex items-center justify-between gap-1">
              <span className="text-[10px] text-[#A3BFB4]">Est. Zone Temp</span>
              <ProvenanceBadge type="CALCULATED" compact />
            </div>
            <p className="font-mono text-sm font-semibold text-[#E8C477] mt-1 tabular-nums">
              {zoneTemp.toFixed(1)} °C
            </p>
          </div>
        </div>

        <div className="flex flex-col gap-1">
          <span className="text-[11px] font-medium text-[#ECF3EE]">Internal Assemblies</span>
          <ul className="grid grid-cols-2 gap-1">
            {unit.internalParts.map((part) => (
              <li
                key={part}
                className="text-[11px] text-[#A3BFB4] bg-[#0A251E] border border-[#1E4A3D] rounded px-2 py-1"
              >
                {part}
              </li>
            ))}
          </ul>
        </div>

        <div className="flex flex-wrap items-center gap-2 pt-1 border-t border-[#1E4A3D]">
          <button
            type="button"
            onClick={() => onJumpToModule(unit.moduleId, true)}
            className="flex-1 min-w-[140px] inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-[#E8C477] text-[#221704] text-xs font-semibold hover:bg-[#F3D899] transition-colors"
          >
            <BookOpen className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Essay: {linkedMod.designator} {linkedMod.shortName}</span>
          </button>
          <button
            type="button"
            onClick={() => onJumpToModule(unit.moduleId, false)}
            className="inline-flex items-center justify-center gap-1 px-2.5 py-2 rounded-lg border border-[#3B6F5F] text-xs font-medium text-[#ECF3EE] hover:border-[#E8C477] transition-colors"
          >
            <span>PCB</span>
            <ArrowRight className="w-3 h-3" aria-hidden="true" />
          </button>
        </div>
      </div>

      <p className="text-[10px] text-[#86A89B] leading-relaxed">
        Total illustrative rack nameplate capacity: <span className="font-mono text-[#ECF3EE]">{(RACK_TOTAL_RATED_WATTS / 1000).toFixed(2)} kW</span>. Layout and ratings are example assumptions, not live measurements.
      </p>
    </div>
  );
}

interface LabSharedProps {
  inputs: SimulatorInputs;
  outputs: SimulatorOutputs;
  onChange: (updater: (prev: SimulatorInputs) => SimulatorInputs) => void;
}

export function ThermalLabPanel({ inputs, outputs, onChange }: LabSharedProps) {
  const { thermal } = outputs;
  const inletProv = getInputProvenance(inputs.inletTempC, inputs.measuredMode);
  const fanProv = getInputProvenance(inputs.fanRpm, inputs.measuredMode);

  const zones = [
    { label: 'Inlet Air', temp: inputs.inletTempC.value, max: 50, prov: inletProv, color: '#22D3EE' },
    { label: 'CPU / GPU Zone', temp: thermal.cpuGpuTempC, max: 100, prov: 'CALCULATED' as const, color: '#A855F7' },
    { label: 'Optical DSP Zone', temp: thermal.opticalTempC, max: 90, prov: 'CALCULATED' as const, color: '#3B82F6' },
    { label: 'Power / PSU Zone', temp: thermal.powerZoneTempC, max: 90, prov: 'CALCULATED' as const, color: '#EF4444' },
    { label: 'Rear Exhaust Air', temp: thermal.outletTempC, max: 60, prov: 'CALCULATED' as const, color: '#F59E0B' },
  ];

  const statusTone =
    thermal.thermalStatus === 'critical'
      ? 'border-[#EF4444]/60 bg-[#450A0A]/50 text-[#FCA5A5]'
      : thermal.thermalStatus === 'elevated'
        ? 'border-[#F59E0B]/60 bg-[#451A03]/50 text-[#FCD34D]'
        : 'border-[#34D399]/50 bg-[#064E3B]/40 text-[#6EE7B7]';

  return (
    <div className="flex flex-col gap-3">
      <MeasuredModeBanner
        measuredMode={inputs.measuredMode}
        onToggle={(next) => onChange((prev) => ({ ...prev, measuredMode: next }))}
      />

      {/* Cooling Mode Selector */}
      <div className="flex flex-col gap-1.5">
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-medium text-[#ECF3EE]">Cooling Mode</span>
          <ProvenanceBadge type="ILLUSTRATIVE" compact />
        </div>
        <div className="grid grid-cols-3 gap-1 p-1 rounded-lg bg-[#071A16] border border-[#1E4A3D]">
          {(['air', 'hybrid', 'liquid'] as CoolingMode[]).map((mode) => (
            <button
              key={mode}
              type="button"
              aria-pressed={inputs.coolingMode === mode}
              onClick={() => onChange((prev) => ({ ...prev, coolingMode: mode }))}
              className={`py-1.5 rounded-md text-xs font-medium capitalize transition-colors ${
                inputs.coolingMode === mode
                  ? 'bg-[#14B8A6] text-[#042420] font-semibold'
                  : 'text-[#A3BFB4] hover:text-white'
              }`}
            >
              {mode}
            </button>
          ))}
        </div>
      </div>

      {/* Inlet Temp & Fan RPM Sliders */}
      <div className="p-3 rounded-lg bg-[#071A16] border border-[#1E4A3D] flex flex-col gap-3">
        <label className="flex flex-col gap-1.5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs text-[#ECF3EE]">Inlet Air Temp</span>
            <div className="flex items-center gap-1.5">
              <span className="font-mono text-xs text-[#E8C477] tabular-nums">
                {inputs.inletTempC.value.toFixed(1)} °C
              </span>
              <ProvenanceBadge type={inletProv} compact />
            </div>
          </div>
          <input
            type="range"
            min={15}
            max={34}
            step={0.5}
            value={inputs.inletTempC.value}
            onChange={(e) =>
              onChange((prev) => ({
                ...prev,
                inletTempC: updateOperatorInput(Number(e.target.value)),
              }))
            }
            className="accent-[#14B8A6] cursor-pointer"
          />
        </label>

        <label className="flex flex-col gap-1.5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs text-[#ECF3EE]">Fan Wall Speed</span>
            <div className="flex items-center gap-1.5">
              <span className="font-mono text-xs text-[#E8C477] tabular-nums">
                {Math.round(inputs.fanRpm.value)} RPM
              </span>
              <ProvenanceBadge type={fanProv} compact />
            </div>
          </div>
          <input
            type="range"
            min={2000}
            max={10000}
            step={200}
            value={inputs.fanRpm.value}
            onChange={(e) =>
              onChange((prev) => ({
                ...prev,
                fanRpm: updateOperatorInput(Number(e.target.value)),
              }))
            }
            className="accent-[#14B8A6] cursor-pointer"
          />
        </label>
      </div>

      {/* Airflow & Delta-T Summary */}
      <div className="grid grid-cols-3 gap-2">
        <div className="p-2.5 rounded-lg bg-[#071A16] border border-[#1E4A3D]">
          <span className="text-[10px] text-[#A3BFB4] block">Airflow</span>
          <span className="font-mono text-sm font-semibold text-white tabular-nums">
            {Math.round(thermal.airflowCFM)}
          </span>
          <span className="text-[10px] text-[#A3BFB4] ml-0.5">CFM</span>
        </div>
        <div className="p-2.5 rounded-lg bg-[#071A16] border border-[#1E4A3D]">
          <span className="text-[10px] text-[#A3BFB4] block">Air ΔT Rise</span>
          <span className="font-mono text-sm font-semibold text-[#E8C477] tabular-nums">
            +{thermal.deltaTC.toFixed(1)} °C
          </span>
        </div>
        <div className="p-2.5 rounded-lg bg-[#071A16] border border-[#1E4A3D]">
          <span className="text-[10px] text-[#A3BFB4] block">Liquid Share</span>
          <span className="font-mono text-sm font-semibold text-[#5EEAD4] tabular-nums">
            {Math.round(thermal.liquidHeatShare * 100)}%
          </span>
        </div>
      </div>

      {/* Multi-Zone Bar Breakdown */}
      <div className="p-3 rounded-lg bg-[#071A16] border border-[#1E4A3D] flex flex-col gap-2.5">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5">
            <Thermometer className="w-3.5 h-3.5 text-[#E8C477]" aria-hidden="true" />
            <span className="text-xs font-semibold text-white">Multi-Zone Estimates</span>
          </div>
          <span className={`px-2 py-0.5 rounded border text-[10px] font-mono uppercase ${statusTone}`}>
            {thermal.thermalStatus}
          </span>
        </div>

        <div className="flex flex-col gap-2">
          {zones.map((z) => {
            const pct = Math.max(8, Math.min(100, (z.temp / z.max) * 100));
            return (
              <div key={z.label} className="flex flex-col gap-1">
                <div className="flex items-center justify-between gap-2 text-[11px]">
                  <span className="text-[#ECF3EE]">{z.label}</span>
                  <div className="flex items-center gap-1.5">
                    <span className="font-mono text-[#E8C477] tabular-nums">{z.temp.toFixed(1)} °C</span>
                    <ProvenanceBadge type={z.prov} compact />
                  </div>
                </div>
                <div className="h-1.5 rounded-full bg-[#0E2E26] overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-150"
                    style={{ width: `${pct}%`, backgroundColor: z.color }}
                  />
                </div>
              </div>
            );
          })}
        </div>
        <div className="pt-2 border-t border-[#1E4A3D] flex flex-wrap items-center justify-between gap-1.5">
          <span className="font-mono text-[10px] text-[#A3BFB4]">
            EQ-THM-01 / 02 · Input: {inletProv === 'USER-REPORTED' || fanProv === 'USER-REPORTED' ? 'USER-REPORTED' : 'ILLUSTRATIVE'}
          </span>
          <ConfidenceBadge status="EXPERIMENTALLY UNVALIDATED" compact />
        </div>
        <p className="text-[10px] text-[#86A89B]">
          Simplified steady-state heat balance (not CFD or live die telemetry).
        </p>
      </div>
    </div>
  );
}

export function PowerLabPanel({ inputs, outputs, onChange }: LabSharedProps) {
  const { power } = outputs;
  const itProv = getInputProvenance(inputs.itLoadKw, inputs.measuredMode);
  const busProv = getInputProvenance(inputs.busVoltageV, inputs.measuredMode);
  const vrmProv = getInputProvenance(inputs.vrmEfficiencyPct, inputs.measuredMode);
  const upsProv = getInputProvenance(inputs.upsEfficiencyPct, inputs.measuredMode);

  return (
    <div className="flex flex-col gap-3">
      <MeasuredModeBanner
        measuredMode={inputs.measuredMode}
        onToggle={(next) => onChange((prev) => ({ ...prev, measuredMode: next }))}
      />

      <div className="p-3 rounded-lg bg-[#071A16] border border-[#1E4A3D] flex flex-col gap-2.5">
        <label className="flex flex-col gap-1">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs text-[#ECF3EE]">IT Rack Load</span>
            <div className="flex items-center gap-1.5">
              <span className="font-mono text-xs text-[#E8C477] tabular-nums">{inputs.itLoadKw.value.toFixed(1)} kW</span>
              <ProvenanceBadge type={itProv} compact />
            </div>
          </div>
          <input
            type="range"
            min={2}
            max={36}
            step={0.5}
            value={inputs.itLoadKw.value}
            onChange={(e) =>
              onChange((prev) => ({ ...prev, itLoadKw: updateOperatorInput(Number(e.target.value)) }))
            }
            className="accent-[#E8C477] cursor-pointer"
          />
        </label>

        <label className="flex flex-col gap-1">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs text-[#ECF3EE]">48V DC Bus Voltage</span>
            <div className="flex items-center gap-1.5">
              <span className="font-mono text-xs text-[#E8C477] tabular-nums">{inputs.busVoltageV.value.toFixed(1)} V</span>
              <ProvenanceBadge type={busProv} compact />
            </div>
          </div>
          <input
            type="range"
            min={42}
            max={54}
            step={0.5}
            value={inputs.busVoltageV.value}
            onChange={(e) =>
              onChange((prev) => ({ ...prev, busVoltageV: updateOperatorInput(Number(e.target.value)) }))
            }
            className="accent-[#EF4444] cursor-pointer"
          />
        </label>

        <label className="flex flex-col gap-1">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs text-[#ECF3EE]">VRM Efficiency</span>
            <div className="flex items-center gap-1.5">
              <span className="font-mono text-xs text-[#E8C477] tabular-nums">{inputs.vrmEfficiencyPct.value.toFixed(1)}%</span>
              <ProvenanceBadge type={vrmProv} compact />
            </div>
          </div>
          <input
            type="range"
            min={82}
            max={98}
            step={0.5}
            value={inputs.vrmEfficiencyPct.value}
            onChange={(e) =>
              onChange((prev) => ({ ...prev, vrmEfficiencyPct: updateOperatorInput(Number(e.target.value)) }))
            }
            className="accent-[#E8C477] cursor-pointer"
          />
        </label>

        <label className="flex flex-col gap-1">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs text-[#ECF3EE]">UPS Efficiency</span>
            <div className="flex items-center gap-1.5">
              <span className="font-mono text-xs text-[#E8C477] tabular-nums">{inputs.upsEfficiencyPct.value.toFixed(1)}%</span>
              <ProvenanceBadge type={upsProv} compact />
            </div>
          </div>
          <input
            type="range"
            min={85}
            max={99}
            step={0.5}
            value={inputs.upsEfficiencyPct.value}
            onChange={(e) =>
              onChange((prev) => ({ ...prev, upsEfficiencyPct: updateOperatorInput(Number(e.target.value)) }))
            }
            className="accent-[#E8C477] cursor-pointer"
          />
        </label>
      </div>

      {/* Calculated Power Readouts */}
      <div className="grid grid-cols-2 gap-2">
        <div className="p-2.5 rounded-lg bg-[#071A16] border border-[#1E4A3D]">
          <div className="flex items-center justify-between gap-1">
            <span className="text-[10px] text-[#A3BFB4]">Grid Input Power</span>
            <ProvenanceBadge type="CALCULATED" compact />
          </div>
          <p className="font-mono text-base font-semibold text-white mt-1 tabular-nums">
            {power.inputPowerKw.toFixed(2)} kW
          </p>
        </div>

        <div className="p-2.5 rounded-lg bg-[#071A16] border border-[#1E4A3D]">
          <div className="flex items-center justify-between gap-1">
            <span className="text-[10px] text-[#A3BFB4]">48V Bus Current</span>
            <ProvenanceBadge type="CALCULATED" compact />
          </div>
          <p className="font-mono text-base font-semibold text-[#E8C477] mt-1 tabular-nums">
            {power.busCurrentA.toFixed(1)} A
          </p>
        </div>

        <div className="p-2.5 rounded-lg bg-[#071A16] border border-[#1E4A3D]">
          <span className="text-[10px] text-[#A3BFB4] block">Total Conv. Loss</span>
          <p className="font-mono text-sm font-semibold text-[#FCA5A5] mt-0.5 tabular-nums">
            {power.totalLossKw.toFixed(2)} kW
          </p>
          <span className="text-[10px] text-[#86A89B]">
            VRM {power.vrmLossKw.toFixed(2)} · UPS {power.upsLossKw.toFixed(2)}
          </span>
        </div>

        <div className="p-2.5 rounded-lg bg-[#071A16] border border-[#1E4A3D]">
          <span className="text-[10px] text-[#A3BFB4] block">Overall Eff. / Est. PUE</span>
          <p className="font-mono text-sm font-semibold text-[#6EE7B7] mt-0.5 tabular-nums">
            {power.overallEfficiencyPct.toFixed(1)}% · {power.pueEstimate.toFixed(2)}
          </p>
        </div>
      </div>

      {/* Distribution Breakdown */}
      <div className="p-3 rounded-lg bg-[#071A16] border border-[#1E4A3D] flex flex-col gap-2">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5">
            <Zap className="w-3.5 h-3.5 text-[#E8C477]" aria-hidden="true" />
            <span className="text-xs font-semibold text-white">UPS → PDU → Group Split</span>
          </div>
          <ProvenanceBadge type="CALCULATED" compact />
        </div>
        <div className="flex h-3 rounded-full overflow-hidden bg-[#0E2E26]">
          {power.breakdown.map((b) => (
            <div
              key={b.label}
              title={`${b.label}: ${b.kw.toFixed(2)} kW`}
              style={{ width: `${Math.max(2, b.sharePct)}%`, backgroundColor: b.color }}
            />
          ))}
        </div>
        <div className="flex flex-col gap-1">
          {power.breakdown.map((b) => (
            <div key={b.label} className="flex items-center justify-between text-[11px]">
              <span className="flex items-center gap-1.5 text-[#ECF3EE]">
                <span className="w-2 h-2 rounded-full" style={{ backgroundColor: b.color }} aria-hidden="true" />
                {b.label}
              </span>
              <span className="font-mono text-[#A3BFB4] tabular-nums">{b.kw.toFixed(2)} kW</span>
            </div>
          ))}
        </div>
        <div className="pt-2 border-t border-[#1E4A3D] flex flex-wrap items-center justify-between gap-1.5">
          <span className="font-mono text-[10px] text-[#A3BFB4]">
            EQ-PWR-01 / 02 · Input: {itProv === 'USER-REPORTED' || busProv === 'USER-REPORTED' || vrmProv === 'USER-REPORTED' || upsProv === 'USER-REPORTED' ? 'USER-REPORTED' : 'ILLUSTRATIVE'}
          </span>
          <ConfidenceBadge status="EXPERIMENTALLY UNVALIDATED" compact />
        </div>
      </div>
    </div>
  );
}

export function NetworkLabPanel({ inputs, outputs, onChange }: LabSharedProps) {
  const { network } = outputs;

  const toggleItems: { key: 'fiberFault' | 'g5Fault' | 'satFault'; title: string; subtitle: string; color: string }[] = [
    { key: 'fiberFault', title: 'OFC Optical Fiber Trunk', subtitle: 'Primary 800G ZR+ coherent link', color: '#3B82F6' },
    { key: 'g5Fault', title: '5G mmWave Tower Backhaul', subtitle: 'Secondary 28 GHz eCPRI link', color: '#06B6D4' },
    { key: 'satFault', title: 'LEO Ka-Band Satellite', subtitle: 'Tertiary non-terrestrial backup', color: '#F59E0B' },
  ];

  return (
    <div className="flex flex-col gap-3">
      {/* Active Egress Status */}
      <div className="p-3.5 rounded-lg bg-[#071A16] border border-[#1E4A3D] flex flex-col gap-2">
        <div className="flex items-center justify-between gap-2">
          <span className="text-[11px] font-medium text-[#A3BFB4]">Active Egress Route</span>
          <ProvenanceBadge type="CALCULATED" compact />
        </div>
        <div className="flex items-center gap-2">
          <span
            className="w-2.5 h-2.5 rounded-full shrink-0"
            style={{ backgroundColor: network.activeColor }}
            aria-hidden="true"
          />
          <p className="font-headline text-base font-semibold text-white">
            {network.activeRouteLabel}
          </p>
        </div>
        <p className="text-xs text-[#A3BFB4] leading-relaxed">{network.statusMessage}</p>

        <div className="grid grid-cols-2 gap-2 pt-2 border-t border-[#1E4A3D]">
          <div>
            <span className="text-[10px] text-[#A3BFB4] block">Est. RTT Latency</span>
            <span className="font-mono text-sm font-semibold text-[#E8C477] tabular-nums">
              {network.rttMs !== null ? `${network.rttMs.toFixed(2)} ms` : 'OFFLINE'}
            </span>
          </div>
          <div>
            <div className="flex items-center justify-between gap-1">
              <span className="text-[10px] text-[#A3BFB4]">Est. Availability</span>
              <ProvenanceBadge type="ILLUSTRATIVE" compact />
            </div>
            <span className="font-mono text-sm font-semibold text-white tabular-nums">
              {network.availabilityPct.toFixed(network.availabilityPct >= 99.9 ? 3 : 2)}%
            </span>
          </div>
        </div>
      </div>

      {/* Priority Route Topology Bar */}
      <div className="grid grid-cols-3 gap-1.5">
        {network.routeSteps.map((step) => {
          const cls =
            step.state === 'fault'
              ? 'border-[#EF4444]/70 bg-[#450A0A]/50 text-[#FCA5A5]'
              : step.state === 'active'
                ? 'border-[#E8C477] bg-[#17443A] text-white'
                : 'border-[#1E4A3D] bg-[#071A16] text-[#A3BFB4]';
          return (
            <div key={step.id} className={`rounded-lg border p-2 text-center ${cls}`}>
              <p className="text-[11px] font-semibold">{step.label}</p>
              <p className="font-mono text-[9px] uppercase mt-0.5">{step.state}</p>
            </div>
          );
        })}
      </div>

      {/* Independent Simultaneous Fault Switches */}
      <div className="flex flex-col gap-2">
        <div className="flex items-center gap-1.5 text-xs font-semibold text-white">
          <ShieldAlert className="w-3.5 h-3.5 text-[#E8C477]" aria-hidden="true" />
          <span>Simultaneous Fault Injection</span>
        </div>
        {toggleItems.map((item) => {
          const faulted = inputs[item.key];
          return (
            <div
              key={item.key}
              className="p-2.5 rounded-lg bg-[#071A16] border border-[#1E4A3D] flex items-center justify-between gap-2"
            >
              <div className="flex items-center gap-2 min-w-0">
                <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: faulted ? '#EF4444' : item.color }} aria-hidden="true" />
                <div className="min-w-0">
                  <p className="text-xs font-medium text-white truncate">{item.title}</p>
                  <p className="text-[10px] text-[#A3BFB4] truncate">{item.subtitle}</p>
                </div>
              </div>
              <button
                type="button"
                aria-pressed={faulted}
                onClick={() => onChange((prev) => ({ ...prev, [item.key]: !prev[item.key] }))}
                className={`px-2.5 py-1 rounded-md border text-[11px] font-semibold shrink-0 transition-colors ${
                  faulted
                    ? 'bg-[#EF4444] border-[#EF4444] text-white'
                    : 'border-[#3B6F5F] text-[#ECF3EE] hover:border-[#EF4444] hover:text-[#FCA5A5]'
                }`}
              >
                {faulted ? 'Restore' : 'Fault'}
              </button>
            </div>
          );
        })}
      </div>

      <div className="pt-1 flex flex-wrap items-center justify-between gap-1.5">
        <span className="font-mono text-[10px] text-[#A3BFB4]">EQ-NET-01 · Deterministic priority</span>
        <ConfidenceBadge status="EXPERIMENTALLY UNVALIDATED" compact />
      </div>
      <p className="text-[10px] text-[#86A89B]">
        Fault toggles update both the 3D rack top-of-rack conduit lights and the 2D PCB schematic.
      </p>
    </div>
  );
}

interface ValidationLabProps {
  inputs: SimulatorInputs;
  outputs: SimulatorOutputs;
  onResetDefaults: () => void;
}

export function ValidationLabPanel({ inputs, outputs, onResetDefaults }: ValidationLabProps) {
  const diagnostics = runValidationChecks(inputs, outputs);
  const scenarioId = computeScenarioId(inputs);
  const softwareOk = diagnostics
    .filter((d) => d.id !== 'chk-exp-val' && d.id !== 'chk-hardware')
    .every((d) => d.status !== 'fail');

  return (
    <div className="flex flex-col gap-3">
      {/* Model Versioning & Scenario ID */}
      <div className="p-3 rounded-lg bg-[#071A16] border border-[#1E4A3D] flex flex-col gap-2">
        <div className="flex items-center justify-between gap-2">
          <div>
            <p className="text-[10px] font-mono text-[#A3BFB4] uppercase tracking-wider">Reproducible Record</p>
            <p className="font-mono text-sm font-semibold text-[#E8C477]">{scenarioId}</p>
          </div>
          <div className="text-right font-mono text-[10px] text-[#A3BFB4]">
            <p>App {APP_VERSION}</p>
            <p>Model {MODEL_VERSION}</p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-1.5 pt-1.5 border-t border-[#1E4A3D]">
          <ConfidenceBadge status={softwareOk ? 'SOFTWARE VERIFIED' : 'CHECK FAILED'} compact />
          <ConfidenceBadge status="EXPERIMENTALLY UNVALIDATED" compact />
          <ConfidenceBadge status="HARDWARE UNAVAILABLE" compact />
        </div>
      </div>

      {/* Live Automated Engineering Diagnostics */}
      <div className="p-3 rounded-lg bg-[#071A16] border border-[#1E4A3D] flex flex-col gap-2">
        <h3 className="font-headline text-xs font-semibold text-white">
          Automated Engineering Diagnostics
        </h3>
        <ul className="flex flex-col gap-1.5">
          {diagnostics.map((chk) => {
            const Icon =
              chk.status === 'pass'
                ? CheckCircle2
                : chk.status === 'fail'
                  ? XCircle
                  : AlertTriangle;
            const tone =
              chk.status === 'pass'
                ? 'text-[#6EE7B7]'
                : chk.status === 'fail'
                  ? 'text-[#FCA5A5]'
                  : 'text-[#FCD34D]';
            return (
              <li
                key={chk.id}
                className="p-2 rounded bg-[#0A251E] border border-[#1E4A3D] flex items-start gap-2"
              >
                <Icon className={`w-3.5 h-3.5 mt-0.5 shrink-0 ${tone}`} aria-hidden="true" />
                <div className="min-w-0">
                  <p className="text-[11px] font-medium text-[#ECF3EE]">{chk.label}</p>
                  <p className="text-[10px] text-[#A3BFB4] leading-snug">{chk.detail}</p>
                </div>
              </li>
            );
          })}
        </ul>
      </div>

      {/* Four-Level Data Provenance vs Validation Confidence */}
      <div className="p-3 rounded-lg bg-[#071A16] border border-[#1E4A3D] flex flex-col gap-2">
        <h3 className="font-headline text-xs font-semibold text-white">
          Data Provenance (4 Levels — Origin Only)
        </h3>
        <div className="flex flex-col gap-1.5 text-[10px] text-[#A3BFB4] leading-snug">
          <div className="flex items-start gap-2">
            <ProvenanceBadge type="MEASURED" compact />
            <span>Physical instrument reading (unavailable offline; never falsely assigned).</span>
          </div>
          <div className="flex items-start gap-2">
            <ProvenanceBadge type="USER-REPORTED" compact />
            <span>Operator-edited input in user-reported mode; not independently verified.</span>
          </div>
          <div className="flex items-start gap-2">
            <ProvenanceBadge type="CALCULATED" compact />
            <span>Derived mathematically from simplified equations (paired separately with confidence badges).</span>
          </div>
          <div className="flex items-start gap-2">
            <ProvenanceBadge type="ILLUSTRATIVE" compact />
            <span>Untouched defaults, 42U rack layout, nameplate ratings, and design targets.</span>
          </div>
        </div>
      </div>

      {/* Documented Equations */}
      <div className="p-3 rounded-lg bg-[#071A16] border border-[#1E4A3D] flex flex-col gap-2">
        <h3 className="font-headline text-xs font-semibold text-white">
          Documented Equations &amp; Operating Ranges
        </h3>
        <dl className="flex flex-col gap-2">
          {SIMULATION_EQUATIONS.map((eq) => (
            <div key={eq.id} className="p-2 rounded bg-[#0A251E] border border-[#1E4A3D]">
              <div className="flex items-center justify-between gap-2">
                <dt className="text-[11px] font-medium text-[#ECF3EE]">{eq.name}</dt>
                <span className="font-mono text-[9px] text-[#A3BFB4]">{eq.id}</span>
              </div>
              <dd className="font-mono text-[10px] text-[#E8C477] mt-0.5 break-words">{eq.formula}</dd>
              <dd className="text-[10px] text-[#A3BFB4] mt-0.5">Range: {eq.validRange}</dd>
              <dd className="text-[10px] text-[#86A89B] mt-0.5">{eq.assumptions}</dd>
            </div>
          ))}
        </dl>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => exportScenarioJson(inputs, outputs)}
          className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-[#E8C477] text-[#221704] text-xs font-semibold hover:bg-[#F3D899] transition-colors"
        >
          <Download className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Export Record JSON</span>
        </button>
        <button
          type="button"
          onClick={onResetDefaults}
          className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg border border-[#3B6F5F] text-xs font-medium text-[#ECF3EE] hover:border-[#E8C477] transition-colors"
        >
          <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Reset Defaults</span>
        </button>
      </div>
    </div>
  );
}
