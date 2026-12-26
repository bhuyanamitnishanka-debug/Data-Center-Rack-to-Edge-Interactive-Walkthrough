import { useState } from 'react';
import { Cpu } from 'lucide-react';
import {
  type Language,
  type ModuleId,
  type VideoTabId,
} from './data/circuitData';
import { CircuitSchematic } from './components/CircuitSchematic';
import { VideoWalkthrough } from './components/VideoWalkthrough';
import { EngineeringEssayCard } from './components/EngineeringEssayCard';

const LANGUAGES: { id: Language; label: string }[] = [
  { id: 'en', label: 'English' },
  { id: 'hi', label: 'हिंदी' },
  { id: 'or', label: 'ଓଡ଼ିଆ' },
];

export default function App() {
  const [language, setLanguage] = useState<Language>('en');
  const [selectedModule, setSelectedModule] = useState<ModuleId>('optical');
  const [videoTab, setVideoTab] = useState<VideoTabId>('rack');

  return (
    <div className="min-h-screen bg-[#11131B] text-[#E1E2ED] flex flex-col">
      <div className="max-w-[1440px] w-full mx-auto px-4 sm:px-6 py-4 sm:py-5 flex flex-col gap-5 flex-1">
        {/* Clean Minimal Header */}
        <header className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-[#2E3240]">
          <div className="flex items-center gap-2.5 min-w-0">
            <Cpu className="w-5 h-5 text-[#B4C5FF] shrink-0" aria-hidden="true" />
            <h1 className="font-headline text-lg sm:text-xl font-semibold text-white tracking-tight truncate">
              Data Center Rack-to-Edge Walkthrough
            </h1>
          </div>

          <div
            role="group"
            aria-label="Select essay language"
            className="flex items-center p-1 rounded-lg bg-[#191B23] border border-[#2E3240] shrink-0"
          >
            {LANGUAGES.map((l) => {
              const active = language === l.id;
              return (
                <button
                  key={l.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setLanguage(l.id)}
                  className={`px-3 py-1 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                    active
                      ? 'bg-[#B4C5FF] text-[#002A78] font-semibold'
                      : 'text-[#9BA0B3] hover:text-white'
                  }`}
                >
                  {l.label}
                </button>
              );
            })}
          </div>
        </header>

        {/* Minimal 2-Panel Workspace: Circuit Left (~56%), Video & Essay Right (~44%) */}
        <main className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch flex-1">
          <div className="lg:col-span-7 flex flex-col">
            <CircuitSchematic
              selectedModule={selectedModule}
              onSelectModule={setSelectedModule}
            />
          </div>

          <aside className="lg:col-span-5 flex flex-col gap-5">
            <VideoWalkthrough
              activeTab={videoTab}
              seekRequest={null}
              onTabChange={setVideoTab}
              onSelectModule={setSelectedModule}
            />
            <EngineeringEssayCard
              selectedModule={selectedModule}
              language={language}
            />
          </aside>
        </main>
      </div>
    </div>
  );
}
