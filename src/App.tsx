import { useMemo, useState } from 'react';
import {
  Activity, ArrowUpRight, Cable, Cpu, Globe2, Languages,
  Network, RadioTower, Satellite, Server, ShieldCheck, Thermometer,
} from 'lucide-react';
import { MODULES, type Language, type ModuleId, type VideoTabId } from './data/circuitData';
import { CircuitSchematic } from './components/CircuitSchematic';
import { VideoWalkthrough } from './components/VideoWalkthrough';
import { EngineeringEssayCard } from './components/EngineeringEssayCard';
import { RackSimulationPanel } from './components/RackSimulationPanel';
import { Rack3DCockpit } from './components/Rack3DCockpit';

const LANGUAGES: { id: Language; label: string }[] = [
  { id: 'en', label: 'EN' },
  { id: 'hi', label: 'हिं' },
  { id: 'or', label: 'ଓଡ଼ି' },
];

const JOURNEY = [
  { label: 'Rack systems', detail: '42U compute', icon: Server, color: '#60A5FA', module: 'cpu' as ModuleId },
  { label: 'Silicon', detail: 'CPU · GPU · power', icon: Cpu, color: '#A78BFA', module: 'vrm' as ModuleId },
  { label: 'Optical transport', detail: '800G fiber', icon: Cable, color: '#34D399', module: 'optical' as ModuleId },
  { label: '5G edge', detail: 'eCPRI · mmWave', icon: RadioTower, color: '#22D3EE', module: 'tower' as ModuleId },
  { label: 'LEO network', detail: 'Ka-band link', icon: Satellite, color: '#FBBF24', module: 'sat' as ModuleId },
];

export default function App() {
  const [language, setLanguage] = useState<Language>('en');
  const [selectedModule, setSelectedModule] = useState<ModuleId>('optical');
  const [videoTab, setVideoTab] = useState<VideoTabId>('rack');
  const activeModule = useMemo(
    () => MODULES.find((module) => module.id === selectedModule) ?? MODULES[0],
    [selectedModule],
  );

  return (
    <div className="app-shell min-h-screen text-slate-100">
      <header className="topbar sticky top-0 z-30">
        <div className="mx-auto flex max-w-[1800px] items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8">
          <div className="flex min-w-0 items-center gap-3">
            <div className="brand-mark"><Network size={20} /></div>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <p className="truncate text-sm font-bold tracking-wide text-white sm:text-base">RACK<span className="text-cyan-300">→</span>EDGE</p>
                <span className="hidden rounded border border-cyan-400/30 bg-cyan-400/10 px-1.5 py-0.5 font-mono text-[9px] font-semibold tracking-widest text-cyan-200 sm:inline">DIGITAL TWIN / 02</span>
              </div>
              <p className="hidden text-[10px] tracking-[0.18em] text-slate-500 sm:block">INFRASTRUCTURE SYSTEMS WALKTHROUGH</p>
            </div>
          </div>
          <div className="flex items-center gap-2 sm:gap-4">
            <div className="hidden items-center gap-2 rounded-full border border-emerald-400/20 bg-emerald-400/5 px-3 py-1.5 sm:flex">
              <span className="status-dot" /><span className="font-mono text-[10px] tracking-wider text-emerald-300">CLIENT-SIDE DEMO</span>
            </div>
            <div className="flex items-center gap-1 rounded-lg border border-white/10 bg-white/[0.04] p-1" role="group" aria-label="Select essay language">
              <Languages size={14} className="mx-1 text-slate-500" />
              {LANGUAGES.map((item) => (
                <button key={item.id} type="button" aria-pressed={language === item.id}
                  onClick={() => setLanguage(item.id)}
                  className={`rounded-md px-2 py-1 text-[11px] font-semibold transition ${language === item.id ? 'bg-cyan-300 text-slate-950' : 'text-slate-400 hover:bg-white/10 hover:text-white'}`}>
                  {item.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-[1800px] px-3 py-5 sm:px-6 sm:py-7 lg:px-8">
        <section className="mb-6 flex flex-col justify-between gap-4 xl:flex-row xl:items-end">
          <div>
            <div className="mb-2 flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.24em] text-cyan-300">
              <span className="h-px w-6 bg-cyan-400" /> End-to-end infrastructure
            </div>
            <h1 className="max-w-3xl text-2xl font-semibold tracking-tight text-white sm:text-3xl lg:text-4xl">From compute rack to the connected edge.</h1>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-400">Explore how power, compute, optical transport and wireless links work together across a distributed infrastructure stack.</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <div className="metric-chip"><Activity size={14} className="text-emerald-300" /><span>Signal paths</span><strong>INTERACTIVE</strong></div>
            <div className="metric-chip"><ShieldCheck size={14} className="text-cyan-300" /><span>Data mode</span><strong>STATIC DEMO</strong></div>
          </div>
        </section>

        <section className="journey-panel mb-5" aria-label="Infrastructure journey">
          <div className="mb-3 flex items-center justify-between">
            <p className="section-kicker">01 / SYSTEM JOURNEY</p>
            <span className="font-mono text-[9px] tracking-wider text-slate-600">SELECT A STAGE TO INSPECT</span>
          </div>
          <div className="journey-track">
            {JOURNEY.map((item, index) => {
              const Icon = item.icon;
              const active = selectedModule === item.module;
              return (
                <div className="journey-step" key={item.label}>
                  <button type="button" onClick={() => setSelectedModule(item.module)} aria-pressed={active}
                    className={`journey-node ${active ? 'journey-node-active' : ''}`} style={{ '--node-color': item.color } as React.CSSProperties}>
                    <span className="journey-icon"><Icon size={17} /></span>
                    <span className="min-w-0 text-left"><span className="block text-xs font-semibold text-slate-200">{item.label}</span><span className="mt-0.5 block text-[10px] text-slate-500">{item.detail}</span></span>
                    {active && <ArrowUpRight size={14} className="ml-auto text-cyan-200" />}
                  </button>
                  {index < JOURNEY.length - 1 && <span className="journey-connector" aria-hidden="true"><span /></span>}
                </div>
              );
            })}
          </div>
        </section>

        <section className="mb-5 grid grid-cols-2 gap-3 xl:grid-cols-4">
          <div className="stat-card"><span className="stat-icon text-blue-300"><Server size={16} /></span><span className="stat-label">Infrastructure</span><strong>42U <small>RACK</small></strong><span className="stat-note">Compute + switching</span></div>
          <div className="stat-card"><span className="stat-icon text-violet-300"><Cpu size={16} /></span><span className="stat-label">Compute fabric</span><strong>PCIe <small>GEN 5</small></strong><span className="stat-note">CPU / GPU interconnect</span></div>
          <div className="stat-card"><span className="stat-icon text-emerald-300"><Cable size={16} /></span><span className="stat-label">Optical transport</span><strong>800G <small>OFC</small></strong><span className="stat-note">Illustrative link capacity</span></div>
          <div className="stat-card"><span className="stat-icon text-amber-300"><Globe2 size={16} /></span><span className="stat-label">Edge reach</span><strong>5G <small>+ LEO</small></strong><span className="stat-note">Terrestrial + non-terrestrial</span></div>
        </section>

        <Rack3DCockpit />
        <details className="rack3d-legacy">
          <summary>Open V2.1 rack, thermal, power and network simulation panels</summary>
          <RackSimulationPanel />
        </details>

        <div className="workspace-grid">
          <section className="workspace-main min-w-0">
            <div className="panel-heading">
              <div><p className="section-kicker">02 / SIGNAL ARCHITECTURE</p><h2>Interactive circuit map</h2></div>
              <span className="panel-index">SCHEMATIC · U0—U5</span>
            </div>
            <CircuitSchematic selectedModule={selectedModule} onSelectModule={setSelectedModule} />
            <div className="selected-strip">
              <div className="selected-orb" style={{ background: activeModule.primaryColor }} />
              <div className="min-w-0 flex-1"><p className="font-mono text-[9px] tracking-widest text-slate-500">{activeModule.designator} / ACTIVE MODULE</p><p className="truncate text-sm font-semibold text-slate-100">{activeModule.fullName}</p></div>
              <div className="hidden text-right sm:block"><p className="font-mono text-[9px] text-slate-500">SIGNAL MEDIUM</p><p className="text-xs text-slate-300">{activeModule.medium}</p></div>
              <div className="hidden text-right md:block"><p className="font-mono text-[9px] text-slate-500">PERFORMANCE</p><p className="text-xs text-slate-300">{activeModule.bandwidth}</p></div>
            </div>
          </section>

          <aside className="workspace-side min-w-0">
            <section className="panel-card overflow-hidden">
              <div className="panel-heading"><div><p className="section-kicker">03 / FIELD WALKTHROUGH</p><h2>Infrastructure view</h2></div><span className="panel-index">VIDEO</span></div>
              <VideoWalkthrough activeTab={videoTab} seekRequest={null} onTabChange={setVideoTab} onSelectModule={setSelectedModule} />
            </section>
            <section className="panel-card essay-panel">
              <div className="panel-heading"><div><p className="section-kicker">04 / ENGINEERING NOTES</p><h2>Component inspector</h2></div><span className="panel-index">DETAIL</span></div>
              <EngineeringEssayCard selectedModule={selectedModule} language={language} />
            </section>
          </aside>
        </div>

        <footer className="mt-6 flex flex-col justify-between gap-2 border-t border-white/[0.07] pt-4 text-[10px] text-slate-600 sm:flex-row sm:items-center">
          <span>RACK→EDGE DIGITAL TWIN · ENGINEERING EXPLORATION</span>
          <span className="flex items-center gap-2"><Thermometer size={12} /> Demonstration values are illustrative unless explicitly identified as measured.</span>
        </footer>
      </main>
    </div>
  );
}
