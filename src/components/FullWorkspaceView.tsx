import { useEffect, useRef, useState } from 'react';
import { Menu, Plus } from 'lucide-react';
import { useHealAssistant } from '../hooks/useHealAssistant';
import { fetchFrequentArticles } from '../lib/apiClient';
import type { KnowledgeArticle, SessionRecord } from '../lib/types';
import { Composer } from './Composer';
import { FlowBar } from './FlowBar';
import { HealMark } from './HealMark';
import { MessageItem } from './MessageItem';
import { RecordDetailModal } from './RecordDetailModal';
import { Sidebar } from './Sidebar';
import { WelcomeCanvas } from './WelcomeCanvas';

export function FullWorkspaceView() {
  const chat = useHealAssistant();
  const [selectedRecord, setSelectedRecord] = useState<SessionRecord | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [frequentArticles, setFrequentArticles] = useState<KnowledgeArticle[]>([]);
  const citedAnswers = chat.messages.filter((message) => message.role === 'assistant' && message.sources?.length).length;

  useEffect(() => {
    let active = true;
    const refresh = () => {
      fetchFrequentArticles().then((articles) => {
        if (active) setFrequentArticles(articles);
      });
    };
    refresh();
    const interval = window.setInterval(refresh, 30000);
    window.addEventListener('focus', refresh);
    return () => {
      active = false;
      window.clearInterval(interval);
      window.removeEventListener('focus', refresh);
    };
  }, [citedAnswers]);

  const mainRef = useRef<HTMLElement>(null);
  const threadEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    threadEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [chat.messages, chat.isTyping]);

  const handleNewConversation = () => {
    chat.resetConversation();
    if (mainRef.current) {
      mainRef.current.scrollTop = 0;
    }
  };

  const activeViewLabel =
    chat.flow?.kind === 'ticket'
      ? 'Abertura de chamado'
      : chat.flow?.kind === 'reset'
      ? 'Reset de senha'
      : 'Atendimento';

  return (
    <div className="flex min-h-0 flex-1 w-full overflow-hidden bg-[#f4f7fb] text-[#101e33]">
      <Sidebar
        activeFlow={chat.flow}
        busy={chat.busy}
        demoMode={chat.demoMode}
        records={chat.records}
        frequentArticles={frequentArticles}
        isOpenMobile={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
        onNewConversation={handleNewConversation}
        onStartTicket={chat.startTicketAction}
        onStartReset={chat.startResetAction}
        onQuickPrompt={chat.sendQuickPrompt}
        onSelectRecord={setSelectedRecord}
        onClearRecords={chat.clearRecords}
      />

      <div className="flex min-w-0 flex-1 flex-col bg-white">
        <header className="flex h-14 sm:h-16 shrink-0 items-center justify-between gap-4 border-b border-[#e3ebf5] bg-white px-4 sm:px-6">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Abrir menu lateral"
              className="inline-flex h-11 w-11 -ml-2 items-center justify-center rounded-lg text-[#354c6b] hover:bg-[#edf3fa] hover:text-[#101e33] focus-visible:outline-2 focus-visible:outline-[#134f9f] lg:hidden shrink-0"
            >
              <Menu className="h-5 w-5" />
            </button>

            <nav aria-label="Localização atual" className="flex items-center gap-2 text-[13.5px] min-w-0">
              <span className="font-[var(--font-display)] font-semibold text-[#101e33] whitespace-nowrap shrink-0">
                Assistente HEAL
              </span>
              <span aria-hidden="true" className="hidden sm:inline text-[#98abc4]">
                /
              </span>
              <span className="hidden sm:inline text-[#475a72] truncate">
                {activeViewLabel}
              </span>
            </nav>
          </div>

          <div className="flex items-center shrink-0">
            {chat.messages.length > 0 ? (
              <button
                type="button"
                disabled={chat.busy}
                onClick={handleNewConversation}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#cad7e8] bg-white px-3.5 py-2 text-[13px] font-medium text-[#172e4f] transition-colors hover:border-[#134f9f] hover:text-[#134f9f] disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#134f9f] whitespace-nowrap shrink-0"
              >
                <Plus className="h-4 w-4" />
                <span>Nova conversa</span>
              </button>
            ) : (
              <button
                type="button"
                disabled={chat.busy}
                onClick={chat.startTicketAction}
                className="inline-flex items-center justify-center rounded-lg bg-[#134f9f] px-4 py-2 text-[13px] font-medium text-white transition-colors hover:bg-[#0e3d7d] disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#134f9f] whitespace-nowrap shrink-0"
              >
                Abrir chamado
              </button>
            )}
          </div>
        </header>

        <main
          ref={mainRef}
          className="heal-scroll flex flex-1 flex-col overflow-y-auto bg-white"
        >
          {chat.messages.length === 0 ? (
            <WelcomeCanvas
              busy={chat.busy}
              onStartTicket={chat.startTicketAction}
              onStartReset={chat.startResetAction}
              onQuickPrompt={chat.sendQuickPrompt}
            />
          ) : (
            <div
              role="log"
              aria-live="polite"
              aria-label="Histórico da conversa com o Assistente HEAL"
              className="mx-auto flex w-full max-w-[780px] flex-1 flex-col gap-5 px-4 py-6 sm:px-6 sm:py-8"
            >
              {chat.messages.map((msg) => (
                <MessageItem
                  key={msg.id}
                  message={msg}
                  isReviewActionable={msg.id === chat.latestReviewMessageId}
                  busy={chat.busy}
                  onConfirmTicket={chat.confirmTicketAction}
                  onCancelFlow={chat.cancelFlowAction}
                  onQuickAction={(action) =>
                    action === 'ticket'
                      ? chat.startTicketAction()
                      : chat.startResetAction()
                  }
                />
              ))}

              {chat.isTyping && (
                <div className="flex items-start gap-3" aria-label="Assistente digitando">
                  <div className="mt-0.5 shrink-0">
                    <HealMark size={28} />
                  </div>
                  <div className="inline-flex items-center gap-2 rounded-2xl rounded-tl-[4px] bg-[#f1f5fb] px-4 py-3 text-[12.5px] font-medium text-[#516884]">
                    <span>Digitando</span>
                    <span className="inline-flex items-center gap-1" aria-hidden="true">
                      <span className="heal-typing-dot h-1.5 w-1.5 rounded-full bg-[#134f9f]/70" />
                      <span className="heal-typing-dot h-1.5 w-1.5 rounded-full bg-[#134f9f]/70" />
                      <span className="heal-typing-dot h-1.5 w-1.5 rounded-full bg-[#134f9f]/70" />
                    </span>
                  </div>
                </div>
              )}

              <div ref={threadEndRef} className="h-1 shrink-0" />
            </div>
          )}
        </main>

        <div className="shrink-0 border-t border-[#e5ecf5] bg-white pt-3">
          <FlowBar
            flow={chat.flow}
            busy={chat.busy}
            secretDraft={chat.secretMode ? chat.draft : ''}
            onQuickOption={(option) => chat.submitDraft(option)}
            onSkipStep={chat.skipStepAction}
            onCancelFlow={chat.cancelFlowAction}
          />
          <Composer
            value={chat.draft}
            onChange={chat.setDraft}
            onSubmit={() => chat.submitDraft()}
            secretMode={chat.secretMode}
            placeholder={chat.composerPlaceholder}
            busy={chat.busy}
            hasActiveFlow={chat.flow !== null}
          />
        </div>
      </div>

      <RecordDetailModal
        record={selectedRecord}
        onClose={() => setSelectedRecord(null)}
      />
    </div>
  );
}
