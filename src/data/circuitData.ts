export type Language = 'en' | 'hi' | 'or';

export type ModuleId = 'vrm' | 'cpu' | 'bmc' | 'optical' | 'tower' | 'sat' | 'cooling';

export type TraceDomain = 'vrm' | 'bmc' | 'cpu' | 'copper' | 'ofc' | '5g' | 'sat' | 'cooling';

export type FaultId = 'nominal' | 'vrm-droop' | 'ofc-cut' | '5g-jam';

export type VideoTabId = 'rack' | 'drone';

export interface EssayTranslation {
  tag: string;
  badge: string;
  title: string;
  summary: string;
  points: [string, string][];
  architectureNotes: string[];
}

export interface PinoutPort {
  side: 'left' | 'right';
  label: string;
  domain: TraceDomain;
  dashed?: boolean;
}

export interface RegisterRow {
  domain: TraceDomain;
  domainLabel: string;
  pinBus: string;
  nominalSpec: string;
  liveReading: string;
  faultReading?: string;
}

export interface ModuleInfo {
  id: ModuleId;
  designator: string;
  shortName: string;
  fullName: string;
  subtitle: string;
  partNumber: string;
  processNode: string;
  formFactor: string;
  hostInterface: string;
  firmwareRev: string;
  bayLocation: string;
  primaryColor: string;
  primaryDomain: TraceDomain;
  connectedTraces: TraceDomain[];
  medium: string;
  bandwidth: string;
  latency: string;
  tdpWatts: number;
  tjMaxC: number;
  nominalTempC: number;
  nominalWatts: number;
  inspectorMetrics: {
    tempLabel: string;
    powerLabel: string;
    qualityLabel: string;
    qualityValue: string;
    qualitySub: string;
    lanesLabel: string;
    lanesValue: string;
    lanesSub: string;
  };
  pinoutSubtitle: string;
  pinoutPorts: PinoutPort[];
  registers: RegisterRow[];
  initialLogs: string[];
  essay: Record<Language, EssayTranslation>;
  videoLink: {
    tab: VideoTabId;
    timestamp: number;
  };
}

export interface TraceDomainMeta {
  id: TraceDomain;
  label: string;
  shortLabel: string;
  color: string;
  description: string;
}

export const TRACE_DOMAINS: TraceDomainMeta[] = [
  {
    id: 'vrm',
    label: 'VRM Power',
    shortLabel: 'VRM',
    color: '#EF4444',
    description: '48V DC busbar stepped down via GaN power stages to 0.8V–1.2V core rails',
  },
  {
    id: 'bmc',
    label: 'BMC I2C',
    shortLabel: 'BMC',
    color: '#F97316',
    description: 'Out-of-band I2C/SMBus thermal telemetry and PWM fan speed control',
  },
  {
    id: 'cpu',
    label: 'PCIe / NVLink',
    shortLabel: 'PCIe',
    color: '#A855F7',
    description: 'High-speed PCIe Gen5 & NVLink compute interconnect between CPU and AI GPUs',
  },
  {
    id: 'copper',
    label: 'Copper LAN',
    shortLabel: 'LAN',
    color: '#A3E635',
    description: 'Short-reach RJ45 / DAC copper links into Top-of-Rack switch & OOB management',
  },
  {
    id: 'ofc',
    label: 'OFC Optical Fiber',
    shortLabel: 'OFC',
    color: '#3B82F6',
    description: 'Coherent 800G ZR+ blue laser pulses over single-mode fiber trunks',
  },
  {
    id: '5g',
    label: '5G Tower',
    shortLabel: '5G',
    color: '#06B6D4',
    description: 'eCPRI optical fronthaul feeding 28 GHz millimeter-wave 5G base stations',
  },
  {
    id: 'sat',
    label: 'Satellite RF',
    shortLabel: 'SAT',
    color: '#F59E0B',
    description: 'Ka-Band non-terrestrial failover uplink beaming RF to LEO satellites',
  },
  {
    id: 'cooling',
    label: 'Liquid Cooling',
    shortLabel: 'CDU',
    color: '#14B8A6',
    description: 'Closed-loop CDU manifold circulating coolant to CPU/GPU cold-plates',
  },
];

export const TRACE_COLOR_MAP: Record<TraceDomain, string> = {
  vrm: '#EF4444',
  bmc: '#F97316',
  cpu: '#A855F7',
  copper: '#A3E635',
  ofc: '#3B82F6',
  '5g': '#06B6D4',
  sat: '#F59E0B',
  cooling: '#14B8A6',
};

export interface VideoFeedConfig {
  id: VideoTabId;
  tabLabel: string;
  src: string;
  title: string;
  subtitle: string;
  specLabel: string;
  chapters: {
    time: number;
    timeLabel: string;
    label: string;
    moduleId: ModuleId;
  }[];
}

export const VIDEO_FEEDS: VideoFeedConfig[] = [
  {
    id: 'rack',
    tabLabel: 'Rack Interior',
    src: 'assets/aistudio/Data_center_server_rack_walkthrough_15e94933_a16bd222.mp4',
    title: '42U Blade Chassis & LAN-to-OFC Conversion',
    subtitle: 'Camera zoom through CPU, GPU, copper LAN cables, Top-of-Rack switch, and blue fiber laser pulses',
    specLabel: '4K · 24FPS',
    chapters: [
      { time: 0, timeLabel: '0:00', label: 'Rack Silicon', moduleId: 'cpu' },
      { time: 2, timeLabel: '0:02', label: 'LAN → OFC Fiber', moduleId: 'optical' },
      { time: 5, timeLabel: '0:05', label: '5G Tower', moduleId: 'tower' },
      { time: 6.5, timeLabel: '0:06', label: 'Satellite Dish', moduleId: 'sat' },
    ],
  },
  {
    id: 'drone',
    tabLabel: 'OFC-Tower-Satellite',
    src: 'assets/aistudio/Drone_flying_through_data_center_7fd64848_09076dd8.mp4',
    title: 'Drone Flight: Rack Conduit to 5G & LEO Satellite',
    subtitle: 'Continuous flythrough from server aisle optical trays to 5G cell tower and Ka-Band dish uplink',
    specLabel: '4K · 24FPS',
    chapters: [
      { time: 0, timeLabel: '0:00', label: 'GPU & Power Bus', moduleId: 'vrm' },
      { time: 1.5, timeLabel: '0:01', label: 'OFC Aisle Tray', moduleId: 'optical' },
      { time: 3.5, timeLabel: '0:03', label: '5G Tower Waves', moduleId: 'tower' },
      { time: 5.5, timeLabel: '0:05', label: 'LEO Sat Beam', moduleId: 'sat' },
    ],
  },
];

export const UI_COPY: Record<
  Language,
  {
    essayHeading: string;
    essaySubheading: string;
    whatLabel: string;
    howLabel: string;
    whyLabel: string;
    mediumLabel: string;
    bandwidthLabel: string;
    latencyLabel: string;
    inspectBtn: string;
    allModulesHeading: string;
    backToExplorer: string;
    specsHeading: string;
    specsSubheading: string;
  }
> = {
  en: {
    essayHeading: 'Engineering Essay',
    essaySubheading: 'Semiconductor roles & signal-domain handoffs',
    whatLabel: 'What it is',
    howLabel: 'How the circuit works',
    whyLabel: 'Why it matters',
    mediumLabel: 'Signal Medium',
    bandwidthLabel: 'Throughput / Eff.',
    latencyLabel: 'Latency / Resp.',
    inspectBtn: 'Inspect Module Details',
    allModulesHeading: 'All 6 Semiconductor Modules',
    backToExplorer: 'Back to Explorer',
    specsHeading: 'Hardware Specifications & Architecture',
    specsSubheading: 'Physical package parameters and signal-path role',
  },
  hi: {
    essayHeading: 'इंजीनियरिंग विवरण',
    essaySubheading: 'सेमीकंडक्टर भूमिका और सिग्नल-डोमेन ट्रांसफर',
    whatLabel: 'यह क्या है',
    howLabel: 'सर्किट कैसे काम करता है',
    whyLabel: 'यह क्यों ज़रूरी है',
    mediumLabel: 'सिग्नल माध्यम',
    bandwidthLabel: 'बैंडविड्थ / दक्षता',
    latencyLabel: 'लेटेंसी / रिस्पॉन्स',
    inspectBtn: 'मॉड्यूल डिटेल देखें',
    allModulesHeading: 'सभी 6 सेमीकंडक्टर मॉड्यूल',
    backToExplorer: 'एक्सप्लोरर पर वापस जाएँ',
    specsHeading: 'हार्डवेयर स्पेसिफिकेशन और आर्किटेक्चर',
    specsSubheading: 'फिजिकल पैकेज पैरामीटर और सिग्नल-पाथ भूमिका',
  },
  or: {
    essayHeading: 'ଇଞ୍ଜିନିୟରିଂ ବିବରଣୀ',
    essaySubheading: 'ସେମିକଣ୍ଡକ୍ଟର୍ ଭୂମିକା ଏବଂ ସିଗ୍ନାଲ୍ ରୂପାନ୍ତର',
    whatLabel: 'ଏହା କଣ ଅଟେ',
    howLabel: 'ସର୍କିଟ୍ କିପରି କାମ କରେ',
    whyLabel: 'ଏହା କାହିଁକି ଗୁରୁତ୍ୱପୂର୍ଣ୍ଣ',
    mediumLabel: 'ସିଗ୍ନାଲ୍ ମାଧ୍ୟମ',
    bandwidthLabel: 'ବ୍ୟାଣ୍ଡୱିଡ୍ଥ / ଦକ୍ଷତା',
    latencyLabel: 'ଲେଟେନ୍ସି / ରେସପନ୍ସ',
    inspectBtn: 'ମଡ୍ୟୁଲ୍ ବିବରଣୀ ଦେଖନ୍ତୁ',
    allModulesHeading: 'ସମସ୍ତ 6ଟି ସେମିକଣ୍ଡକ୍ଟର୍ ମଡ୍ୟୁଲ୍',
    backToExplorer: 'ଏକ୍ସପ୍ଲୋରର୍ କୁ ଫେରନ୍ତୁ',
    specsHeading: 'ହାର୍ଡୱେୟାର୍ ସ୍ପେସିଫିକେସନ୍ ଏବଂ ଆର୍କିଟେକଚର୍',
    specsSubheading: 'ଫିଜିକାଲ୍ ପ୍ୟାକେଜ୍ ପାରାମିଟର୍ ଏବଂ ସିଗ୍ନାଲ୍-ପାଥ୍ ଭୂମିକା',
  },
};

export const MODULES: ModuleInfo[] = [
  {
    id: 'vrm',
    designator: 'U0',
    shortName: 'VRM & GaN Power',
    fullName: 'VRM & GaN Power ICs — 48V Busbar',
    subtitle: '48V DC → 1.2V Core Power Stage',
    partNumber: 'PWR-GAN48-1600W',
    processNode: '650V eGaN-on-Si',
    formFactor: 'Dual-Phase DrMOS / QFN',
    hostInterface: 'PMBus 1.3 · 48V ORv3',
    firmwareRev: 'v2.8.4-prod',
    bayLocation: 'BAY 04 · PSU SHELF',
    primaryColor: '#EF4444',
    primaryDomain: 'vrm',
    connectedTraces: ['vrm'],
    medium: '48V DC Busbar',
    bandwidth: '98.4% Efficiency',
    latency: '10 µs Transient',
    tdpWatts: 95,
    tjMaxC: 105,
    nominalTempC: 54.6,
    nominalWatts: 58,
    inspectorMetrics: {
      tempLabel: 'Stage Temperature',
      powerLabel: 'Conversion Loss',
      qualityLabel: 'Rail Regulation',
      qualityValue: '48.12 V',
      qualitySub: 'RIPPLE 14 mVpp',
      lanesLabel: 'Active Phases',
      lanesValue: '16 / 16',
      lanesSub: 'MULTIPHASE LOCK',
    },
    pinoutSubtitle: 'High-voltage 48V busbar ingress and regulated low-voltage core rails',
    pinoutPorts: [
      { side: 'left', label: 'VIN_48V_BUSBAR', domain: 'vrm', dashed: true },
      { side: 'left', label: 'PMBUS_CLK / DATA', domain: 'bmc' },
      { side: 'right', label: 'VCORE_1V2_CPU', domain: 'vrm' },
      { side: 'right', label: 'VDD_DSP_0V75', domain: 'vrm', dashed: true },
    ],
    registers: [
      { domain: 'vrm', domainLabel: 'VRM Power', pinBus: 'VIN_ORV3_48V', nominalSpec: '47.5–49.0 V', liveReading: '48.12 V · 29.5 A', faultReading: '44.80 V · 37.5 A' },
      { domain: 'vrm', domainLabel: 'VRM Power', pinBus: 'VCORE_SW[0..15]', nominalSpec: '0.80–1.20 V', liveReading: '1.08 V · 14 mVpp', faultReading: '0.94 V · 86 mVpp' },
      { domain: 'bmc', domainLabel: 'BMC I2C', pinBus: 'PMBUS_ALERT_N', nominalSpec: '3.3 V High', liveReading: 'NOMINAL · 0 FAULTS', faultReading: 'ASSERTED · UNDERVOLT' },
    ],
    initialLogs: [
      '[07:48:10] U0 GaN VRM stage initialized · 16/16 phases interleaved',
      '[07:48:12] 48V busbar stabilized at 48.12 V (98.4% efficiency)',
    ],
    videoLink: { tab: 'drone', timestamp: 0 },
    essay: {
      en: {
        tag: 'Module U0 · Power Delivery',
        badge: 'Power Delivery Circuit',
        title: 'Voltage Regulator Module (VRM) & GaN Power ICs',
        summary: 'Steps down high-voltage 48V DC rack busbar power into ultra-clean 0.8V–1.2V core rails for CPUs, AI GPUs, and optical DSPs.',
        points: [
          ['What it is', 'A multi-phase Gallium Nitride (GaN) power conversion stage that replaces bulky silicon MOSFETs inside high-density 42U server blades.'],
          ['How the circuit works', 'Red 48V DC traces enter from the rack power shelf, switch at high frequency through low-inductance GaN inductors, and deliver tightly regulated 1.2V rails to the processor dies.'],
          ['Why it matters', 'Minimizes I²R heat losses across the backplane and prevents voltage droop during sudden AI tensor-core load spikes.'],
        ],
        architectureNotes: [
          'Two-stage 48V-to-12V switched-capacitor converter paired with 16-phase point-of-load buck stages.',
          'Sub-10 µs transient response absorbs rapid GPU burst currents without resetting logic rails.',
          'Reports live rail current, ripple voltage, and MOSFET temperature to the U2 BMC via PMBus 1.3.',
        ],
      },
      hi: {
        tag: 'मॉड्यूल U0 · पावर डिलीवरी',
        badge: 'पावर सप्लाई सर्किट',
        title: 'वोल्टेज रेगुलेटर मॉड्यूल (VRM) और GaN पावर IC',
        summary: 'रैक की 48V DC हाई-वोल्टेज बिजली को कम करके CPU, AI GPU और Optical DSP के लिए साफ 0.8V–1.2V कोर वोल्टेज में बदलता है।',
        points: [
          ['यह क्या है', 'यह एक मल्टी-फेज़ गैलियम नाइट्राइड (GaN) पावर कन्वर्टर स्टेज है जो 42U सर्वर ब्लेड के अंदर कम जगह में ज्यादा बिजली संभालता है।'],
          ['सर्किट कैसे काम करता है', 'लाल रंग की 48V पावर लाइनें PSU शेल्फ से निकलकर GaN MOSFET चिप्स और इंडक्टर्स के जरिए प्रोसेसर तक स्थिर 1.2V सप्लाई पहुँचाती हैं।'],
          ['यह क्यों ज़रूरी है', 'भारी AI लोड के समय वोल्टेज गिरने (Voltage Droop) से रोकता है और रैक के अंदर अनावश्यक गर्मी कम करता है।'],
        ],
        architectureNotes: [
          '48V से 12V और फिर 1.2V तक दो-स्तरीय उच्च दक्षता (98.4%) पावर रूपांतरण।',
          'GPU के अचानक लोड बढ़ने पर 10 माइक्रोसेकंड के भीतर वोल्टेज को संतुलित करता है।',
          'PMBus 1.3 के माध्यम से U2 BMC को करंट, वोल्टेज और तापमान की लाइव रिपोर्ट भेजता है।',
        ],
      },
      or: {
        tag: 'ମଡ୍ୟୁଲ୍ U0 · ପାୱାର୍ ଡେଲିଭରି',
        badge: 'ପାୱାର୍ ସପ୍ଲାଇ ସର୍କିଟ୍',
        title: 'ଭୋଲ୍ଟେଜ୍ ରେଗୁଲେଟର୍ ମଡ୍ୟୁଲ୍ (VRM) ଏବଂ GaN ପାୱାର୍ IC',
        summary: 'ର୍ୟାକ୍ ର 48V DC ହାଇ-ଭୋଲ୍ଟେଜ୍ ବିଦ୍ୟୁତ୍ କୁ କମ୍ କରି CPU, GPU ଏବଂ Optical DSP ପାଇଁ ସଠିକ୍ 0.8V–1.2V ରେ ପରିଣତ କରେ।',
        points: [
          ['ଏହା କଣ ଅଟେ', 'ଏହା ଏକ ମଲ୍ଟି-ଫେଜ୍ ଗ୍ୟାଲିୟମ୍ ନାଇଟ୍ରାଇଡ୍ (GaN) ପାୱାର୍ କନଭର୍ଟର୍ ଚିପ୍, ଯାହା ସର୍ଭର୍ ବ୍ଲେଡ୍ ଭିତରେ ଅଧିକ ଦକ୍ଷତାର ସହ ଶକ୍ତି ଯୋଗାଏ।'],
          ['ସର୍କିଟ୍ କିପରି କାମ କରେ', 'ଲାଲ୍ ରଙ୍ଗର 48V ପାୱାର୍ ଟ୍ରେସ୍ PSU ରୁ ଆସି GaN ଚିପ୍ସ ମାଧ୍ୟମରେ ସିଧାସଳଖ ପ୍ରୋସେସର୍ କୋର୍ କୁ ସ୍ଥିର 1.2V ସପ୍ଲାଇ ଦିଏ।'],
          ['ଏହା କାହିଁକି ଗୁରୁତ୍ୱପୂର୍ଣ୍ଣ', 'ଅଧିକ AI ଲୋଡ୍ ସମୟରେ ଭୋଲ୍ଟେଜ୍ ହ୍ରାସ ହେବାରୁ ରକ୍ଷା କରେ ଏବଂ ଗରମ କମ୍ ଉତ୍ପନ୍ନ କରେ।'],
        ],
        architectureNotes: [
          '48V ରୁ 1.2V ପର୍ଯ୍ୟନ୍ତ 98.4% ଦକ୍ଷତା ସହିତ ଦୁଇ-ସ୍ତରୀୟ ପାୱାର୍ ରୂପାନ୍ତର।',
          'GPU ର ହଠାତ୍ ଲୋଡ୍ ବୃଦ୍ଧି ସମୟରେ 10 ମାଇକ୍ରୋସେକେଣ୍ଡ ଭିତରେ ଭୋଲ୍ଟେଜ୍ ସ୍ଥିର ରଖେ।',
          'PMBus 1.3 ମାଧ୍ୟମରେ U2 BMC କୁ ଲାଇଭ୍ କରେଣ୍ଟ୍ ଏବଂ ତାପମାତ୍ରା ସୂଚନା ପଠାଏ।',
        ],
      },
    },
  },
  {
    id: 'cpu',
    designator: 'U1',
    shortName: 'Host CPU & AI GPUs',
    fullName: 'Host CPU & AI Accelerator GPUs',
    subtitle: 'PCIe Gen5 · NVLink Compute',
    partNumber: 'SOC-X86-H200-SXM',
    processNode: '4nm FinFET',
    formFactor: 'SXM / LGA-4677',
    hostInterface: 'PCIe Gen5 ×16 · NVLink 5',
    firmwareRev: 'v6.14.0-prod',
    bayLocation: 'BAY 04 · BLADE 01',
    primaryColor: '#A855F7',
    primaryDomain: 'cpu',
    connectedTraces: ['vrm', 'cpu', 'bmc', 'ofc'],
    medium: 'PCIe Gen5 / NVLink',
    bandwidth: '128 GB/s Duplex',
    latency: '< 50 ns Bus',
    tdpWatts: 1100,
    tjMaxC: 95,
    nominalTempC: 74.2,
    nominalWatts: 832,
    inspectorMetrics: {
      tempLabel: 'Die Temperature',
      powerLabel: 'Package Draw',
      qualityLabel: 'NVLink Bandwidth',
      qualityValue: '900 GB/s',
      qualitySub: 'PCIE GEN5 ×16 LOCK',
      lanesLabel: 'Compute Cores',
      lanesValue: '128 / 128',
      lanesSub: 'HBM3E ACTIVE',
    },
    pinoutSubtitle: 'VRM core rails, PCIe Gen5 SerDes lanes, and high-speed egress to Optical DSP',
    pinoutPorts: [
      { side: 'left', label: 'VCORE_1V2_RAIL', domain: 'vrm', dashed: true },
      { side: 'left', label: 'NVLINK_INTERCONNECT', domain: 'cpu' },
      { side: 'right', label: 'PCIE5_SERDES[0..15]', domain: 'ofc' },
      { side: 'right', label: 'PECI_THERMAL_BUS', domain: 'bmc', dashed: true },
    ],
    registers: [
      { domain: 'vrm', domainLabel: 'VRM Power', pinBus: 'VDD_CORE_SXM', nominalSpec: '0.85–1.15 V', liveReading: '1.08 V · 770 A', faultReading: '0.94 V · THROTTLED' },
      { domain: 'cpu', domainLabel: 'PCIe / NVLink', pinBus: 'NVL_LINK[0..17]', nominalSpec: '900 GB/s', liveReading: '900 GB/s · SYNCED' },
      { domain: 'ofc', domainLabel: 'OFC Optical Fiber', pinBus: 'NIC_TX_SERDES', nominalSpec: '800G PAM4', liveReading: '788 Gbps · 0 ERR', faultReading: 'FAILOVER REROUTED' },
      { domain: 'bmc', domainLabel: 'BMC I2C', pinBus: 'PECI_TEMP_DIE', nominalSpec: '≤ 95.0 °C', liveReading: '74.2 °C · OK', faultReading: '86.4 °C · HIGH FAN' },
    ],
    initialLogs: [
      '[07:48:08] U1 CPU/GPU complex online · 128/128 cores healthy',
      '[07:48:11] PCIe Gen5 ×16 trained at 32 GT/s with zero replay events',
    ],
    videoLink: { tab: 'rack', timestamp: 0 },
    essay: {
      en: {
        tag: 'Module U1 · Compute Silicon',
        badge: 'Core Compute Silicon',
        title: 'Host CPU & Parallel AI Accelerator GPUs',
        summary: 'Executes cloud virtualization, packet processing, and parallel AI matrix computations before streaming results over SerDes lanes.',
        points: [
          ['What it is', 'The primary compute engine inside the 42U server blade, combining general-purpose CPU cores with high-bandwidth HBM3e AI GPUs.'],
          ['How the circuit works', 'Purple high-frequency PCIe Gen5 and NVLink traces synchronize memory across chips, while copper/SerDes buses push processed frames toward the Top-of-Rack optical switch.'],
          ['Why it matters', 'Without low-latency silicon interconnects, multi-node AI training and real-time telecom workloads stall waiting on memory.'],
        ],
        architectureNotes: [
          'Coherent HBM3e stacked memory delivers multi-terabyte/sec bandwidth directly beside the compute dies.',
          'PCIe Gen5 root complex bridges host memory straight to SmartNIC and QSFP-DD/OSFP network cages.',
          'Continuous PECI thermal reporting triggers dynamic frequency scaling before reaching TjMax.',
        ],
      },
      hi: {
        tag: 'मॉड्यूल U1 · मुख्य कंप्यूटिंग',
        badge: 'कोर कंप्यूट सिलिकॉन',
        title: 'होस्ट CPU और AI एक्सेलेरेटर GPUs',
        summary: 'क्लाउड कंप्यूटिंग, डेटाबेस और AI मॉडल की जटिल गणनाएँ इन्हीं सिलिकॉन चिप्स पर होती हैं।',
        points: [
          ['यह क्या है', 'यह सर्वर रैक का मुख्य दिमाग है, जिसमें जनरल-पर्पस CPU और तेज़ HBM3e मेमोरी वाले AI GPU एक साथ लगे होते हैं।'],
          ['सर्किट कैसे काम करता है', 'बैंगनी रंग की हाई-स्पीड PCIe Gen5 और NVLink बस लाइन्स CPU और GPU के बीच बिजली की गति से डेटा साझा करती हैं।'],
          ['यह क्यों ज़रूरी है', 'डेटा प्रोसेस होकर सीधे नेटवर्क स्विच और ऑप्टिकल फाइबर को तभी तेज़ी से मिलता है जब अंदरूनी बस बिना रुकावट काम करे।'],
        ],
        architectureNotes: [
          'HBM3e मेमोरी चिप के बिल्कुल पास लगी होती है जिससे डेटा ट्रांसफर में देरी नहीं होती।',
          'PCIe Gen5 लेन सीधे नेटवर्क कार्ड और Optical DSP से जुड़ा रहता है।',
          'ओवरहीटिंग रोकने के लिए यह लगातार U2 BMC को डाइ तापमान भेजता रहता है।',
        ],
      },
      or: {
        tag: 'ମଡ୍ୟୁଲ୍ U1 · ମୁଖ୍ୟ କମ୍ପ୍ୟୁଟ୍',
        badge: 'କୋର୍ କମ୍ପ୍ୟୁଟ୍ ସିଲିକନ୍',
        title: 'ହୋଷ୍ଟ CPU ଏବଂ AI ଆକ୍ସିଲେରେଟର୍ GPUs',
        summary: 'କ୍ଲାଉଡ୍ କମ୍ପ୍ୟୁଟିଂ, ଡାଟାବେସ୍ ଏବଂ AI କ୍ୟାଲକୁଲେସନ୍ ର ମୁଖ୍ୟ କାମ ଏହି ସିଲିକନ୍ ଚିପ୍ସରେ ହୁଏ।',
        points: [
          ['ଏହା କଣ ଅଟେ', 'ଏହା 42U ସର୍ଭର୍ ର୍ୟାକ୍ ର ମୁଖ୍ୟ ମସ୍ତିଷ୍କ, ଯେଉଁଠାରେ CPU ଏବଂ HBM3e ମେମୋରି ଯୁକ୍ତ AI GPU ଏକାଠି କାମ କରେ।'],
          ['ସର୍କିଟ୍ କିପରି କାମ କରେ', 'ବାଇଗଣୀ ରଙ୍ଗର PCIe Gen5 ଏବଂ NVLink ଲାଇନ୍ CPU ଓ GPU ମଧ୍ୟରେ ଦ୍ରୁତ ଗତିରେ ଡାଟା ଆଦାନପ୍ରଦାନ କରେ।'],
          ['ଏହା କାହିଁକି ଗୁରୁତ୍ୱପୂର୍ଣ୍ଣ', 'ଡାଟା ପ୍ରୋସେସ୍ ହେବା ପରେ ଏହାକୁ ଦ୍ରୁତ ଗତିରେ ଅପ୍ଟିକାଲ୍ ନେଟୱର୍କ ସ୍ୱିଚ୍ କୁ ପଠାଇବାରେ ଏହା ମୁଖ୍ୟ ଭୂମିକା ନିଏ।'],
        ],
        architectureNotes: [
          'HBM3e ମେମୋରି ସିଧାସଳଖ ପ୍ରୋସେସର୍ ପାଖରେ ରହି ଅଧିକ ବ୍ୟାଣ୍ଡୱିଡ୍ଥ ଯୋଗାଏ।',
          'PCIe Gen5 ×16 ଇଣ୍ଟରଫେସ୍ Optical DSP ସହିତ ସଂଯୁକ୍ତ।',
          'ତାପମାତ୍ରା ନିୟନ୍ତ୍ରଣ ପାଇଁ PECI ମାଧ୍ୟମରେ U2 BMC ସହିତ କଥାହୁଏ।',
        ],
      },
    },
  },
  {
    id: 'bmc',
    designator: 'U2',
    shortName: 'BMC Controller',
    fullName: 'BMC Controller — Out-of-Band Mgmt',
    subtitle: 'I2C / SMBus · Fan PWM · IPMI',
    partNumber: 'AST-2600-BMC-OOB',
    processNode: '28nm CMOS',
    formFactor: 'TFBGA-436',
    hostInterface: '1GbE RJ45 · I2C / SMBus',
    firmwareRev: 'v3.22.1-lts',
    bayLocation: 'BAY 04 · MGMT PLANE',
    primaryColor: '#F97316',
    primaryDomain: 'bmc',
    connectedTraces: ['vrm', 'bmc', 'copper'],
    medium: 'I2C / SMBus & 1GbE',
    bandwidth: '24/7 Out-of-Band',
    latency: 'Real-Time PWM',
    tdpWatts: 25,
    tjMaxC: 85,
    nominalTempC: 41.8,
    nominalWatts: 18,
    inspectorMetrics: {
      tempLabel: 'Die Temperature',
      powerLabel: 'Power Draw',
      qualityLabel: 'Fan Airflow',
      qualityValue: '68 CFM',
      qualitySub: 'PWM DUTY 54%',
      lanesLabel: 'Sensor Bus',
      lanesValue: '24 / 24',
      lanesSub: 'I2C / SMBUS OK',
    },
    pinoutSubtitle: 'Independent watchdog telemetry bus, cooling fan PWM lines, and 1GbE copper LAN',
    pinoutPorts: [
      { side: 'left', label: 'STBY_3V3_AUX', domain: 'vrm', dashed: true },
      { side: 'left', label: 'RJ45_1GBE_MGMT', domain: 'copper' },
      { side: 'right', label: 'I2C_SMBUS_SENSORS', domain: 'bmc' },
      { side: 'right', label: 'FAN_PWM_CTRL[0..7]', domain: 'bmc', dashed: true },
    ],
    registers: [
      { domain: 'bmc', domainLabel: 'BMC I2C', pinBus: 'SMBUS_THERM_A', nominalSpec: '400 kHz', liveReading: '400 kHz · 24/24 OK' },
      { domain: 'bmc', domainLabel: 'BMC I2C', pinBus: 'PWM_CH[0..7]', nominalSpec: '35–100%', liveReading: '54% · 6,400 RPM', faultReading: '94% · 12,100 RPM' },
      { domain: 'copper', domainLabel: 'Copper LAN', pinBus: 'MGMT_ETH0_PHY', nominalSpec: '1000BASE-T', liveReading: '1 Gbps · UP' },
    ],
    initialLogs: [
      '[07:48:04] U2 BMC booted independently on 3.3V standby rail',
      '[07:48:09] Polling 24 thermal sensors across blade chassis (nominal)',
    ],
    videoLink: { tab: 'rack', timestamp: 0 },
    essay: {
      en: {
        tag: 'Module U2 · Health & Cooling',
        badge: 'Thermal & Watchdog IC',
        title: 'Baseboard Management Controller (BMC Chip)',
        summary: 'Independent watchdog microcontroller monitoring blade thermals, power rails, and PWM cooling fans over a dedicated 1GbE copper port.',
        points: [
          ['What it is', 'An always-on management SoC that stays powered even when the main server CPU and operating system are offline.'],
          ['How the circuit works', 'Orange I2C/SMBus telemetry traces sample thermal diodes across the motherboard, while green copper LAN traces expose Redfish/IPMI remote diagnostics.'],
          ['Why it matters', 'Automatically ramps up cold-aisle fan RPM before any semiconductor approaches thermal throttling or shutdown.'],
        ],
        architectureNotes: [
          'Dedicated 3.3V auxiliary standby rail isolates BMC health monitoring from host OS crashes.',
          'Closed-loop PID fan controller balances acoustic noise and cold-aisle CFM cooling demand.',
          'Monitors Optical Transceiver DOM temperature and laser bias current continuously via MDIO/I2C.',
        ],
      },
      hi: {
        tag: 'मॉड्यूल U2 · हेल्थ और कूलिंग',
        badge: 'थर्मल और वॉचडॉग कंट्रोल',
        title: 'बेसबोर्ड मैनेजमेंट कंट्रोलर (BMC चिप)',
        summary: 'यह स्वतंत्र चिप मुख्य CPU बंद होने पर भी रैक का तापमान, पंखों की स्पीड और वोल्टेज की 24/7 निगरानी करती है।',
        points: [
          ['यह क्या है', 'एक अलग से काम करने वाला माइक्रोकंट्रोलर जो पूरे सर्वर ब्लेड की सेहत और कूलिंग का चौकीदार होता है।'],
          ['सर्किट कैसे काम करता है', 'नारंगी रंग की I2C/SMBus लाइनें थर्मल सेंसर से डेटा पढ़ती हैं और हरी 1GbE कॉपर LAN लाइन इंजीनियर को रिमोट कंट्रोल देती है।'],
          ['यह क्यों ज़रूरी है', 'किसी भी चिप के ओवरहीट होने से पहले ही कूलिंग पंखों की स्पीड (PWM) बढ़ाकर सर्वर को बंद होने से बचाती है।'],
        ],
        architectureNotes: [
          '3.3V स्टैंडबाय पावर पर चलता है, इसलिए OS क्रैश होने पर भी सक्रिय रहता है।',
          'ऑटोमैटिक PID फैन कंट्रोलर तापमान के हिसाब से एयरफ्लो को बढ़ाता-घटाता है।',
          'Optical DSP के लेजर पावर और तापमान की भी लगातार जांच करता है।',
        ],
      },
      or: {
        tag: 'ମଡ୍ୟୁଲ୍ U2 · ହେଲ୍ଥ ଏବଂ କୁଲିଂ',
        badge: 'ଥର୍ମାଲ୍ ଏବଂ ୱାଚଡଗ୍ କଣ୍ଟ୍ରୋଲ୍',
        title: 'ବେସବୋର୍ଡ ମ୍ୟାନେଜମେଣ୍ଟ କଣ୍ଟ୍ରୋଲର୍ (BMC ଚିପ୍)',
        summary: 'ମୁଖ୍ୟ CPU ବନ୍ଦ ଥିଲେ ମଧ୍ୟ ଏହା ର୍ୟାକ୍ ର ତାପମାତ୍ରା, ଫ୍ୟାନ୍ ସ୍ପିଡ୍ ଏବଂ ଭୋଲ୍ଟେଜ୍ କୁ 24/7 ନିୟନ୍ତ୍ରଣ କରେ।',
        points: [
          ['ଏହା କଣ ଅଟେ', 'ଏହା ସର୍ଭରର ଏକ ସ୍ୱତନ୍ତ୍ର ଜଗୁଆଳି ଚିପ୍, ଯାହା ଅପରେଟିଂ ସିଷ୍ଟମ୍ ଠାରୁ ଅଲଗା ହୋଇ କାମ କରେ।'],
          ['ସର୍କିଟ୍ କିପରି କାମ କରେ', 'କମଳା ରଙ୍ଗର I2C/SMBus ଲାଇନ୍ ଥର୍ମାଲ୍ ସେନ୍ସର୍ କୁ ପଢ଼େ ଏବଂ ସବୁଜ 1GbE LAN ଲାଇନ୍ ରିମୋଟ୍ ଆକ୍ସେସ୍ ଦିଏ।'],
          ['ଏହା କାହିଁକି ଗୁରୁତ୍ୱପୂର୍ଣ୍ଣ', 'କୌଣସି ଚିପ୍ ଅଧିକ ଗରମ ହେବା ପୂର୍ବରୁ କୁଲିଂ ଫ୍ୟାନ୍ ସ୍ପିଡ୍ ବଢ଼ାଇ ସର୍ଭର୍ କୁ ସୁରକ୍ଷିତ ରଖେ।'],
        ],
        architectureNotes: [
          '3.3V ଷ୍ଟାଣ୍ଡବାଏ ପାୱାର୍ ରେ ଚାଲେ, ତେଣୁ ସର୍ଭର୍ କ୍ରାଶ୍ ହେଲେ ମଧ୍ୟ ଏହା ଚାଲୁ ରହେ।',
          'ସ୍ୱୟଂଚାଳିତ PID ଫ୍ୟାନ୍ କଣ୍ଟ୍ରୋଲ୍ ଦ୍ୱାରା ଥଣ୍ଡା ପବନ ସଠିକ୍ ଭାବରେ ବଜାୟ ରଖେ।',
          'Optical DSP ର ତାପମାତ୍ରା ଏବଂ ଲେଜର୍ ସ୍ୱାସ୍ଥ୍ୟ ଉପରେ ନଜର ରଖେ।',
        ],
      },
    },
  },
  {
    id: 'optical',
    designator: 'U3',
    shortName: 'Optical DSP & PHY',
    fullName: 'Optical Transceiver DSP — 800G OSFP',
    subtitle: 'Copper LAN → Blue OFC Laser',
    partNumber: 'DSP-800G-COH-R4',
    processNode: '5nm FinFET CMOS',
    formFactor: 'OSFP-RHS / BGA-960',
    hostInterface: '8× 100G-PAM4 CEI',
    firmwareRev: 'v4.18.2-prod',
    bayLocation: 'BAY 04 · TOR SWITCH',
    primaryColor: '#3B82F6',
    primaryDomain: 'ofc',
    connectedTraces: ['vrm', 'bmc', 'copper', 'ofc'],
    medium: 'Copper LAN → OFC Light',
    bandwidth: '800G ZR+ PAM4',
    latency: '0.2 µs Conversion',
    tdpWatts: 210,
    tjMaxC: 90,
    nominalTempC: 68.5,
    nominalWatts: 165,
    inspectorMetrics: {
      tempLabel: 'Die Temperature',
      powerLabel: 'Power Draw',
      qualityLabel: 'Optical OSNR',
      qualityValue: '34.8 dB',
      qualitySub: 'BER 1.2e-6',
      lanesLabel: 'Active Lanes',
      lanesValue: '8 / 8',
      lanesSub: '100G PAM4 LOCK',
    },
    pinoutSubtitle: 'Host SerDes, 48V VRM feed, and coherent blue optical egress lanes',
    pinoutPorts: [
      { side: 'left', label: 'VIN_48V / VRM', domain: 'vrm', dashed: true },
      { side: 'left', label: 'MDIO / COPPER_LAN', domain: 'copper' },
      { side: 'left', label: 'SERDES_RX[0..7]', domain: 'ofc' },
      { side: 'right', label: 'OFC_TX_800G', domain: 'ofc', dashed: true },
      { side: 'right', label: '5G_BACKHAUL_IF', domain: '5g' },
    ],
    registers: [
      { domain: 'vrm', domainLabel: 'VRM Power', pinBus: 'VDD_DSP_0V75', nominalSpec: '0.72–0.78 V', liveReading: '0.75 V · 32.8 A' },
      { domain: 'copper', domainLabel: 'Copper LAN', pinBus: 'MDIO_MGMT_IF', nominalSpec: 'Clause 45 · 4 MHz', liveReading: '4.0 MHz · READY' },
      { domain: 'ofc', domainLabel: 'OFC Optical Fiber', pinBus: 'LC_TX_CH[0..7]', nominalSpec: '−2.0 to +4.0 dBm', liveReading: '+1.8 dBm · OSNR 34.8', faultReading: 'LOS · TRUNK CUT' },
      { domain: '5g', domainLabel: '5G Tower', pinBus: 'ECPRI_SERDES_A', nominalSpec: '25G eCPRI', liveReading: '25.0 Gbps · SYNCED', faultReading: 'REROUTED · 26.8 dB' },
    ],
    initialLogs: [
      '[07:48:12] U3 OSFP-DSP initialized · 8/8 PAM4 lanes locked',
      '[07:48:14] Optical OSNR verified at 34.8 dB (nominal)',
    ],
    videoLink: { tab: 'rack', timestamp: 2 },
    essay: {
      en: {
        tag: 'Module U3 · LAN-to-OFC Bridge',
        badge: 'LAN-to-OFC Conversion',
        title: 'Ethernet PHY & Optical Transceiver DSP',
        summary: 'Converts electrical 0s and 1s arriving over green copper LAN cables into coherent blue laser light pulses inside Optical Fiber Cables (OFC).',
        points: [
          ['What it is', 'The high-speed electro-optical bridge inside the Top-of-Rack switch OSFP/QSFP cage that drives laser diodes over single-mode fiber.'],
          ['How the circuit works', 'Green copper LAN & SerDes traces enter the DSP where PAM4 equalization, chromatic dispersion compensation, and FEC prepare clean blue laser light for the OFC trunk.'],
          ['Why it matters', 'Electrical copper attenuates sharply over meters; light pulses carry 800 Gbps cleanly for kilometers straight to metro rings and 5G towers.'],
        ],
        architectureNotes: [
          'Converts 800G host electrical PAM4 lanes into phase-modulated coherent optical carriers over single-mode fiber.',
          'Integrates real-time chromatic dispersion compensation and soft-decision FEC for long-haul stability.',
          'Exposes DOM optical power, laser bias current, and die thermal sensors to U2 BMC over MDIO/I2C.',
        ],
      },
      hi: {
        tag: 'मॉड्यूल U3 · LAN से OFC रूपांतरण',
        badge: 'इलेक्ट्रिकल से ऑप्टिकल ब्रिज',
        title: 'ईथरनेट PHY और ऑप्टिकल ट्रांसीवर DSP चिप',
        summary: 'हरी कॉपर LAN केबल से आने वाले बिजली के सिग्नल को नीली लेजर लाइट पल्स में बदलकर ऑप्टिकल फाइबर (OFC) में भेजता है।',
        points: [
          ['यह क्या है', 'Top-of-Rack स्विच के SFP/QSFP/OSFP पोर्ट में लगी वह मुख्य चिप है जो बिजली के सिग्नल को प्रकाश (Laser Light) में बदलती है।'],
          ['सर्किट कैसे काम करता है', 'हरी कॉपर LAN लाइनें DSP में जाती हैं, जहाँ PAM4 सिग्नल प्रोसेसिंग के बाद लेजर डायोड उन्हें नीले प्रकाश के रूप में OFC फाइबर में छोड़ता है।'],
          ['यह क्यों ज़रूरी है', 'कॉपर वायर में सिग्नल कुछ ही मीटर में कमजोर पड़ जाता है, जबकि OFC लाइट बिना नुकसान के 800 Gbps डेटा किलोमीटरों दूर भेजती है।'],
        ],
        architectureNotes: [
          '8× 100G PAM4 इलेक्ट्रिकल लेन को कोहेरेंट 800G ZR+ ऑप्टिकल वेवलेंथ में बदलता है।',
          'रियल-टाइम डिस्पर्शन कम्पेन्सेशन और FEC एरर सुधार तकनीक शामिल है।',
          'MDIO/I2C के जरिए लेजर पावर और तापमान की जानकारी U2 BMC को भेजता है।',
        ],
      },
      or: {
        tag: 'ମଡ୍ୟୁଲ୍ U3 · LAN ରୁ OFC ରୂପାନ୍ତର',
        badge: 'ଇଲେକ୍ଟ୍ରିକାଲ୍ ରୁ ଅପ୍ଟିକାଲ୍ ବ୍ରିଜ୍',
        title: 'ଇଥରନେଟ୍ PHY ଏବଂ ଅପ୍ଟିକାଲ୍ ଟ୍ରାନ୍ସିଭର୍ DSP ଚିପ୍',
        summary: 'ସବୁଜ ତମ୍ବା LAN କେବୁଲ୍ ଦେଇ ଆସୁଥିବା ଇଲେକ୍ଟ୍ରିକାଲ୍ ସିଗ୍ନାଲ୍ କୁ ନୀଳ ଲେଜର ଆଲୋକ ତରଙ୍ଗରେ ପରିଣତ କରି OFC କେବୁଲ୍ କୁ ପଠାଏ।',
        points: [
          ['ଏହା କଣ ଅଟେ', 'Top-of-Rack ସ୍ୱିଚ୍ ର OSFP/QSFP ପୋର୍ଟରେ ଥିବା ମୁଖ୍ୟ ଚିପ୍, ଯାହା ବିଦ୍ୟୁତ୍ ସିଗ୍ନାଲ୍ କୁ ଆଲୋକରେ ରୂପାନ୍ତରିତ କରେ।'],
          ['ସର୍କିଟ୍ କିପରି କାମ କରେ', 'ସବୁଜ LAN ଲାଇନ୍ DSP ଭିତରକୁ ଯାଇ PAM4 ପ୍ରୋସେସିଂ ପରେ ଲେଜର ଡାୟୋଡ୍ ମାଧ୍ୟମରେ ନୀଳ ଆଲୋକ ହୋଇ OFC ଫାଇବର୍ କୁ ଯାଏ।'],
          ['ଏହା କାହିଁକି ଗୁରୁତ୍ୱପୂର୍ଣ୍ଣ', 'ତମ୍ବା ତାରରେ ସିଗ୍ନାଲ୍ ଦୂରକୁ ଯାଇପାରେ ନାହିଁ, କିନ୍ତୁ OFC ଆଲୋକ 800 Gbps ଡାଟା ବିନା ବାଧାରେ ବାହାରକୁ ପଠାଏ।'],
        ],
        architectureNotes: [
          '800G ଇଲେକ୍ଟ୍ରିକାଲ୍ PAM4 ଲେନ୍ କୁ କୋହେରେଣ୍ଟ୍ ଅପ୍ଟିକାଲ୍ କ୍ୟାରିଅର୍ ରେ ପରିଣତ କରେ।',
          'ଏରର୍ ସୁଧାର ପାଇଁ FEC ଏବଂ ଡିସପର୍ସନ୍ କମ୍ପେନସେସନ୍ ଅନ୍ତର୍ଭୁକ୍ତ।',
          'U2 BMC କୁ ଲେଜର୍ ପାୱାର୍ ଏବଂ ତାପମାତ୍ରା ସୂଚନା ପ୍ରଦାନ କରେ।',
        ],
      },
    },
  },
  {
    id: 'tower',
    designator: 'U4',
    shortName: '5G Baseband ASIC',
    fullName: '5G Baseband ASIC & GaN RF PA',
    subtitle: 'eCPRI Fronthaul · 28 GHz mmWave',
    partNumber: 'RF5G-BBU-28GHZ-N78',
    processNode: '5nm SoC + GaN PA',
    formFactor: 'AAU / Baseband Card',
    hostInterface: '25G eCPRI · Massive MIMO',
    firmwareRev: 'v5.4.1-mec',
    bayLocation: 'TOWER-14 · SECTOR A',
    primaryColor: '#06B6D4',
    primaryDomain: '5g',
    connectedTraces: ['vrm', 'ofc', '5g'],
    medium: 'OFC → 5G mmWave RF',
    bandwidth: '10 Gbps Sector',
    latency: '< 1 ms Edge MEC',
    tdpWatts: 260,
    tjMaxC: 95,
    nominalTempC: 62.1,
    nominalWatts: 192,
    inspectorMetrics: {
      tempLabel: 'Die Temperature',
      powerLabel: 'RF Array Draw',
      qualityLabel: '5G Tower SNR',
      qualityValue: '28.4 dB',
      qualitySub: 'EVM 2.1% · 28 GHz',
      lanesLabel: 'MIMO Layers',
      lanesValue: '64T64R',
      lanesSub: 'BEAMFORM LOCK',
    },
    pinoutSubtitle: 'Underground cyan OFC fronthaul input and millimeter-wave phased array antennas',
    pinoutPorts: [
      { side: 'left', label: 'DC_48V_TOWER_FEED', domain: 'vrm', dashed: true },
      { side: 'left', label: 'ECPRI_OFC_IN[0..3]', domain: 'ofc' },
      { side: 'right', label: 'RF_MMWAVE_28GHZ', domain: '5g' },
      { side: 'right', label: 'BEAM_STEER_ARRAY', domain: '5g', dashed: true },
    ],
    registers: [
      { domain: 'ofc', domainLabel: 'OFC Optical Fiber', pinBus: 'ECPRI_FRONTHAUL', nominalSpec: '25 Gbps', liveReading: '25.0 Gbps · SYNCED', faultReading: 'REROUTED · OK' },
      { domain: '5g', domainLabel: '5G Tower', pinBus: 'NR_CARRIER_N261', nominalSpec: '28.0 GHz · EVM <3%', liveReading: '28.4 dB · EVM 2.1%', faultReading: '9.4 dB · JAMMED' },
      { domain: 'vrm', domainLabel: 'VRM Power', pinBus: 'PA_GAN_BIAS', nominalSpec: '48.0 V', liveReading: '48.1 V · 4.0 A' },
    ],
    initialLogs: [
      '[07:48:11] U4 5G Baseband ASIC synced to data center PTP grandmaster',
      '[07:48:15] 64T64R beamforming locked at 28.4 dB SNR (EVM 2.1%)',
    ],
    videoLink: { tab: 'drone', timestamp: 3.5 },
    essay: {
      en: {
        tag: 'Module U4 · Edge Telecom',
        badge: 'OFC-to-5G Radio Link',
        title: '5G Tower Baseband ASIC & GaN RF Power Amp',
        summary: 'Receives underground eCPRI optical fiber straight from the data center and radiates low-latency 5G millimeter-wave signals from the nearby tower.',
        points: [
          ['What it is', 'Dedicated Layer-1 baseband silicon paired with a Gallium Nitride (GaN) RF Power Amplifier mounted inside the adjacent 5G macro tower.'],
          ['How the circuit works', 'Cyan OFC fronthaul lines carry light pulses directly out of the data center into the Baseband Unit, where OFDM modulation drives 28 GHz phased-array antennas.'],
          ['Why it matters', 'Enables Multi-Access Edge Computing (MEC) with sub-millisecond radio latency for mobile users, smart factories, and autonomous vehicles.'],
        ],
        architectureNotes: [
          'Precision Time Protocol (PTP 1588v2) locks tower radio frames directly to the data center core.',
          'Digital Pre-Distortion (DPD) keeps GaN RF power stages linear and energy-efficient at peak EIRP.',
          'Dynamic beam steering directs millimeter-wave energy precisely toward active subscriber devices.',
        ],
      },
      hi: {
        tag: 'मॉड्यूल U4 · एज टेलीकॉम लिंक',
        badge: 'OFC से 5G टावर कनेक्शन',
        title: '5G टावर बेसबैंड ASIC और GaN RF एम्पलीफायर',
        summary: 'डेटा सेंटर से सीधे जमीन के नीचे आने वाले OFC फाइबर को पास के 5G टावर से जोड़कर मोबाइल यूजर्स तक अल्ट्रा-फास्ट रेडियो तरंगें भेजता है।',
        points: [
          ['यह क्या है', '5G मोबाइल टावर में लगा विशेष बेसबैंड प्रोसेसर और GaN RF पावर एम्पलीफायर जो ऑप्टिकल डेटा को वायरलेस सिग्नल में बदलता है।'],
          ['सर्किट कैसे काम करता है', 'आसमानी (Cyan) रंग की अंडरग्राउंड OFC लाइन डेटा सेंटर से निकलकर टावर तक जाती है और OFDM मॉड्यूलेशन के जरिए 28 GHz 5G तरंगें छोड़ती है।'],
          ['यह क्यों ज़रूरी है', 'मल्टी-एक्सेस एज कंप्यूटिंग (MEC) की मदद से मोबाइल और स्मार्ट उपकरणों को 1 मिलीसेकंड से भी कम समय में डेटा मिलता है।'],
        ],
        architectureNotes: [
          'PTP सिंक्रोनाइजेशन टावर और डेटा सेंटर की घड़ी को सटीक मिलाकर रखता है।',
          'GaN RF एम्पलीफायर कम बिजली में दूर तक साफ 5G सिग्नल भेजता है।',
          'बीमफॉर्मिंग तकनीक सिग्नल को सीधे सक्रिय मोबाइल यूजर की तरफ मोड़ती है।',
        ],
      },
      or: {
        tag: 'ମଡ୍ୟୁଲ୍ U4 · ଏଜ୍ ଟେଲିକମ୍ ଲିଙ୍କ୍',
        badge: 'OFC ରୁ 5G ଟାୱାର୍ କନେକ୍ସନ୍',
        title: '5G ଟାୱାର୍ ବେସବ୍ୟାଣ୍ଡ ASIC ଏବଂ GaN RF ଆମ୍ପ୍ଲିଫାୟର୍',
        summary: 'ଡାଟା ସେଣ୍ଟରର OFC ଫାଇବର୍ କୁ ସିଧାସଳଖ ପାଖରେ ଥିବା 5G ଟାୱାର୍ ସହିତ ଯୋଡ଼ି ମୋବାଇଲ୍ ଫୋନ୍ ପାଇଁ ଦ୍ରୁତ 5G ତରଙ୍ଗ ପ୍ରସାରଣ କରେ।',
        points: [
          ['ଏହା କଣ ଅଟେ', 'ନିକଟସ୍ଥ 5G ମୋବାଇଲ୍ ଟାୱାର୍ ଭିତରେ ଥିବା ବେସବ୍ୟାଣ୍ଡ ଚିପ୍ ଏବଂ GaN RF ପାୱାର୍ ଆମ୍ପ୍ଲିଫାୟର୍।'],
          ['ସର୍କିଟ୍ କିପରି କାମ କରେ', 'ଆକାଶୀ (Cyan) ରଙ୍ଗର ଅଣ୍ଡରଗ୍ରାଉଣ୍ଡ OFC ଲାଇନ୍ ଆଲୋକ ତରଙ୍ଗ ଆଣି OFDM ମାଧ୍ୟମରେ 28 GHz 5G ରେଡିଓ ତରଙ୍ଗରେ ପରିଣତ କରେ।'],
          ['ଏହା କାହିଁକି ଗୁରୁତ୍ୱପୂର୍ଣ୍ଣ', 'ଏହାଦ୍ୱାରା ମୋବାଇଲ୍ ୟୁଜର୍ ଏବଂ ସ୍ମାର୍ଟ ଡିଭାଇସ୍ ଗୁଡ଼ିକୁ ଅତି କମ୍ ଲେଟେନ୍ସି (< 1 ms) ରେ ସିଧାସଳଖ ଡାଟା ସେଣ୍ଟରରୁ ସ୍ପିଡ୍ ମିଳେ।'],
        ],
        architectureNotes: [
          'PTP 1588v2 ଟାଇମିଂ ଟାୱାର୍ ଓ ଡାଟା ସେଣ୍ଟରକୁ ସଠିକ୍ ଭାବରେ ସିଙ୍କ୍ ରଖେ।',
          'GaN RF ଆମ୍ପ୍ଲିଫାୟର୍ କମ୍ ବିଦ୍ୟୁତ୍ ରେ ଶକ୍ତିଶାଳୀ ସିଗ୍ନାଲ୍ ପଠାଏ।',
          'ବିମଫର୍ମିଂ ଟେକ୍ନୋଲୋଜି ସିଧାସଳଖ ୟୁଜର୍ ଆଡ଼କୁ 5G ତରଙ୍ଗ ପ୍ରେରଣ କରେ।',
        ],
      },
    },
  },
  {
    id: 'sat',
    designator: 'U5',
    shortName: 'Satellite RF Amp',
    fullName: 'Satellite Modem & Ka-Band RF Amp',
    subtitle: 'GaN Uplink · LEO Space Failover',
    partNumber: 'SAT-KA-GAN-190W',
    processNode: 'GaN-on-SiC RF',
    formFactor: 'BUC / Phased Array',
    hostInterface: 'Ka-Band 29.5 GHz TX',
    firmwareRev: 'v2.11.0-leo',
    bayLocation: 'ROOFTOP · DISH 01',
    primaryColor: '#F59E0B',
    primaryDomain: 'sat',
    connectedTraces: ['vrm', 'ofc', 'sat'],
    medium: 'Ka-Band Satellite RF',
    bandwidth: '2.5 Gbps Failover',
    latency: '25 ms LEO Orbit',
    tdpWatts: 190,
    tjMaxC: 100,
    nominalTempC: 79.4,
    nominalWatts: 155,
    inspectorMetrics: {
      tempLabel: 'PA Junction Temp',
      powerLabel: 'Uplink RF Power',
      qualityLabel: 'Sat Link Margin',
      qualityValue: '11.6 dB',
      qualitySub: 'Eb/N0 14.2 · Ka',
      lanesLabel: 'Orbit Track',
      lanesValue: 'LEO LOCK',
      lanesSub: 'AZ 142° · EL 58°',
    },
    pinoutSubtitle: 'Core router optical failover feed and high-linearity Ka-Band parabolic dish output',
    pinoutPorts: [
      { side: 'left', label: 'DC_48V_PA_RAIL', domain: 'vrm', dashed: true },
      { side: 'left', label: 'CORE_FAILOVER_IF', domain: 'ofc' },
      { side: 'right', label: 'KA_BAND_TX_29G5', domain: 'sat' },
      { side: 'right', label: 'LEO_TRACK_CONTROL', domain: 'sat', dashed: true },
    ],
    registers: [
      { domain: 'sat', domainLabel: 'Satellite RF', pinBus: 'KA_TX_EIRP', nominalSpec: '+68 dBW', liveReading: '11.6 dB Margin · STANDBY', faultReading: '13.2 dB · ACTIVE FAILOVER' },
      { domain: 'sat', domainLabel: 'Satellite RF', pinBus: 'MODEM_DVBS2X', nominalSpec: 'Eb/N0 ≥ 10 dB', liveReading: '14.2 dB · LOCKED' },
      { domain: 'vrm', domainLabel: 'VRM Power', pinBus: 'GAN_DRAIN_V', nominalSpec: '28–48 V', liveReading: '48.1 V · 3.2 A' },
    ],
    initialLogs: [
      '[07:48:09] U5 Ka-Band satellite modem locked onto LEO orbital pass',
      '[07:48:13] Hot-standby failover ready (11.6 dB rain-fade margin)',
    ],
    videoLink: { tab: 'drone', timestamp: 5.5 },
    essay: {
      en: {
        tag: 'Module U5 · Space Redundancy',
        badge: 'Non-Terrestrial Failover',
        title: 'Satellite Modem & Ka-Band GaN RF Amplifier',
        summary: 'Beams core router packets upward to orbiting LEO satellites, keeping the data center online even during catastrophic terrestrial fiber cuts.',
        points: [
          ['What it is', 'A high-linearity GaN-on-SiC RF Power Amplifier and DVB-S2X satellite modem connected to the rooftop parabolic dish.'],
          ['How the circuit works', 'Gold failover traces route packets from the core router into the modem, upconvert them to 29.5 GHz Ka-Band microwaves, and beam them skyward to Low-Earth Orbit.'],
          ['Why it matters', 'Guarantees 100% uptime—if an underground or subsea optical fiber cable is severed, traffic automatically fails over via space.'],
        ],
        architectureNotes: [
          'Automatic BGP route dampening promotes the satellite dish to primary path within milliseconds of an OFC LOS event.',
          'GaN-on-SiC solid-state amplifier achieves high linear power with generous 11.6 dB rain-fade margin.',
          'Electronic azimuth/elevation tracking locks continuously across sequential LEO orbital handoffs.',
        ],
      },
      hi: {
        tag: 'मॉड्यूल U5 · स्पेस बैकअप लिंक',
        badge: 'सैटेलाइट रेडंडेंसी सिस्टम',
        title: 'सैटेलाइट मॉडेम और Ka-Band GaN RF एम्पलीफायर',
        summary: 'ज़मीन के नीचे की ऑप्टिकल फाइबर कटने पर कोर राउटर के डेटा को रेडियो तरंगों के रूप में सीधे अंतरिक्ष के LEO सैटेलाइट तक भेजता है।',
        points: [
          ['यह क्या है', 'छत पर लगी पैराबोलिक डिश से जुड़ा एक हाई-पावर GaN-on-SiC RF एम्पलीफायर और सैटेलाइट मॉडेम सिस्टम।'],
          ['सर्किट कैसे काम करता है', 'सुनहरी (Gold) बैकअप लाइनें कोर राउटर से डेटा लेकर उन्हें 29.5 GHz Ka-Band तरंगों में बदलकर सीधे सैटेलाइट की ओर बीम करती हैं।'],
          ['यह क्यों ज़रूरी है', 'अगर कभी बाढ़ या खुदाई में अंडरग्राउंड OFC केबल कट जाए, तब भी डेटा सेंटर पूरी दुनिया से ऑनलाइन जुड़ा रहता है।'],
        ],
        architectureNotes: [
          'OFC लाइन कटते ही कुछ ही मिलीसेकंड में ट्रैफिक अपने-आप सैटेलाइट लिंक पर शिफ्ट हो जाता है।',
          'खराब मौसम या बारिश (Rain-Fade) में भी 11.6 dB का मजबूत लिंक मार्जिन बना रहता है।',
          'ऑटो-ट्रैकिंग सिस्टम एक सैटेलाइट से दूसरे LEO सैटेलाइट पर बिना टूटे कनेक्शन बदलता है।',
        ],
      },
      or: {
        tag: 'ମଡ୍ୟୁଲ୍ U5 · ସ୍ପେସ୍ ବ୍ୟାକଅପ୍ ଲିଙ୍କ୍',
        badge: 'ସାଟେଲାଇଟ୍ ରିଡଣ୍ଡାନ୍ସି ସିଷ୍ଟମ୍',
        title: 'ସାଟେଲାଇଟ୍ ମୋଡେମ୍ ଏବଂ Ka-Band GaN RF ଆମ୍ପ୍ଲିଫାୟର୍',
        summary: 'ମାଟି ତଳ OFC ଫାଇବର୍ କଟିଗଲେ ମଧ୍ୟ କୋର୍ ରାଉଟର୍ ର ଡାଟାକୁ ରେଡିଓ ତରଙ୍ଗରେ ବଦଳାଇ ମହାକାଶର LEO ସାଟେଲାଇଟ୍ କୁ ପଠାଏ।',
        points: [
          ['ଏହା କଣ ଅଟେ', 'ଛାତ ଉପରେ ଥିବା ପାରାବୋଲିକ୍ ଡିସ୍ ସହିତ ଯୋଡ଼ାଯାଇଥିବା ଏକ ଶକ୍ତିଶାଳୀ GaN RF ଆମ୍ପ୍ଲିଫାୟର୍ ଏବଂ ସାଟେଲାଇଟ୍ ମୋଡେମ୍।'],
          ['ସର୍କିଟ୍ କିପରି କାମ କରେ', 'ସୁନେଲି (Gold) ଲାଇନ୍ ରାଉଟର୍ ରୁ ଡାଟା ଆଣି 29.5 GHz Ka-Band ତରଙ୍ଗ ମାଧ୍ୟମରେ ସିଧାସଳଖ ସାଟେଲାଇଟ୍ କୁ ପଠାଏ।'],
          ['ଏହା କାହିଁକି ଗୁରୁତ୍ୱପୂର୍ଣ୍ଣ', 'ଯଦି କେବେ ଭୂତଳ OFC କେବୁଲ୍ ନଷ୍ଟ ହୁଏ, ତେବେ ସାଟେଲାଇଟ୍ ମାଧ୍ୟମରେ ଡାଟା ସେଣ୍ଟର ସବୁବେଳେ ଅନ୍‌ଲାଇନ୍ ରହିଥାଏ।'],
        ],
        architectureNotes: [
          'OFC କେବୁଲ୍ କଟିବା ମାତ୍ରେ ଟ୍ରାଫିକ୍ ସ୍ୱୟଂଚାଳିତ ଭାବରେ ସାଟେଲାଇଟ୍ ପଥକୁ ଚାଲିଯାଏ।',
          'ବର୍ଷା ଓ ଖରାପ ପାଗରେ ମଧ୍ୟ 11.6 dB ର ସ୍ଥିର ସିଗ୍ନାଲ୍ ମାର୍ଜିନ୍ ରଖେ।',
          'ସ୍ୱୟଂଚାଳିତ ଆଣ୍ଟେନା ଟ୍ରାକିଂ ଗୋଟିଏ ସାଟେଲାଇଟ୍ ରୁ ଅନ୍ୟ ସାଟେଲାଇଟ୍ କୁ ସଂଯୋଗ ଯୋଡ଼ି ରଖେ।',
        ],
      },
    },
  },
  {
    id: 'cooling',
    designator: 'U6',
    shortName: 'CDU Cooling',
    fullName: 'CDU & Liquid Cooling Controller',
    subtitle: 'Direct-to-Chip Cold-Plate Loop · Dual Variable-Speed Pumps',
    partNumber: 'CDU-CTL-400L',
    processNode: 'Industrial MCU · Isolated ADC',
    formFactor: '4U Rack Manifold Shelf (U11–U14)',
    hostInterface: 'I2C / Modbus / Redfish',
    firmwareRev: 'v2.4.1',
    bayLocation: '42U Rack · U11–U14 Coolant Unit',
    primaryColor: '#14B8A6',
    primaryDomain: 'cooling',
    connectedTraces: ['cooling', 'bmc', 'vrm'],
    medium: 'Dielectric / Treated Coolant',
    bandwidth: 'Up to 78% Heat Capture',
    latency: '10 Hz Loop Control',
    tdpWatts: 1100,
    tjMaxC: 60,
    nominalTempC: 28.4,
    nominalWatts: 540,
    inspectorMetrics: {
      tempLabel: 'Supply Temp',
      powerLabel: 'Pump Draw',
      qualityLabel: 'Flow Rate',
      qualityValue: '18.4 L/m',
      qualitySub: 'Closed Loop · ΔP 1.4 bar',
      lanesLabel: 'Leak Guard',
      lanesValue: 'Dry',
      lanesSub: 'Rope Sensors Armed',
    },
    pinoutSubtitle: 'Manifold Telemetry & Pump Drive',
    pinoutPorts: [
      { side: 'left', label: 'BMC I2C/PWM', domain: 'bmc' },
      { side: 'left', label: '48V PUMP BUS', domain: 'vrm' },
      { side: 'right', label: 'COLD-PLATE LOOP', domain: 'cooling' },
    ],
    registers: [
      { domain: 'cooling', domainLabel: 'Liquid Cooling', pinBus: 'SUPPLY_TEMP_C', nominalSpec: '18–32 °C', liveReading: '22.0 °C · NOM' },
      { domain: 'cooling', domainLabel: 'Liquid Cooling', pinBus: 'RETURN_TEMP_C', nominalSpec: '28–45 °C', liveReading: '31.4 °C · NOM' },
      { domain: 'bmc', domainLabel: 'BMC I2C', pinBus: 'PUMP_DUTY_PCT', nominalSpec: '30–100%', liveReading: '62% · SYNC' },
    ],
    initialLogs: [
      '[07:48:04] U6 CDU primary/secondary pumps balanced at 62% duty',
      '[07:48:11] Manifold leak-detection circuit nominal (0 faults)',
    ],
    videoLink: { tab: 'rack', timestamp: 2.0 },
    essay: {
      en: {
        tag: 'Module U6 · Thermal Management',
        badge: 'Rack Liquid Cooling',
        title: 'CDU & Direct-to-Chip Liquid Cooling Controller',
        summary: 'Moves waste heat out of high-density CPU and GPU cold-plates using a closed liquid loop, cutting reliance on high-speed fan airflow.',
        points: [
          ['What it is', 'A Coolant Distribution Unit (CDU) shelf containing redundant pumps, a plate heat exchanger, manifold valves, and leak-detection sensors.'],
          ['How the circuit works', 'Teal coolant lines connect the rack manifold to CPU/GPU cold-plates while the BMC coordinates pump speed and fan PWM over I2C.'],
          ['Why it matters', 'Liquid carries heat far more effectively than air, helping high-power AI racks stay below thermal limits with lower fan noise and power overhead.'],
        ],
        architectureNotes: [
          'Dual variable-speed pumps preserve circulation if one pump enters maintenance.',
          'In Hybrid mode, the liquid loop handles roughly half the rack heat load while front-to-back air cools memory, storage, and optics.',
          'Continuous differential-pressure and rope leak sensors signal immediate isolation alerts to the BMC.',
        ],
      },
      hi: {
        tag: 'मॉड्यूल U6 · थर्मल मैनेजमेंट',
        badge: 'रैक लिक्विड कूलिंग',
        title: 'CDU और डायरेक्ट-टू-चिप लिक्विड कूलिंग कंट्रोलर',
        summary: 'बंद लिक्विड लूप की मदद से हाई-डेंसिटी CPU और GPU कोल्ड-प्लेट की गर्मी बाहर निकालता है, जिससे तेज़ पंखों पर निर्भरता कम होती है।',
        points: [
          ['यह क्या है', 'एक कूलेंट डिस्ट्रीब्यूशन यूनिट (CDU) शेल्फ जिसमें दो पंप, हीट एक्सचेंजर, मैनिफोल्ड वाल्व और लीक-डिटेक्शन सेंसर होते हैं।'],
          ['सर्किट कैसे काम करता है', 'टील (Teal) कूलिंग लाइनें रैक मैनिफोल्ड को CPU/GPU कोल्ड-प्लेट से जोड़ती हैं, और BMC I2C के ज़रिए पंप व फैन की गति नियंत्रित करता है।'],
          ['यह क्यों ज़रूरी है', 'हवा की तुलना में लिक्विड बहुत तेज़ी से गर्मी हटाता है, जिससे भारी AI रैक सुरक्षित तापमान और कम बिजली खर्च में चलते हैं।'],
        ],
        architectureNotes: [
          'डुअल वैरिएबल-स्पीड पंप एक पंप के बंद होने पर भी सर्कुलेशन बनाए रखते हैं।',
          'हाइब्रिड मोड में लिक्विड लूप लगभग आधी गर्मी निकालता है और बाकी हिस्सा हवा से ठंडा होता है।',
          'लीक-डिटेक्शन और प्रेशर सेंसर तुरंत BMC को अलर्ट भेजते हैं।',
        ],
      },
      or: {
        tag: 'ମଡ୍ୟୁଲ୍ U6 · ଥର୍ମାଲ୍ ମ୍ୟାନେଜମେଣ୍ଟ୍',
        badge: 'ର୍ୟାକ୍ ଲିକ୍ୱିଡ୍ କୁଲିଂ',
        title: 'CDU ଏବଂ ଡାଇରେକ୍ଟ-ଟୁ-ଚିପ୍ ଲିକ୍ୱିଡ୍ କୁଲିଂ କଣ୍ଟ୍ରୋଲର୍',
        summary: 'ବନ୍ଦ ଲିକ୍ୱିଡ୍ ଲୁପ୍ ଦ୍ୱାରା CPU ଓ GPU କୋଲ୍ଡ-ପ୍ଲେଟ୍ ର ଗରମକୁ ବାହାର କରିଦିଏ, ଯାହା ଫଳରେ ଫ୍ୟାନ୍ ଉପରେ ଚାପ କମିଯାଏ।',
        points: [
          ['ଏହା କଣ ଅଟେ', 'ଏକ କୁଲାଣ୍ଟ୍ ଡିଷ୍ଟ୍ରିବ୍ୟୁସନ୍ ୟୁନିଟ୍ (CDU) ସେଲ୍ଫ୍, ଯେଉଁଥିରେ ଡୁଆଲ୍ ପମ୍ପ୍, ହିଟ୍ ଏକ୍ସଚେଞ୍ଜର୍ ଏବଂ ଲିକ୍-ଡିଟେକ୍ସନ୍ ସେନ୍ସର୍ ଥାଏ।'],
          ['ସର୍କିଟ୍ କିପରି କାମ କରେ', 'ଟିଲ୍ (Teal) କୁଲିଂ ପାଇପ୍ CPU/GPU କୋଲ୍ଡ-ପ୍ଲେଟ୍ ସହିତ ଯୋଡ଼ାଯାଏ ଏବଂ BMC ପମ୍ପ୍ ଓ ଫ୍ୟାନ୍ ଗତିକୁ ନିୟନ୍ତ୍ରଣ କରେ।'],
          ['ଏହା କାହିଁକି ଗୁରୁତ୍ୱପୂର୍ଣ୍ଣ', 'ବାୟୁ ଅପେକ୍ଷା ତରଳ ପଦାର୍ଥ ବହୁତ ଶୀଘ୍ର ଗରମ ଶୋଷଣ କରେ, ତେଣୁ ଉଚ୍ଚ-ଶକ୍ତି AI ର୍ୟାକ୍ ସୁରକ୍ଷିତ ତାପମାତ୍ରାରେ କାମ କରେ।'],
        ],
        architectureNotes: [
          'ଗୋଟିଏ ପମ୍ପ୍ ବନ୍ଦ ହେଲେ ମଧ୍ୟ ଦ୍ୱିତୀୟ ପମ୍ପ୍ କୁଲିଂ ଜାରି ରଖେ।',
          'ହାଇବ୍ରିଡ୍ ମୋଡ୍ ରେ ଲିକ୍ୱିଡ୍ ଲୁପ୍ ଅଧା ଗରମ ବାହାର କରେ ଓ ବାକି ବାୟୁ ପ୍ରବାହ ଦ୍ୱାରା ଥଣ୍ଡା ହୁଏ।',
          'ଲିକ୍ ଓ ପ୍ରେସର୍ ସେନ୍ସର୍ ତୁରନ୍ତ BMC କୁ ସତର୍କ ସୂଚନା ପଠାଏ।',
        ],
      },
    },
  },
];

export const MODULE_MAP: Record<ModuleId, ModuleInfo> = MODULES.reduce(
  (acc, mod) => {
    acc[mod.id] = mod;
    return acc;
  },
  {} as Record<ModuleId, ModuleInfo>
);

export interface FaultScenario {
  id: FaultId;
  label: string;
  statusText: string;
  statusTone: 'nominal' | 'error' | 'warning' | 'info';
  vrm: [string, string];
  ofc: [string, string];
  g5: [string, string];
  sat: [string, string];
  totalWattsLabel: string;
  avgTempLabel: string;
  dimTrace: TraceDomain | null;
  thermalOverrides: Record<ModuleId, { temp: number; watts: number; pct: number }>;
}

export const FAULT_SCENARIOS: Record<FaultId, FaultScenario> = {
  nominal: {
    id: 'nominal',
    label: 'Nominal',
    statusText: '6/6 Locked',
    statusTone: 'nominal',
    vrm: ['48.12 V', '1,420 W · 14 mVpp'],
    ofc: ['34.8 dB', 'BER 1.2e-6 · 800G'],
    g5: ['28.4 dB', 'EVM 2.1% · 28 GHz'],
    sat: ['11.6 dB', 'Eb/N0 14.2 · Ka'],
    totalWattsLabel: '1,420 W Total',
    avgTempLabel: '63.4 °C Avg Die · Airflow 68 CFM',
    dimTrace: null,
    thermalOverrides: {
      vrm: { temp: 54.6, watts: 58, pct: 61 },
      cpu: { temp: 74.2, watts: 832, pct: 76 },
      bmc: { temp: 41.8, watts: 18, pct: 36 },
      optical: { temp: 68.5, watts: 165, pct: 72 },
      tower: { temp: 62.1, watts: 192, pct: 66 },
      sat: { temp: 79.4, watts: 155, pct: 81 },
      cooling: { temp: 28.4, watts: 540, pct: 48 },
    },
  },
  'vrm-droop': {
    id: 'vrm-droop',
    label: 'VRM Droop',
    statusText: '5/6 Locked · VRM Undervolt',
    statusTone: 'error',
    vrm: ['44.80 V', '1,680 W · 86 mVpp'],
    ofc: ['34.4 dB', 'BER 2.4e-6 · 800G'],
    g5: ['27.9 dB', 'EVM 2.4% · 28 GHz'],
    sat: ['11.4 dB', 'Eb/N0 13.9 · Ka'],
    totalWattsLabel: '1,680 W Total',
    avgTempLabel: '72.1 °C Avg Die · Airflow 94 CFM',
    dimTrace: 'vrm',
    thermalOverrides: {
      vrm: { temp: 88.2, watts: 92, pct: 97 },
      cpu: { temp: 86.4, watts: 1002, pct: 91 },
      bmc: { temp: 44.2, watts: 22, pct: 48 },
      optical: { temp: 72.1, watts: 176, pct: 79 },
      tower: { temp: 68.9, watts: 218, pct: 78 },
      sat: { temp: 77.4, watts: 170, pct: 84 },
      cooling: { temp: 33.6, watts: 720, pct: 68 },
    },
  },
  'ofc-cut': {
    id: 'ofc-cut',
    label: 'OFC Fiber Cut',
    statusText: '5/6 Locked · Sat Failover',
    statusTone: 'warning',
    vrm: ['48.10 V', '1,390 W · 14 mVpp'],
    ofc: ['12.1 dB', 'LOS · Trunk Cut'],
    g5: ['26.8 dB', 'EVM 2.9% · Rerouted'],
    sat: ['13.2 dB', 'Active Failover · Ka'],
    totalWattsLabel: '1,390 W Total',
    avgTempLabel: '64.3 °C Avg Die · Airflow 72 CFM',
    dimTrace: 'ofc',
    thermalOverrides: {
      vrm: { temp: 53.9, watts: 56, pct: 59 },
      cpu: { temp: 72.8, watts: 804, pct: 73 },
      bmc: { temp: 42.0, watts: 19, pct: 38 },
      optical: { temp: 58.4, watts: 110, pct: 52 },
      tower: { temp: 64.5, watts: 215, pct: 74 },
      sat: { temp: 92.8, watts: 186, pct: 95 },
      cooling: { temp: 29.1, watts: 560, pct: 50 },
    },
  },
  '5g-jam': {
    id: '5g-jam',
    label: '5G Interference',
    statusText: '5/6 Locked · 5G Degraded',
    statusTone: 'info',
    vrm: ['48.11 V', '1,410 W · 15 mVpp'],
    ofc: ['34.7 dB', 'BER 1.3e-6 · 800G'],
    g5: ['9.4 dB', 'EVM 14.8% · Jammed'],
    sat: ['11.8 dB', 'Eb/N0 14.4 · Ka'],
    totalWattsLabel: '1,410 W Total',
    avgTempLabel: '65.5 °C Avg Die · Airflow 76 CFM',
    dimTrace: '5g',
    thermalOverrides: {
      vrm: { temp: 54.4, watts: 57, pct: 60 },
      cpu: { temp: 73.6, watts: 818, pct: 74 },
      bmc: { temp: 42.1, watts: 18, pct: 36 },
      optical: { temp: 68.9, watts: 167, pct: 73 },
      tower: { temp: 81.8, watts: 240, pct: 92 },
      sat: { temp: 75.6, watts: 110, pct: 60 },
      cooling: { temp: 29.8, watts: 590, pct: 52 },
    },
  },
};

export type RoutingPathId = 'ofc-primary' | '5g-backhaul' | 'sat-failover';

export interface RoutingHop {
  step: string;
  role: string;
  name: string;
  spec: string;
  latency: string;
  color: string;
}

export const ROUTING_PATHS: Record<
  RoutingPathId,
  {
    label: string;
    color: string;
    hops: RoutingHop[];
  }
> = {
  'ofc-primary': {
    label: 'Primary OFC Path',
    color: '#3B82F6',
    hops: [
      { step: 'Hop 01', role: 'Ingress', name: 'U1 / U2 Compute', spec: 'PCIe Gen5 ×16 · 64 GB/s', latency: '0.02 ms · Active', color: '#A3E635' },
      { step: 'Hop 02', role: 'Egress DSP', name: 'U3 Optical DSP', spec: '8×100G PAM4 Coherent', latency: '0.14 ms · Active', color: '#3B82F6' },
      { step: 'Hop 03', role: 'Metro Ring', name: 'DWDM Fiber Span', spec: '800G ZR+ · OSNR 34.8 dB', latency: '1.12 ms · Active', color: '#3B82F6' },
      { step: 'Hop 04', role: 'Peering', name: 'Core IXP-01 POP', spec: 'BGP Anycast · 0% Loss', latency: '1.84 ms RTT', color: '#3B82F6' },
    ],
  },
  '5g-backhaul': {
    label: '5G Tower Backhaul',
    color: '#06B6D4',
    hops: [
      { step: 'Hop 01', role: 'Ingress', name: 'U1 / U2 Compute', spec: 'PCIe Gen5 ×16 · MEC Slice', latency: '0.02 ms · Active', color: '#A3E635' },
      { step: 'Hop 02', role: 'Optical PHY', name: 'U3 Optical DSP', spec: '25G eCPRI Fronthaul', latency: '0.16 ms · Active', color: '#3B82F6' },
      { step: 'Hop 03', role: 'Radio Unit', name: 'U4 5G Baseband', spec: '64T64R · 28 GHz mmWave', latency: '0.48 ms · Active', color: '#06B6D4' },
      { step: 'Hop 04', role: 'Air Interface', name: 'Tower-14 Sector A', spec: 'EVM 2.1% · 28.4 dB SNR', latency: '0.92 ms RTT', color: '#06B6D4' },
    ],
  },
  'sat-failover': {
    label: 'Ka-Band Sat Failover',
    color: '#F59E0B',
    hops: [
      { step: 'Hop 01', role: 'Ingress', name: 'U1 / U2 Compute', spec: 'Core Router Failover VRF', latency: '0.03 ms · Active', color: '#A3E635' },
      { step: 'Hop 02', role: 'IF Handoff', name: 'U3 Optical DSP', spec: 'DVB-S2X Carrier Feed', latency: '0.20 ms · Active', color: '#3B82F6' },
      { step: 'Hop 03', role: 'RF Dish', name: 'U5 Ka-Band Amp', spec: 'GaN-on-SiC · 11.6 dB Margin', latency: '1.40 ms · Standby', color: '#F59E0B' },
      { step: 'Hop 04', role: 'Orbital Relay', name: 'LEO Constellation', spec: '29.5 GHz TX · Auto-Track', latency: '25.4 ms RTT', color: '#F59E0B' },
    ],
  },
};
