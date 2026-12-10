import { useState } from 'react';
import { ChatbotWidgetView } from './components/ChatbotWidgetView';
import { FullWorkspaceView } from './components/FullWorkspaceView';

type AppVersion = 'chatbot' | 'workspace';

function getInitialEmbedMode(): { embed: boolean; version: AppVersion } {
  const params = new URLSearchParams(window.location.search);
  const mode = params.get('mode');
  if (mode === 'chatbot') return { embed: true, version: 'chatbot' };
  if (mode === 'workspace') return { embed: true, version: 'workspace' };
  return { embed: false, version: 'chatbot' };
}

export default function App() {
  const [{ embed, version: initialVersion }] = useState(() => getInitialEmbedMode());
  const [version, setVersion] = useState<AppVersion>(initialVersion);

  if (embed) {
    return (
      <div className="flex h-[100dvh] w-full overflow-hidden">
        {version === 'chatbot' ? (
          <ChatbotWidgetView embedOnly />
        ) : (
          <FullWorkspaceView />
        )}
      </div>
    );
  }

  return (
    <div className="flex h-[100dvh] w-full flex-col overflow-hidden bg-[#f4f7fb]">
      {/* Lightweight version switcher so both the new Chatbot version and the full Workspace version stay accessible */}
      <div
        role="region"
        aria-label="Seletor de versão do Assistente HEAL"
        className="flex h-11 shrink-0 items-center justify-between gap-4 border-b border-[#dce4ee] bg-white px-4 sm:px-6"
      >
        <span className="text-[12px] font-medium text-[#556a84] truncate">
          Assistente HEAL <span aria-hidden="true">·</span> Comparar versões
        </span>

        <div
          role="tablist"
          aria-label="Versões da interface"
          className="inline-flex items-center gap-1 rounded-lg bg-[#eef3fa] p-0.5 shrink-0"
        >
          <button
            type="button"
            role="tab"
            aria-selected={version === 'chatbot'}
            onClick={() => setVersion('chatbot')}
            className={`rounded-md px-3 py-1 text-[12px] font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#134f9f] ${
              version === 'chatbot'
                ? 'bg-[#134f9f] text-white'
                : 'text-[#475a72] hover:text-[#101e33]'
            }`}
          >
            Versão Chatbot
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={version === 'workspace'}
            onClick={() => setVersion('workspace')}
            className={`rounded-md px-3 py-1 text-[12px] font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#134f9f] ${
              version === 'workspace'
                ? 'bg-[#134f9f] text-white'
                : 'text-[#475a72] hover:text-[#101e33]'
            }`}
          >
            Central Completa
          </button>
        </div>
      </div>

      {version === 'chatbot' ? <ChatbotWidgetView /> : <FullWorkspaceView />}
    </div>
  );
}
