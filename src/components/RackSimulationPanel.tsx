import { useMemo, useState } from 'react';
import {
  Activity, AirVent, AlertTriangle, ArrowDown, Cable, Network, Power,
  RadioTower, Server, Shield, Zap,
} from 'lucide-react';

type RackItem = {
  id: string; top: number; bottom: number; label: string; detail: string;
  kind: string; watts: number; heat: number; color: string;
};
type DataMode = 'illustrative' | 'measured';

const RACK_ITEMS: RackItem[] = [
  { id:'patch', top:42, bottom:42, label:'PATCH / ODF', detail:'Fiber termination panel · LC/MPO', kind:'Network', watts:15, heat:15, color:'#64748b' },
  { id:'core', top:41, bottom:41, label:'CORE SWITCH', detail:'Spine switching · 400/800GbE', kind:'Network', watts:420, heat:420, color:'#38bdf8' },
  { id:'leaf', top:40, bottom:40, label:'LEAF SWITCH', detail:'Top-of-rack · 100/400GbE', kind:'Network', watts:280, heat:280, color:'#38bdf8' },
  { id:'gpu-a', top:39, bottom:36, label:'GPU COMPUTE A', detail:'4U accelerator server · illustrative', kind:'Compute', watts:9000, heat:9000, color:'#a78bfa' },
  { id:'gpu-b', top:35, bottom:32, label:'GPU COMPUTE B', detail:'4U accelerator server · illustrative', kind:'Compute', watts:9000, heat:9000, color:'#a78bfa' },
  { id:'cpu-a', top:31, bottom:28, label:'CPU COMPUTE', detail:'4U general-purpose server', kind:'Compute', watts:5200, heat:5200, color:'#818cf8' },
  { id:'storage-a', top:27, bottom:24, label:'NVMe STORAGE A', detail:'4U high-density storage', kind:'Storage', watts:2600, heat:2600, color:'#34d399' },
  { id:'storage-b', top:23, bottom:20, label:'NVMe STORAGE B', detail:'4U high-density storage', kind:'Storage', watts:2600, heat:2600, color:'#34d399' },
  { id:'mgmt', top:19, bottom:18, label:'MGMT / BMC', detail:'Out-of-band management shelf', kind:'Control', watts:350, heat:350, color:'#fb923c' },
  { id:'cooling', top:17, bottom:16, label:'COOLING MANIFOLD', detail:'CDU interface / liquid loop', kind:'Cooling', watts:180, heat:180, color:'#22d3ee' },
  { id:'ups', top:15, bottom:12, label:'UPS POWER SHELF', detail:'4U power conversion module', kind:'Power', watts:500, heat:500, color:'#fbbf24' },
  { id:'battery', top:11, bottom:8, label:'BATTERY MODULE', detail:'4U ride-through energy storage', kind:'Power', watts:120, heat:120, color:'#f59e0b' },
  { id:'pdu', top:7, bottom:4, label:'PDU / DISTRIBUTION', detail:'Rack branch circuits / metering', kind:'Power', watts:90, heat:90, color:'#f97316' },
  { id:'blank', top:3, bottom:1, label:'RESERVED / BLANKING', detail:'3U airflow management space', kind:'Reserved', watts:0, heat:0, color:'#475569' },
];

const U_HEIGHT = 13.7;
const rackY = (u: number) => 48 + (42 - u) * U_HEIGHT;

function ValueTag({ kind, children }: { kind: 'measured' | 'user-reported' | 'calculated' | 'illustrative'; children?: React.ReactNode }) {
  return <span className={`value-tag value-tag-${kind}`}>{children ?? kind.toUpperCase()}</span>;
}

export function RackSimulationPanel() {
  const [selectedItem, setSelectedItem] = useState('gpu-a');
  const [fanRpm, setFanRpm] = useState(7200);
  const [itLoadKw, setItLoadKw] = useState(42);
  const [ambientC, setAmbientC] = useState(24);
  const [efficiency, setEfficiency] = useState(96);
  const [dataMode, setDataMode] = useState<DataMode>('illustrative');
  const [ambientEdited, setAmbientEdited] = useState(false);
  const [loadEdited, setLoadEdited] = useState(false);
  const [opticalHealthy, setOpticalHealthy] = useState(true);
  const [fiveGHealthy, setFiveGHealthy] = useState(true);
  const [leoAvailable, setLeoAvailable] = useState(true);

  const selected = RACK_ITEMS.find((item) => item.id === selectedItem) ?? RACK_ITEMS[0];
  const calculations = useMemo(() => {
    const airflowCfm = 6500 * fanRpm / 12000;
    const massFlowKgS = airflowCfm * 0.000471947 * 1.2;
    const heatKw = itLoadKw * 0.96;
    const deltaC = heatKw * 1000 / Math.max(1, massFlowKgS * 1005);
    const exhaustC = ambientC + deltaC;
    const inputKw = itLoadKw / Math.max(0.5, efficiency / 100);
    const lossKw = inputKw - itLoadKw;
    const current48A = inputKw * 1000 / 48;
    return { airflowCfm, heatKw, deltaC, exhaustC, inputKw, lossKw, current48A };
  }, [fanRpm, itLoadKw, ambientC, efficiency]);

  const route = opticalHealthy
    ? { name:'OPTICAL FIBER', detail:'Primary path active · 800G nominal link', latency:'2.4 ms', capacity:'800 Gbps', color:'#34d399', icon:Cable }
    : fiveGHealthy
      ? { name:'5G FRONTHAUL', detail:'Secondary terrestrial path selected', latency:'12 ms', capacity:'200 Gbps', color:'#22d3ee', icon:RadioTower }
      : leoAvailable
        ? { name:'LEO SATELLITE', detail:'Non-terrestrial backup selected', latency:'45 ms', capacity:'80 Gbps', color:'#fbbf24', icon:Network }
        : { name:'NO ROUTE AVAILABLE', detail:'All configured paths are unavailable', latency:'—', capacity:'0 Gbps', color:'#fb7185', icon:AlertTriangle };
  const RouteIcon = route.icon;
  const fanSpeed = Math.max(0.35, 2.8 / Math.max(0.1, fanRpm / 6000));

  return (
    <section className="rack-sim-panel mb-6" aria-label="42U rack, thermal, power and failover simulator">
      <div className="rack-sim-header">
        <div>
          <p className="section-kicker">05 / PHYSICAL INFRASTRUCTURE MODEL</p>
          <h2 className="mt-1 text-lg font-semibold text-white sm:text-xl">42U rack & systems simulator</h2>
          <p className="mt-1 max-w-3xl text-xs leading-5 text-slate-400">Explore equipment placement, model rack heat rejection, estimate power conversion and inject network failures.</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <span className="model-chip"><Server size={13}/> 19-INCH · 42U</span>
          <span className="model-chip"><Activity size={13}/> CLIENT-SIDE MODEL</span>
        </div>
      </div>

      <div className="data-mode-row">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-[10px] font-semibold uppercase tracking-widest text-slate-400">Input provenance</span>
          <button type="button" className={`mode-button ${dataMode === 'illustrative' ? 'mode-button-active' : ''}`} onClick={() => setDataMode('illustrative')}>Illustrative defaults</button>
          <button type="button" className={`mode-button ${dataMode === 'measured' ? 'mode-button-active' : ''}`} onClick={() => setDataMode('measured')}>Enter operator inputs</button>
        </div>
        <p className="text-[10px] text-slate-500">{dataMode === 'measured' ? (ambientEdited && loadEdited ? 'Both inputs USER-REPORTED · not independently verified' : 'Adjust each input to mark it USER-REPORTED') : 'Example assumptions · not live telemetry'}</p>
      </div>

      <div className="rack-sim-grid">
        <div className="rack-visual-card">
          <div className="mb-3 flex items-center justify-between gap-2">
            <div><p className="section-kicker">RACK FRONT ELEVATION</p><p className="mt-1 text-[10px] text-slate-500">Select a populated U-space to inspect equipment</p></div>
            <span className="font-mono text-[10px] text-slate-500">U42 ↑ / U01 ↓</span>
          </div>
          <div className="rack-svg-wrap">
            <svg viewBox="0 0 620 660" role="img" aria-label="Interactive front elevation of a 42 rack unit server cabinet">
              <defs>
                <linearGradient id="rackBody" x1="0" x2="1"><stop offset="0" stopColor="#0f1b2b"/><stop offset=".5" stopColor="#18283b"/><stop offset="1" stopColor="#0b1422"/></linearGradient>
                <linearGradient id="rackDoor" x1="0" x2="1"><stop offset="0" stopColor="#142235"/><stop offset="1" stopColor="#0b1422"/></linearGradient>
              </defs>
              <rect x="68" y="24" width="390" height="614" rx="12" fill="url(#rackBody)" stroke="#64748b" strokeWidth="2"/>
              <rect x="82" y="37" width="362" height="588" rx="5" fill="url(#rackDoor)" stroke="#334155"/>
              <rect x="96" y="42" width="18" height="575" rx="3" fill="#26384d"/>
              <rect x="418" y="42" width="18" height="575" rx="3" fill="#26384d"/>
              <g fill="#64748b">{Array.from({length:42},(_,i)=> <g key={i}><circle cx="105" cy={rackY(42-i)+6} r="1.5"/><circle cx="427" cy={rackY(42-i)+6} r="1.5"/></g>)}</g>
              {Array.from({length:42},(_,i)=>{
                const u=42-i; const item=RACK_ITEMS.find((entry)=>u<=entry.top && u>=entry.bottom);
                return <g key={u}>
                  <text x="88" y={rackY(u)+9} fill="#94a3b8" fontSize="8" textAnchor="end" fontFamily="monospace">{String(u).padStart(2,'0')}</text>
                  <rect x="119" y={rackY(u)} width="288" height={U_HEIGHT-1} fill={item ? '#101c2b' : '#0b1420'} stroke="#26384d" strokeWidth=".5"/>
                </g>;
              })}
              {RACK_ITEMS.map((item)=>{
                const h=(item.top-item.bottom+1)*U_HEIGHT-2;
                const y=rackY(item.top);
                const active=selectedItem===item.id;
                return <g key={item.id} onClick={()=>setSelectedItem(item.id)} onKeyDown={(e)=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();setSelectedItem(item.id);}}} tabIndex={0} role="button" aria-label={`Inspect ${item.label}, U${item.top} to U${item.bottom}`} style={{cursor:'pointer'}}>
                  <rect x="124" y={y+1} width="278" height={h} rx="3" fill={active ? '#1d3850' : '#152438'} stroke={active ? '#67e8f9' : item.color} strokeWidth={active ? 2 : 1} />
                  <rect x="130" y={y+4} width="4" height={Math.max(4,h-8)} rx="2" fill={item.color}/>
                  <rect x="140" y={y+5} width="30" height={Math.max(5,h-10)} rx="2" fill="#0a1220" stroke="#334155"/>
                  {Array.from({length:Math.max(1,Math.floor(h/9))},(_,i)=><circle key={i} cx={146+(i%2)*16} cy={y+10+Math.floor(i/2)*9} r="1.7" fill={item.color} opacity=".75"/>)}
                  <text x="181" y={y+Math.min(h/2+3,16)} fill="#e2e8f0" fontSize={h<20?7:9} fontWeight="600" fontFamily="sans-serif">{item.label}</text>
                  {h>29 && <text x="181" y={y+Math.min(h/2+15,29)} fill="#94a3b8" fontSize="7.5" fontFamily="monospace">{item.top===item.bottom ? '1U' : `${item.top-item.bottom+1}U`} · {item.kind.toUpperCase()}</text>}
                  <rect x="375" y={y+5} width="18" height={Math.max(5,h-10)} rx="2" fill="#0a1220" stroke="#334155"/>
                  {Array.from({length:Math.max(1,Math.floor(h/10))},(_,i)=><circle key={i} cx="384" cy={y+10+i*10} r="2" fill={active?'#67e8f9':'#475569'}/>)}
                  {active && <path d={`M408 ${y+h/2} l7 -5 v10 z`} fill="#67e8f9"/>}
                </g>;
              })}
              <rect x="32" y="55" width="25" height="554" rx="4" fill="#111c2a" stroke="#334155"/>
              <text x="45" y="333" fill="#64748b" fontSize="8" textAnchor="middle" transform="rotate(-90 45 333)" letterSpacing="2">VERTICAL PDU / 0U SIDE CHANNEL</text>
              <rect x="472" y="72" width="112" height="500" rx="8" fill="#0b1726" stroke="#334155"/>
              <text x="528" y="94" fill="#94a3b8" fontSize="9" textAnchor="middle" fontFamily="monospace">AIRFLOW PATH</text>
              <text x="528" y="111" fill="#64748b" fontSize="8" textAnchor="middle">FRONT → REAR</text>
              {[0,1,2,3,4,5].map((n)=><g key={n} className="airflow-stream" style={{animationDuration:`${fanSpeed}s`,animationDelay:`${n*.17}s`}}>
                <path d={`M486 ${160+n*58} H566`} stroke="#22d3ee" strokeWidth="2" strokeDasharray="7 7" fill="none"/>
                <path d={`M559 ${154+n*58} l8 6 -8 6`} stroke="#67e8f9" strokeWidth="1.5" fill="none"/>
              </g>)}
              <text x="528" y="535" fill="#22d3ee" fontSize="9" textAnchor="middle" fontFamily="monospace">{Math.round(calculations.airflowCfm)} CFM</text>
              <text x="528" y="549" fill="#64748b" fontSize="8" textAnchor="middle">CALCULATED</text>
              <rect x="68" y="644" width="390" height="7" rx="3" fill="#334155"/>
            </svg>
          </div>
          <div className="rack-selected">
            <span className="rack-selected-dot" style={{background:selected.color}}/>
            <div className="min-w-0 flex-1"><p className="font-mono text-[9px] tracking-widest text-slate-500">U{selected.top}–U{selected.bottom} / {selected.kind.toUpperCase()}</p><p className="truncate text-sm font-semibold text-slate-100">{selected.label}</p><p className="truncate text-[10px] text-slate-500">{selected.detail}</p></div>
            <div className="hidden text-right sm:block"><p className="font-mono text-[9px] text-slate-500">NAMEPLATE POWER</p><p className="text-xs text-slate-200">{selected.watts.toLocaleString()} W</p></div>
            <ValueTag kind="illustrative">MODEL DATA</ValueTag>
          </div>
          <div className="mt-3 flex flex-wrap gap-3 text-[9px] text-slate-500"><span>42 individual U positions</span><span>•</span><span>19-inch rack envelope</span><span>•</span><span>Equipment layout and nameplate watts are illustrative</span></div>
        </div>

        <div className="sim-controls-column">
          <article className="sim-card">
            <div className="sim-card-heading"><span className="sim-icon sim-icon-cyan"><AirVent size={16}/></span><div className="min-w-0 flex-1"><p className="section-kicker">THERMAL / AIRFLOW</p><h3>Rack heat rejection</h3></div><ValueTag kind="calculated"/></div>
            <div className="sim-control">
              <div className="flex items-center justify-between gap-2"><label htmlFor="fan-rpm">Cooling fan speed</label><strong>{fanRpm.toLocaleString()} <small>RPM</small></strong></div>
              <input id="fan-rpm" type="range" min="2400" max="12000" step="200" value={fanRpm} onChange={(e)=>setFanRpm(Number(e.target.value))} className="sim-range"/>
              <div className="flex justify-between text-[9px] text-slate-600"><span>2,400 RPM</span><span>12,000 RPM</span></div>
            </div>
            <div className="sim-control">
              <div className="flex items-center justify-between gap-2"><label htmlFor="ambient-temp">Room inlet temperature</label><strong>{ambientC.toFixed(1)} <small>°C</small></strong></div>
              <input id="ambient-temp" type="range" min="16" max="35" step=".5" value={ambientC} onChange={(e)=>{setAmbientC(Number(e.target.value));setAmbientEdited(true);}} className="sim-range"/>
              <div className="flex justify-between text-[9px] text-slate-600"><span>16°C</span><span>35°C</span></div>
              <ValueTag kind={dataMode==='measured' && ambientEdited ? 'user-reported' : 'illustrative'}/>{dataMode==='measured' && <span className="ml-2 text-[9px] text-slate-500">{ambientEdited ? 'Operator-entered · unverified' : 'Edit this control to enter a measured value'}</span>}
            </div>
            <div className="thermal-results">
              <div><span>Air volume</span><strong>{Math.round(calculations.airflowCfm).toLocaleString()} <small>CFM</small></strong><ValueTag kind="calculated"/></div>
              <div><span>Estimated exhaust</span><strong className={calculations.exhaustC>40?'text-rose-300':'text-cyan-200'}>{calculations.exhaustC.toFixed(1)} <small>°C</small></strong><ValueTag kind="calculated"/></div>
              <div><span>Air temperature rise</span><strong>{calculations.deltaC.toFixed(1)} <small>°C</small></strong><ValueTag kind="calculated"/></div>
            </div>
            <p className="formula-note">Simplified energy balance: ΔT = Q̇ / (ṁ · Cp), with 96% of IT load treated as heat. Assumes 6,500 CFM at 12,000 RPM, 1.2 kg/m³ air density and uniform airflow; bypass, recirculation and component hotspots are not resolved.</p>
          </article>

          <article className="sim-card">
            <div className="sim-card-heading"><span className="sim-icon sim-icon-amber"><Zap size={16}/></span><div className="min-w-0 flex-1"><p className="section-kicker">POWER / DC BUS</p><h3>Power-flow model</h3></div><ValueTag kind="calculated"/></div>
            <div className="sim-control">
              <div className="flex items-center justify-between gap-2"><label htmlFor="it-load">IT equipment load</label><strong>{itLoadKw.toFixed(1)} <small>kW</small></strong></div>
              <input id="it-load" type="range" min="5" max="80" step=".5" value={itLoadKw} onChange={(e)=>{setItLoadKw(Number(e.target.value));setLoadEdited(true);}} className="sim-range"/>
              <div className="flex justify-between text-[9px] text-slate-600"><span>5 kW</span><span>80 kW</span></div>
              <ValueTag kind={dataMode==='measured' && loadEdited ? 'user-reported' : 'illustrative'}/>{dataMode==='measured' && <span className="ml-2 text-[9px] text-slate-500">{loadEdited ? 'Operator-entered · unverified' : 'Edit this control to enter a measured value'}</span>}
            </div>
            <div className="sim-control">
              <div className="flex items-center justify-between gap-2"><label htmlFor="efficiency">Conversion efficiency</label><strong>{efficiency}%</strong></div>
              <input id="efficiency" type="range" min="88" max="99" step="1" value={efficiency} onChange={(e)=>setEfficiency(Number(e.target.value))} className="sim-range"/>
              <ValueTag kind="illustrative">ASSUMED EFFICIENCY</ValueTag>
            </div>
            <div className="power-flow">
              <div className="power-node"><Power size={14}/><span>AC input</span><strong>{calculations.inputKw.toFixed(1)} kW</strong></div>
              <div className="power-arrow"><ArrowDown size={14}/><span>{calculations.lossKw.toFixed(2)} kW loss</span></div>
              <div className="power-node power-node-active"><Server size={14}/><span>IT load</span><strong>{itLoadKw.toFixed(1)} kW</strong></div>
            </div>
            <div className="power-results">
              <div><span>48V bus current</span><strong>{Math.round(calculations.current48A).toLocaleString()} A</strong></div>
              <div><span>Conversion loss</span><strong>{calculations.lossKw.toFixed(2)} kW</strong></div>
              <div><span>Efficiency</span><strong>{efficiency}%</strong></div>
            </div>
            <p className="formula-note">Pinput = PIT / η. 48V current = Pinput / 48V. Efficiency is an assumed conversion parameter. Assumes steady-state DC-equivalent power; excludes UPS transient response, power factor and branch imbalance.</p>
          </article>
        </div>
      </div>

      <article className="sim-card failover-card">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div className="sim-card-heading mb-0"><span className="sim-icon sim-icon-violet"><Network size={16}/></span><div><p className="section-kicker">NETWORK / RESILIENCE</p><h3>Failover control plane</h3></div></div>
          <ValueTag kind="illustrative">FAULT INJECTION MODEL</ValueTag>
        </div>
        <div className="failover-layout">
          <div className="fault-controls">
            <label className="fault-toggle"><span><Cable size={15} className="text-emerald-300"/><span><strong>Optical fiber</strong><small>Primary · 800G nominal</small></span></span><input type="checkbox" checked={opticalHealthy} onChange={(e)=>setOpticalHealthy(e.target.checked)} /><i>{opticalHealthy?'UP':'CUT'}</i></label>
            <label className="fault-toggle"><span><RadioTower size={15} className="text-cyan-300"/><span><strong>5G fronthaul</strong><small>Secondary · terrestrial</small></span></span><input type="checkbox" checked={fiveGHealthy} onChange={(e)=>setFiveGHealthy(e.target.checked)} /><i>{fiveGHealthy?'UP':'DOWN'}</i></label>
            <label className="fault-toggle"><span><Network size={15} className="text-amber-300"/><span><strong>LEO satellite</strong><small>Backup · non-terrestrial</small></span></span><input type="checkbox" checked={leoAvailable} onChange={(e)=>setLeoAvailable(e.target.checked)} /><i>{leoAvailable?'READY':'OFF'}</i></label>
            <button type="button" className="reset-faults" onClick={()=>{setOpticalHealthy(true);setFiveGHealthy(true);setLeoAvailable(true);}}>Reset all links</button>
          </div>
          <div className="route-result" style={{'--route-color':route.color} as React.CSSProperties}>
            <div className="flex items-center gap-2"><span className="route-pulse"/><span className="font-mono text-[9px] tracking-[.18em] text-slate-400">SELECTED ROUTE</span></div>
            <div className="mt-2 flex items-center gap-3"><RouteIcon size={24} style={{color:route.color}}/><div><h4>{route.name}</h4><p>{route.detail}</p></div></div>
            <div className="mt-4 grid grid-cols-2 gap-3"><div><span>Illustrative latency</span><strong>{route.latency}</strong></div><div><span>Illustrative capacity</span><strong>{route.capacity}</strong></div></div>
            {!opticalHealthy && <p className="mt-3 flex items-center gap-1.5 text-[10px] text-amber-200"><AlertTriangle size={12}/> Primary optical link fault injected; routing to next available path.</p>}
            {!opticalHealthy && !fiveGHealthy && !leoAvailable && <p className="mt-3 text-xs font-semibold text-rose-300">Connectivity lost — no backup path remains.</p>}
          </div>
        </div>
        <p className="formula-note mt-3">Routing is a deterministic demonstration policy (optical → 5G → LEO), not a live routing protocol. Latency and capacity figures are illustrative assumptions, not measured service-level guarantees.</p>
      </article>

      <div className="provenance-legend">
        <span className="section-kicker">DATA PROVENANCE</span>
        <span><ValueTag kind="measured"/> instrument reading supplied by operator or connected sensor</span>
        <span><ValueTag kind="calculated"/> derived by the displayed model equations</span>
        <span><ValueTag kind="illustrative"/> design assumption / demonstration input</span>
      </div>
      <p className="model-disclaimer"><Shield size={12}/> No sensors, BMC, PDU, UPS or network equipment are connected. Values shown here are simulation outputs and user-entered assumptions only.</p>
    </section>
  );
}
