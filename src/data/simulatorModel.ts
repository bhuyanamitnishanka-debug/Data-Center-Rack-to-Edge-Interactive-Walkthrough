import type { ModuleId } from './circuitData';

export const APP_VERSION = '2.2.0-cockpit';
export const MODEL_VERSION = 'analytical-v2.2a';

/**
 * Four-level data provenance (origin of a value — kept strictly separate from validation confidence):
 *  - MEASURED: physical instrument/sensor reading (not connected in offline browser mode).
 *  - USER-REPORTED: operator-entered value; not independently verified by an instrument.
 *  - CALCULATED: output derived from documented simplified equations.
 *  - ILLUSTRATIVE: untouched example default, rack layout, rating, or design assumption.
 */
export type Provenance = 'MEASURED' | 'USER-REPORTED' | 'CALCULATED' | 'ILLUSTRATIVE';

export type ValidationConfidence =
  | 'SOFTWARE VERIFIED'
  | 'CHECK FAILED'
  | 'EXPERIMENTALLY UNVALIDATED'
  | 'HARDWARE UNAVAILABLE';

export type CoolingMode = 'air' | 'hybrid' | 'liquid';

export type RackUnitId =
  | 'ups'
  | 'battery'
  | 'pdu'
  | 'cdu'
  | 'storage'
  | 'cpu-nodes'
  | 'gpu-nodes'
  | 'bmc-mgmt'
  | 'tor-optical'
  | 'edge-handoff';

export interface OperatorInput<T> {
  value: T;
  edited: boolean;
}

export function getInputProvenance<T>(
  input: OperatorInput<T>,
  userReportedMode: boolean,
): Provenance {
  if (userReportedMode && input.edited) {
    return 'USER-REPORTED';
  }
  return 'ILLUSTRATIVE';
}

export function updateOperatorInput<T>(value: T): OperatorInput<T> {
  return { value, edited: true };
}

export interface RackEquipmentGroup {
  id: RackUnitId;
  name: string;
  shortName: string;
  category: 'power' | 'cooling' | 'storage' | 'compute' | 'network' | 'management';
  uStart: number; // 1 = bottom, 42 = top
  uEnd: number;
  moduleId: ModuleId;
  ratedWatts: number; // ILLUSTRATIVE nameplate / design rating
  chassisColor: string;
  accentColor: string;
  bezelStyle: 'ups' | 'battery' | 'pdu' | 'cdu' | 'storage' | 'cpu' | 'gpu' | 'bmc' | 'switch' | 'edge';
  depthRatio: number; // 0.5–0.92 of rack interior depth
  description: string;
  internalParts: string[];
  airflowRole: string;
}

export const RACK_EQUIPMENT: RackEquipmentGroup[] = [
  {
    id: 'ups',
    name: 'Dual-Conversion UPS',
    shortName: 'UPS',
    category: 'power',
    uStart: 1,
    uEnd: 4,
    moduleId: 'vrm',
    ratedWatts: 1200,
    chassisColor: '#1B2522',
    accentColor: '#EF4444',
    bezelStyle: 'ups',
    depthRatio: 0.88,
    description: 'Online uninterruptible power supply buffering grid sags and feeding the rack 48V DC power shelf.',
    internalParts: ['PFC Rectifier Bridge', 'DC-Link Capacitors', 'Static Bypass Switch', 'LCD Status Module'],
    airflowRole: 'Front intake over rectifier heatsinks, rear exhaust.',
  },
  {
    id: 'battery',
    name: 'LFP Battery Bank',
    shortName: 'Battery',
    category: 'power',
    uStart: 5,
    uEnd: 8,
    moduleId: 'vrm',
    ratedWatts: 350,
    chassisColor: '#18211E',
    accentColor: '#F59E0B',
    bezelStyle: 'battery',
    depthRatio: 0.88,
    description: 'Lithium iron phosphate rack shelf providing short ride-through backup power during generator cutover.',
    internalParts: ['16S LFP Cell Modules', 'Cell Balancing BMS', 'DC Contactor Assembly', 'Thermal Fuse Strip'],
    airflowRole: 'Low-velocity cooling across cell trays.',
  },
  {
    id: 'pdu',
    name: '48V Bus & Smart PDU Shelf',
    shortName: 'PDU',
    category: 'power',
    uStart: 9,
    uEnd: 10,
    moduleId: 'vrm',
    ratedWatts: 450,
    chassisColor: '#1D2926',
    accentColor: '#EF4444',
    bezelStyle: 'pdu',
    depthRatio: 0.72,
    description: 'Distributes stepped-down 48V DC power through busbars and metered vertical 0U strips to every server sled.',
    internalParts: ['Hot-Swap 48V Rectifiers', 'Copper Busbar Drop', 'Shunt Current Sensors', 'Breaker Interlocks'],
    airflowRole: 'Dedicated rectifier duct front-to-back.',
  },
  {
    id: 'cdu',
    name: 'CDU Liquid Cooling Unit',
    shortName: 'CDU Cooling',
    category: 'cooling',
    uStart: 11,
    uEnd: 14,
    moduleId: 'cooling',
    ratedWatts: 1100,
    chassisColor: '#162826',
    accentColor: '#14B8A6',
    bezelStyle: 'cdu',
    depthRatio: 0.86,
    description: 'Coolant Distribution Unit circulating chilled dielectric fluid or treated water through rack manifolds to CPU/GPU cold-plates.',
    internalParts: ['Dual Variable-Speed Pumps', 'Plate Heat Exchanger', 'Pressure & Flow Manifold', 'Inline Leak Detection Rope'],
    airflowRole: 'Offloads high-density heat from air path to liquid loop.',
  },
  {
    id: 'storage',
    name: 'NVMe Storage Array',
    shortName: 'Storage',
    category: 'storage',
    uStart: 15,
    uEnd: 20,
    moduleId: 'cpu',
    ratedWatts: 2200,
    chassisColor: '#1A2421',
    accentColor: '#A3E635',
    bezelStyle: 'storage',
    depthRatio: 0.84,
    description: 'High-density all-flash NVMe enclosure buffering telemetry, dataset shards, and edge-caching tiers.',
    internalParts: ['24× E3.S NVMe Bays', 'Dual PCIe Gen5 Expanders', 'Midplane PCB', 'Counter-Rotating Fan Wall'],
    airflowRole: 'High static-pressure pull through front drive sleds.',
  },
  {
    id: 'cpu-nodes',
    name: 'Host CPU Server Cluster',
    shortName: 'CPU Servers',
    category: 'compute',
    uStart: 21,
    uEnd: 28,
    moduleId: 'cpu',
    ratedWatts: 4800,
    chassisColor: '#192623',
    accentColor: '#A855F7',
    bezelStyle: 'cpu',
    depthRatio: 0.86,
    description: 'Dual-socket compute nodes orchestrating routing planes, network functions, virtualization, and storage I/O.',
    internalParts: ['Dual Host CPUs & Cold-Plates', '16× DDR5 DIMM Slots', '48V→1.2V GaN VRM Stage', '6× High-RPM PWM Fans'],
    airflowRole: 'Primary front-to-back server airflow corridor.',
  },
  {
    id: 'gpu-nodes',
    name: 'AI Accelerator GPU Nodes',
    shortName: 'GPU Servers',
    category: 'compute',
    uStart: 29,
    uEnd: 36,
    moduleId: 'cpu',
    ratedWatts: 10500,
    chassisColor: '#1B2428',
    accentColor: '#A855F7',
    bezelStyle: 'gpu',
    depthRatio: 0.9,
    description: 'High-density compute sleds linked over NVLink/PCIe Gen5 carrying peak electrical and thermal load inside the 42U rack.',
    internalParts: ['8× Accelerator Modules', 'Direct-to-Chip Cold-Plates', 'NVLink Switch Mezzanine', 'Multi-Phase GaN VRMs'],
    airflowRole: 'Highest rack heat flux; liquid loop removes largest share in Hybrid/Liquid modes.',
  },
  {
    id: 'bmc-mgmt',
    name: 'BMC & Out-of-Band Mgmt',
    shortName: 'BMC Mgmt',
    category: 'management',
    uStart: 37,
    uEnd: 38,
    moduleId: 'bmc',
    ratedWatts: 260,
    chassisColor: '#1F2622',
    accentColor: '#F97316',
    bezelStyle: 'bmc',
    depthRatio: 0.62,
    description: 'Dedicated baseboard management switch aggregating I2C/SMBus thermal sensors, fan PWM loops, and Redfish health signals.',
    internalParts: ['BMC SoC Controller', '1GbE Management PHY', 'Redundant I2C Muxes', 'TPM 2.0 Root-of-Trust'],
    airflowRole: 'Low heat load; monitors inlet & exhaust sensors across rack.',
  },
  {
    id: 'tor-optical',
    name: 'ToR Switch & Optical Patch',
    shortName: 'ToR Optical',
    category: 'network',
    uStart: 39,
    uEnd: 41,
    moduleId: 'optical',
    ratedWatts: 1640,
    chassisColor: '#17252B',
    accentColor: '#3B82F6',
    bezelStyle: 'switch',
    depthRatio: 0.78,
    description: 'Top-of-Rack packet switch converting copper LAN/DAC frames into coherent 800G ZR+ optical pulses exiting the rack trunk.',
    internalParts: ['800G Coherent Optical DSPs', 'QSFP-DD Transceiver Cages', 'Switch Fabric ASIC', 'LC Single-Mode Patch Cassette'],
    airflowRole: 'Side-to-back transceiver cooling path; DSP case temperature monitored closely.',
  },
  {
    id: 'edge-handoff',
    name: '5G & LEO Edge Handoff',
    shortName: '5G / Sat Edge',
    category: 'network',
    uStart: 42,
    uEnd: 42,
    moduleId: 'tower',
    ratedWatts: 620,
    chassisColor: '#1B2829',
    accentColor: '#06B6D4',
    bezelStyle: 'edge',
    depthRatio: 0.68,
    description: 'Compact rooftop handoff gateway feeding 28 GHz eCPRI fiber to the 5G tower and Ka-Band carrier IF to the LEO satellite modem.',
    internalParts: ['eCPRI Fronthaul Card', 'Ka-Band Modem IF Output', 'GPS / PTP Grandmaster Clock', 'Failover VRF Controller'],
    airflowRole: 'Front bezel ventilation feeding top conduit egress.',
  },
];

export const RACK_TOTAL_RATED_WATTS = RACK_EQUIPMENT.reduce((sum, eq) => sum + eq.ratedWatts, 0);

export interface SimulatorInputs {
  measuredMode: boolean;
  // Thermal inputs
  inletTempC: OperatorInput<number>;
  fanRpm: OperatorInput<number>;
  coolingMode: CoolingMode;
  // Power inputs
  itLoadKw: OperatorInput<number>;
  busVoltageV: OperatorInput<number>;
  vrmEfficiencyPct: OperatorInput<number>;
  upsEfficiencyPct: OperatorInput<number>;
  // Network fault switches (independent & simultaneous)
  fiberFault: boolean;
  g5Fault: boolean;
  satFault: boolean;
}

export const INITIAL_SIMULATOR_INPUTS: SimulatorInputs = {
  measuredMode: false,
  inletTempC: { value: 22.0, edited: false },
  fanRpm: { value: 6200, edited: false },
  coolingMode: 'hybrid',
  itLoadKw: { value: 18.5, edited: false },
  busVoltageV: { value: 48.0, edited: false },
  vrmEfficiencyPct: { value: 94.0, edited: false },
  upsEfficiencyPct: { value: 96.5, edited: false },
  fiberFault: false,
  g5Fault: false,
  satFault: false,
};

export interface ThermalOutputs {
  airflowCFM: number;
  airHeatShare: number; // fraction removed by air vs liquid
  liquidHeatShare: number;
  airHeatKw: number;
  liquidHeatKw: number;
  deltaTC: number;
  outletTempC: number;
  cpuGpuTempC: number;
  opticalTempC: number;
  powerZoneTempC: number;
  thermalStatus: 'nominal' | 'elevated' | 'critical';
}

export interface PowerOutputs {
  itLoadKw: number;
  afterVrmLossKw: number;
  vrmLossKw: number;
  upsLossKw: number;
  totalLossKw: number;
  inputPowerKw: number;
  overallEfficiencyPct: number;
  busCurrentA: number;
  pueEstimate: number;
  breakdown: { label: string; kw: number; color: string; sharePct: number }[];
}

export interface NetworkOutputs {
  activeRoute: 'ofc' | '5g' | 'sat' | 'offline';
  activeRouteLabel: string;
  activeColor: string;
  rttMs: number | null;
  availabilityPct: number;
  statusMessage: string;
  routeSteps: { id: 'ofc' | '5g' | 'sat'; label: string; state: 'active' | 'standby' | 'fault' }[];
}

export interface SimulatorOutputs {
  thermal: ThermalOutputs;
  power: PowerOutputs;
  network: NetworkOutputs;
}

const AIR_SHARE_BY_MODE: Record<CoolingMode, number> = {
  air: 1.0,
  hybrid: 0.48,
  liquid: 0.22,
};

const COOLING_OVERHEAD_KW: Record<CoolingMode, number> = {
  air: 3.1,
  hybrid: 1.6,
  liquid: 1.1,
};

/**
 * Simplified steady-state engineering approximations (NOT CFD or live hardware telemetry).
 * Power:
 *   P_after_vrm = P_it / (eta_vrm)
 *   P_input     = P_after_vrm / (eta_ups)
 *   I_bus       = (P_after_vrm * 1000) / V_bus
 * Thermal (air side sensible heat equation):
 *   Q_air_W     = (P_it + P_loss) * 1000 * f_air
 *   CFM         = (fanRPM / 10000) * 2800 (illustrative 42U fan-wall capacity)
 *   DeltaT_C    = Q_air_W / (1.08 * CFM) * (5/9)
 *               [where 1.08 * CFM * DeltaT_F ≈ BTU/hr, or ~1.76 W/(CFM·°C) -> 0.568 factor]
 *   Let's use standard metric-CFM constant: Q(W) ≈ 0.568 * CFM * DeltaT(°C) -> wait:
 *   1 CFM = 0.0004719 m³/s; rho_air ≈ 1.19 kg/m³; cp_air ≈ 1005 J/(kg·K)
 *   rho * cp * 0.0004719 = 0.564 W / (CFM · °C)!
 *   Yes! DeltaT(°C) = Q_air(W) / (0.564 * CFM)
 */
export function computePowerOutputs(inputs: SimulatorInputs): PowerOutputs {
  const itKw = Math.max(0.5, inputs.itLoadKw.value);
  const vrmEff = Math.min(0.995, Math.max(0.65, inputs.vrmEfficiencyPct.value / 100));
  const upsEff = Math.min(0.995, Math.max(0.7, inputs.upsEfficiencyPct.value / 100));
  const busV = Math.max(12, inputs.busVoltageV.value);

  const afterVrmLossKw = itKw / vrmEff;
  const vrmLossKw = afterVrmLossKw - itKw;
  const inputPowerKw = afterVrmLossKw / upsEff;
  const upsLossKw = inputPowerKw - afterVrmLossKw;
  const totalLossKw = vrmLossKw + upsLossKw;
  const busCurrentA = (afterVrmLossKw * 1000) / busV;
  const overallEfficiencyPct = (itKw / inputPowerKw) * 100;

  const coolingOverhead = COOLING_OVERHEAD_KW[inputs.coolingMode];
  const pueEstimate = (inputPowerKw + coolingOverhead) / itKw;

  // Group share proportions based on illustrative rated nameplate ratios
  const computeWatts = RACK_EQUIPMENT.filter((e) => e.category === 'compute').reduce((s, e) => s + e.ratedWatts, 0);
  const storageWatts = RACK_EQUIPMENT.filter((e) => e.category === 'storage').reduce((s, e) => s + e.ratedWatts, 0);
  const networkWatts = RACK_EQUIPMENT.filter((e) => e.category === 'network' || e.category === 'management').reduce((s, e) => s + e.ratedWatts, 0);
  const infraWatts = RACK_EQUIPMENT.filter((e) => e.category === 'cooling').reduce((s, e) => s + e.ratedWatts, 0);
  const sumIt = computeWatts + storageWatts + networkWatts + infraWatts;

  const breakdown = [
    {
      label: 'CPU & GPU Compute',
      kw: itKw * (computeWatts / sumIt),
      color: '#A855F7',
      sharePct: (computeWatts / sumIt) * 100,
    },
    {
      label: 'NVMe Storage',
      kw: itKw * (storageWatts / sumIt),
      color: '#A3E635',
      sharePct: (storageWatts / sumIt) * 100,
    },
    {
      label: 'Optical / Edge / BMC',
      kw: itKw * (networkWatts / sumIt),
      color: '#3B82F6',
      sharePct: (networkWatts / sumIt) * 100,
    },
    {
      label: 'Cooling & CDU Pumps',
      kw: itKw * (infraWatts / sumIt),
      color: '#14B8A6',
      sharePct: (infraWatts / sumIt) * 100,
    },
    {
      label: 'VRM + UPS Losses',
      kw: totalLossKw,
      color: '#EF4444',
      sharePct: (totalLossKw / inputPowerKw) * 100,
    },
  ];

  return {
    itLoadKw: itKw,
    afterVrmLossKw,
    vrmLossKw,
    upsLossKw,
    totalLossKw,
    inputPowerKw,
    overallEfficiencyPct,
    busCurrentA,
    pueEstimate,
    breakdown,
  };
}

export function computeThermalOutputs(
  inputs: SimulatorInputs,
  power: PowerOutputs,
): ThermalOutputs {
  const airHeatShare = AIR_SHARE_BY_MODE[inputs.coolingMode];
  const liquidHeatShare = 1 - airHeatShare;

  const totalHeatKw = power.inputPowerKw;
  const airHeatKw = totalHeatKw * airHeatShare;
  const liquidHeatKw = totalHeatKw * liquidHeatShare;

  // Illustrative 42U rack total airflow scaling with fan RPM (max ~3,200 CFM at 10,000 RPM)
  const airflowCFM = Math.max(180, (inputs.fanRpm.value / 10000) * 3200);
  const deltaTC = (airHeatKw * 1000) / (0.564 * airflowCFM);
  const outletTempC = inputs.inletTempC.value + deltaTC;

  // Simplified multi-zone component rise offsets (illustrative thermal resistances)
  const cpuLoadFactor = power.itLoadKw / 18.5;
  const coolingGain = inputs.coolingMode === 'liquid' ? 0.58 : inputs.coolingMode === 'hybrid' ? 0.78 : 1.18;
  const cpuGpuTempC = inputs.inletTempC.value + deltaTC * 0.55 + 31 * cpuLoadFactor * coolingGain;
  const opticalTempC = inputs.inletTempC.value + deltaTC * 0.8 + 19 * Math.min(1.6, 0.7 + cpuLoadFactor * 0.3);
  const powerZoneTempC = inputs.inletTempC.value + deltaTC * 0.42 + (power.totalLossKw * 9.5);

  const maxZone = Math.max(cpuGpuTempC, opticalTempC, powerZoneTempC, outletTempC);
  const thermalStatus: ThermalOutputs['thermalStatus'] =
    maxZone >= 85 || outletTempC >= 48
      ? 'critical'
      : maxZone >= 74 || outletTempC >= 40
        ? 'elevated'
        : 'nominal';

  return {
    airflowCFM,
    airHeatShare,
    liquidHeatShare,
    airHeatKw,
    liquidHeatKw,
    deltaTC,
    outletTempC,
    cpuGpuTempC,
    opticalTempC,
    powerZoneTempC,
    thermalStatus,
  };
}

export function computeNetworkOutputs(inputs: SimulatorInputs): NetworkOutputs {
  const { fiberFault, g5Fault, satFault } = inputs;

  let activeRoute: NetworkOutputs['activeRoute'] = 'offline';
  let activeRouteLabel = 'No Active Uplink';
  let activeColor = '#EF4444';
  let rttMs: number | null = null;
  let availabilityPct = 0;
  let statusMessage = 'All three egress paths are faulted. Rack traffic is buffered locally.';

  if (!fiberFault) {
    activeRoute = 'ofc';
    activeRouteLabel = 'Primary 800G OFC Fiber';
    activeColor = '#3B82F6';
    rttMs = 1.84;
    availabilityPct = g5Fault && satFault ? 99.9 : g5Fault || satFault ? 99.98 : 99.999;
    statusMessage =
      g5Fault || satFault
        ? 'Primary optical trunk healthy; backup redundancy degraded.'
        : 'Primary optical trunk active with 5G and LEO failover standing by.';
  } else if (!g5Fault) {
    activeRoute = '5g';
    activeRouteLabel = '5G mmWave Backhaul';
    activeColor = '#06B6D4';
    rttMs = 4.6;
    availabilityPct = satFault ? 99.2 : 99.85;
    statusMessage = 'OFC trunk cut. Traffic automatically shifted to 28 GHz 5G tower backhaul.';
  } else if (!satFault) {
    activeRoute = 'sat';
    activeRouteLabel = 'LEO Ka-Band Satellite';
    activeColor = '#F59E0B';
    rttMs = 25.4;
    availabilityPct = 98.4;
    statusMessage = 'Terrestrial fiber and 5G paths down. Traffic running on Ka-Band LEO satellite backup.';
  }

  const routeSteps: NetworkOutputs['routeSteps'] = [
    {
      id: 'ofc',
      label: 'OFC Fiber',
      state: fiberFault ? 'fault' : activeRoute === 'ofc' ? 'active' : 'standby',
    },
    {
      id: '5g',
      label: '5G Tower',
      state: g5Fault ? 'fault' : activeRoute === '5g' ? 'active' : 'standby',
    },
    {
      id: 'sat',
      label: 'LEO Sat',
      state: satFault ? 'fault' : activeRoute === 'sat' ? 'active' : 'standby',
    },
  ];

  return {
    activeRoute,
    activeRouteLabel,
    activeColor,
    rttMs,
    availabilityPct,
    statusMessage,
    routeSteps,
  };
}

export function computeSimulatorOutputs(inputs: SimulatorInputs): SimulatorOutputs {
  const power = computePowerOutputs(inputs);
  const thermal = computeThermalOutputs(inputs, power);
  const network = computeNetworkOutputs(inputs);
  return { thermal, power, network };
}

export interface EquationSpec {
  id: string;
  name: string;
  formula: string;
  validRange: string;
  assumptions: string;
  note: string;
}

export const SIMULATION_EQUATIONS: EquationSpec[] = [
  {
    id: 'EQ-PWR-01',
    name: '48V DC Bus Current',
    formula: 'I_bus = (P_IT / η_VRM) × 1000 / V_bus',
    validRange: 'P_IT 2–36 kW · V_bus 42–54 V · η_VRM 82–98%',
    assumptions: 'Steady-state resistive load; ignores transient inrush and cable IR drop.',
    note: 'Derived output is CALCULATED; agreement with real busbar current is unvalidated.',
  },
  {
    id: 'EQ-PWR-02',
    name: 'Power Conversion Losses',
    formula: 'P_loss = P_IT × (1/η_VRM − 1) + (P_IT/η_VRM) × (1/η_UPS − 1)',
    validRange: 'η_VRM 82–98% · η_UPS 85–99%',
    assumptions: 'Constant efficiency across load curve (two-stage cascade).',
    note: 'Real UPS/VRM efficiency dips sharply below ~20% load.',
  },
  {
    id: 'EQ-THM-01',
    name: 'Airflow Temperature Rise',
    formula: 'ΔT (°C) = Q_air (W) / (0.564 × CFM)',
    validRange: 'Inlet 15–34 °C · Fan 2,000–10,000 RPM',
    assumptions: 'Sea-level dry air (ρ = 1.19 kg/m³, cp = 1005 J/kg·K); uniform rack flow.',
    note: 'Simplified lumped heat balance — NOT a 3D CFD mesh.',
  },
  {
    id: 'EQ-THM-02',
    name: 'Liquid vs. Air Split',
    formula: 'Q_air = P_in × f_air  (air: 1.00, hybrid: 0.48, liquid: 0.22)',
    validRange: 'Air, Hybrid, or Direct-to-Chip Liquid mode',
    assumptions: 'Fixed illustrative capture ratio per cooling architecture.',
    note: 'Actual cold-plate capture depends on CDU flow rate, manifold ΔP, and sled layout.',
  },
  {
    id: 'EQ-NET-01',
    name: 'Failover Priority',
    formula: 'OFC Optical → 5G mmWave → LEO Ka-Band → Offline',
    validRange: '8 independent fault combinations (2³ states)',
    assumptions: 'Deterministic BGP/VRF priority with no flapping or congestion backoff.',
    note: 'Availability percentages are illustrative design targets, not SLA measurements.',
  },
];

export type DiagnosticSeverity = 'pass' | 'warn' | 'fail';

export interface DiagnosticCheck {
  id: string;
  label: string;
  status: DiagnosticSeverity;
  detail: string;
}

export const INPUT_RANGES = {
  inletTempC: [15, 34] as const,
  fanRpm: [2000, 10000] as const,
  itLoadKw: [2, 36] as const,
  busVoltageV: [42, 54] as const,
  vrmEfficiencyPct: [82, 98] as const,
  upsEfficiencyPct: [85, 99] as const,
};

/**
 * Deterministic short identifier generated from model version and current input state.
 */
export function computeScenarioId(inputs: SimulatorInputs): string {
  const sig = JSON.stringify({
    m: MODEL_VERSION,
    c: inputs.coolingMode,
    t: inputs.inletTempC.value,
    f: inputs.fanRpm.value,
    p: inputs.itLoadKw.value,
    v: inputs.busVoltageV.value,
    ev: inputs.vrmEfficiencyPct.value,
    eu: inputs.upsEfficiencyPct.value,
    nf: [inputs.fiberFault, inputs.g5Fault, inputs.satFault],
  });
  let hash = 2166136261;
  for (let i = 0; i < sig.length; i++) {
    hash ^= sig.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return `SCN-${(hash >>> 0).toString(16).toUpperCase().padStart(8, '0')}`;
}

/**
 * Real runtime automated diagnostics computed directly from current inputs, rack map, and outputs.
 * Never returns predetermined pass flags.
 */
export function runValidationChecks(
  inputs: SimulatorInputs,
  outputs: SimulatorOutputs,
): DiagnosticCheck[] {
  // 1. 42U Rack Allocation check (every U 1..42 occupied exactly once)
  const occupancy = new Array<number>(42).fill(0);
  let overlaps = 0;
  for (const eq of RACK_EQUIPMENT) {
    for (let u = eq.uStart; u <= eq.uEnd; u++) {
      if (u >= 1 && u <= 42) {
        occupancy[u - 1] += 1;
        if (occupancy[u - 1] > 1) overlaps += 1;
      }
    }
  }
  const gaps = occupancy.filter((c) => c === 0).length;
  const allocated = occupancy.filter((c) => c === 1).length;
  const rackOk = allocated === 42 && overlaps === 0 && gaps === 0;

  // 2. Input operating range constraints
  const rangeEntries: [string, number, readonly [number, number]][] = [
    ['Inlet Temp', inputs.inletTempC.value, INPUT_RANGES.inletTempC],
    ['Fan RPM', inputs.fanRpm.value, INPUT_RANGES.fanRpm],
    ['IT Load', inputs.itLoadKw.value, INPUT_RANGES.itLoadKw],
    ['Bus Voltage', inputs.busVoltageV.value, INPUT_RANGES.busVoltageV],
    ['VRM Eff.', inputs.vrmEfficiencyPct.value, INPUT_RANGES.vrmEfficiencyPct],
    ['UPS Eff.', inputs.upsEfficiencyPct.value, INPUT_RANGES.upsEfficiencyPct],
  ];
  const outOfRange = rangeEntries.filter(
    ([, val, [min, max]]) => !Number.isFinite(val) || val < min || val > max,
  );

  // 3. Energy balance check (power chain & thermal air/liquid split)
  const pErr = Math.abs(
    outputs.power.inputPowerKw -
      (outputs.power.itLoadKw + outputs.power.vrmLossKw + outputs.power.upsLossKw),
  );
  const qErr = Math.abs(
    outputs.thermal.airHeatKw + outputs.thermal.liquidHeatKw - outputs.power.inputPowerKw,
  );
  const balanceOk =
    Number.isFinite(pErr) && Number.isFinite(qErr) && pErr < 1e-6 && qErr < 1e-6;

  // 4. Thermal monotonic & numerical consistency
  const temps = [
    outputs.thermal.outletTempC,
    outputs.thermal.cpuGpuTempC,
    outputs.thermal.opticalTempC,
    outputs.thermal.powerZoneTempC,
  ];
  const thermalFinite = temps.every((t) => Number.isFinite(t)) && outputs.thermal.outletTempC > inputs.inletTempC.value;
  const thermalStatus: DiagnosticSeverity = !thermalFinite
    ? 'fail'
    : outputs.thermal.thermalStatus === 'critical'
      ? 'warn'
      : 'pass';

  return [
    {
      id: 'chk-rack-42u',
      label: '42U Rack Allocation',
      status: rackOk ? 'pass' : 'fail',
      detail: rackOk
        ? `${allocated}/42U mapped, 0 overlaps, 0 gaps.`
        : `${allocated}/42U unique, ${overlaps} overlaps, ${gaps} gaps.`,
    },
    {
      id: 'chk-inputs',
      label: 'Input Constraints',
      status: outOfRange.length === 0 ? 'pass' : 'fail',
      detail:
        outOfRange.length === 0
          ? 'All 6 numerical inputs finite and within valid model ranges.'
          : `Out of range: ${outOfRange.map(([n]) => n).join(', ')}.`,
    },
    {
      id: 'chk-energy',
      label: 'Energy Balance Residual',
      status: balanceOk ? 'pass' : 'fail',
      detail: balanceOk
        ? `|ΔP| = ${pErr.toExponential(1)} kW · |ΔQ| = ${qErr.toExponential(1)} kW (< 1e-6).`
        : `Residual exceeded tolerance (ΔP=${pErr.toFixed(4)} kW, ΔQ=${qErr.toFixed(4)} kW).`,
    },
    {
      id: 'chk-thermal',
      label: 'Thermal Envelope Check',
      status: thermalStatus,
      detail: !thermalFinite
        ? 'Calculated temperatures failed finiteness or ΔT > 0 check.'
        : outputs.thermal.thermalStatus === 'critical'
          ? `Exhaust ${outputs.thermal.outletTempC.toFixed(1)} °C / CPU-GPU ${outputs.thermal.cpuGpuTempC.toFixed(1)} °C above illustrative safe threshold.`
          : `Outlet > inlet (+${outputs.thermal.deltaTC.toFixed(1)} °C) and all zone estimates finite.`,
    },
    {
      id: 'chk-exp-val',
      label: 'Experimental Model Validation',
      status: 'warn',
      detail: 'Not performed — analytical equations have not been calibrated against physical rack tests.',
    },
    {
      id: 'chk-hardware',
      label: 'Hardware Telemetry Feed',
      status: 'warn',
      detail: 'Unavailable — running 100% client-side with zero live BMC/PDU/sensor connections.',
    },
  ];
}

export function exportScenarioJson(inputs: SimulatorInputs, outputs: SimulatorOutputs): void {
  const diagnostics = runValidationChecks(inputs, outputs);
  const softwareVerified = diagnostics
    .filter((c) => c.id !== 'chk-exp-val' && c.id !== 'chk-hardware')
    .every((c) => c.status !== 'fail');
  const scenarioId = computeScenarioId(inputs);

  const payload = {
    schema: 'rack-to-edge-digital-twin-v2.2a',
    scenarioId,
    appVersion: APP_VERSION,
    modelVersion: MODEL_VERSION,
    exportedAt: new Date().toISOString(),
    disclaimer:
      'Client-side simplified simulation record. NOT live hardware telemetry or CFD. Data provenance (MEASURED / USER-REPORTED / CALCULATED / ILLUSTRATIVE) is tracked separately from validation confidence.',
    validationConfidence: {
      softwareVerification: softwareVerified ? 'SOFTWARE VERIFIED' : 'CHECK FAILED',
      experimentalValidation: 'EXPERIMENTALLY UNVALIDATED',
      hardwareTelemetry: 'HARDWARE UNAVAILABLE',
    },
    userReportedModeEnabled: inputs.measuredMode,
    inputs: {
      inletTempC: {
        value: inputs.inletTempC.value,
        unit: '°C',
        provenance: getInputProvenance(inputs.inletTempC, inputs.measuredMode),
      },
      fanRpm: {
        value: inputs.fanRpm.value,
        unit: 'RPM',
        provenance: getInputProvenance(inputs.fanRpm, inputs.measuredMode),
      },
      coolingMode: { value: inputs.coolingMode, provenance: 'ILLUSTRATIVE' as Provenance },
      itLoadKw: {
        value: inputs.itLoadKw.value,
        unit: 'kW',
        provenance: getInputProvenance(inputs.itLoadKw, inputs.measuredMode),
      },
      busVoltageV: {
        value: inputs.busVoltageV.value,
        unit: 'V DC',
        provenance: getInputProvenance(inputs.busVoltageV, inputs.measuredMode),
      },
      vrmEfficiencyPct: {
        value: inputs.vrmEfficiencyPct.value,
        unit: '%',
        provenance: getInputProvenance(inputs.vrmEfficiencyPct, inputs.measuredMode),
      },
      upsEfficiencyPct: {
        value: inputs.upsEfficiencyPct.value,
        unit: '%',
        provenance: getInputProvenance(inputs.upsEfficiencyPct, inputs.measuredMode),
      },
      faults: {
        fiberFault: inputs.fiberFault,
        g5Fault: inputs.g5Fault,
        satFault: inputs.satFault,
      },
    },
    outputs: {
      thermal: {
        ...outputs.thermal,
        provenance: 'CALCULATED' as Provenance,
        equationRefs: ['EQ-THM-01', 'EQ-THM-02'],
        experimentalValidation: 'EXPERIMENTALLY UNVALIDATED',
      },
      power: {
        ...outputs.power,
        provenance: 'CALCULATED' as Provenance,
        equationRefs: ['EQ-PWR-01', 'EQ-PWR-02'],
        experimentalValidation: 'EXPERIMENTALLY UNVALIDATED',
      },
      network: {
        ...outputs.network,
        provenance: 'CALCULATED' as Provenance,
        equationRefs: ['EQ-NET-01'],
        experimentalValidation: 'EXPERIMENTALLY UNVALIDATED',
      },
    },
    diagnostics,
    rackInventory: RACK_EQUIPMENT.map((u) => ({
      id: u.id,
      name: u.name,
      uRange: `U${u.uStart}-U${u.uEnd}`,
      ratedWatts: u.ratedWatts,
      provenance: 'ILLUSTRATIVE' as Provenance,
    })),
    equations: SIMULATION_EQUATIONS,
  };

  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${scenarioId}-${MODEL_VERSION}.json`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
