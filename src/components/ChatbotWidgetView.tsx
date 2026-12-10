import { useEffect, useRef } from 'react';
import { FileText, KeyRound, ShieldCheck } from 'lucide-react';
import { useHealAssistant } from '../hooks/useHealAssistant';
import { Composer } from './Composer';
import { FlowBar } from './FlowBar';
import { HealMark } from './HealMark';
import { MessageItem } from './MessageItem';

interface ChatbotWidgetViewProps {
  embedOnly?: boolean;
}

const COMPACT_TOPICS = [
  { label: 'Tasy lento', prompt: 'O Sistema Tasy está lento e travando no meu setor.' },
  { label: 'Sem rede', prompt: 'Minha estação perdeu conexão com a rede e internet.' },
  { label: 'Impressora', prompt: 'A impressora de etiquetas não está imprimindo.' },
];

export function ChatbotWidgetView({ embedOnly = false }: ChatbotWidgetViewProps) {
  const chat = useHealAssistant();
  const threadEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    threadEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [chat.messages, chat.isTyping]);

  const chatWindow = (
    <section
      aria-label="Janela do Assistente HEAL"
      data-testid="chatbot-widget-window"
      className={
        embedOnly
          ? 'flex h-full w-full flex-col bg-white text-[#101e33]'
          : 'flex h-full w-full flex-col bg-white text-[#101e33] sm:h-[min(740px,100%)] sm:max-w-[440px] sm:rounded-2xl sm:border sm:border-[#c8d8ee]/70 sm:shadow-[0_24px_60px_rgba(7,24,54,0.34)] overflow-hidden'
      }
    >
      {/* Compact chatbot topbar — no sidebar toggle, no "Nova conversa" button */}
      <header className="flex h-[60px] shrink-0 items-center justify-between gap-3 border-b border-[#e5ecf5] bg-white px-4">
        <div className="flex items-center gap-3 min-w-0">
          <HealMark size={34} className="shrink-0" />
          <div className="min-w-0">
            <h1 className="font-[var(--font-display)] text-[15px] font-semibold leading-tight tracking-tight text-[#101e33] truncate">
              Assistente HEAL
            </h1>
            <p className="mt-0.5 text-[11.5px] leading-tight text-[#556a84] truncate">
              {chat.demoMode ? 'Prévia · ações simuladas' : 'Suporte de TI · Disponível para ajudar'}
            </p>
          </div>
        </div>
      </header>

      {/* Single-column conversation thread */}
      <div
        role="log"
        aria-live="polite"
        aria-label="Conversa com o Assistente HEAL"
        className="heal-scroll flex-1 overflow-y-auto bg-white px-3.5 py-4 space-y-4"
      >
        {/* Initial welcome bubble with embedded action buttons inside the chat */}
        <div className="flex items-start gap-2.5">
          <div className="min-w-0 flex-1 max-w-[94%] space-y-2">
            <div className="rounded-2xl rounded-tl-[4px] bg-[#f1f5fb] px-3.5 py-3 text-[13.5px] leading-[1.58] text-[#14253d]">
              <p>
                Oi! Como posso ajudar? Se preferir, escolha uma opção para começar.
              </p>

              {/* Compact action buttons embedded cleanly inside the chat bubble */}
              <div
                className="mt-3 grid grid-cols-2 gap-2"
                role="group"
                aria-label="Opções iniciais do assistente"
              >
                <button
                  type="button"
                  disabled={chat.busy}
                  onClick={chat.startTicketAction}
                  className="group flex flex-col items-start gap-1.5 rounded-xl border border-[#c6d6eb] bg-white p-2.5 text-left transition-colors hover:border-[#134f9f] hover:bg-[#f7faff] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#134f9f] disabled:opacity-50"
                >
                  <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-[#eaf1fb] text-[#134f9f]">
                    <FileText className="h-3.5 w-3.5" />
                  </span>
                  <span className="block font-[var(--font-display)] text-[12.5px] font-semibold leading-tight text-[#101e33] group-hover:text-[#134f9f]">
                    Abrir chamado
                  </span>
                  <span className="block text-[11px] leading-snug text-[#556a84]">
                    Tasy, rede e TI
                  </span>
                </button>

                <button
                  type="button"
                  disabled={chat.busy}
                  onClick={chat.startResetAction}
                  className="group flex flex-col items-start gap-1.5 rounded-xl border border-[#c6d6eb] bg-white p-2.5 text-left transition-colors hover:border-[#134f9f] hover:bg-[#f7faff] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#134f9f] disabled:opacity-50"
                >
                  <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-[#eaf1fb] text-[#134f9f]">
                    <KeyRound className="h-3.5 w-3.5" />
                  </span>
                  <span className="block font-[var(--font-display)] text-[12.5px] font-semibold leading-tight text-[#101e33] group-hover:text-[#134f9f]">
                    Reset de senha
                  </span>
                  <span className="block text-[11px] leading-snug text-[#556a84]">
                    Fluxo protegido
                  </span>
                </button>
              </div>

              {/* Compact inline topic shortcuts */}
              <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 border-t border-[#dfe8f4] pt-2.5 text-[11.5px]">
                <span className="text-[#556a84]">Dúvidas rápidas:</span>
                {COMPACT_TOPICS.map((topic) => (
                  <button
                    key={topic.label}
                    type="button"
                    disabled={chat.busy}
                    onClick={() => chat.sendQuickPrompt(topic.prompt)}
                    className="font-medium text-[#134f9f] underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-[#134f9f] disabled:opacity-50 whitespace-nowrap"
                  >
                    {topic.label}
                  </button>
                ))}
              </div>
            </div>

            <p className="flex items-center gap-1.5 px-1 text-[11px] text-[#667992]">
              <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-[#134f9f]" />
              <span>CPF, data de nascimento e senhas não ficam expostos no chat.</span>
            </p>
          </div>
        </div>

        {/* Dynamic conversation messages */}
        {chat.messages.map((msg) => (
          <MessageItem
            key={msg.id}
            message={msg}
            isReviewActionable={msg.id === chat.latestReviewMessageId}
            busy={chat.busy}
            compact
            onConfirmTicket={chat.confirmTicketAction}
            onCancelFlow={chat.cancelFlowAction}
            onQuickAction={(action) =>
              action === 'ticket'
                ? chat.startTicketAction()
                : chat.startResetAction()
            }
          />
        ))}

        {/* Typing indicator */}
        {chat.isTyping && (
          <div className="flex items-start" aria-label="Assistente digitando">
            <div className="inline-flex items-center gap-2 rounded-2xl rounded-tl-[4px] bg-[#f1f5fb] px-3.5 py-2.5 text-[12px] font-medium text-[#516884]">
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

      {/* Docked compact flow bar + composer */}
      <div className="shrink-0 border-t border-[#e5ecf5] bg-white pt-2.5">
        <FlowBar
          flow={chat.flow}
          busy={chat.busy}
          secretDraft={chat.secretMode ? chat.draft : ''}
          compact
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
          compact
        />
      </div>
    </section>
  );

  if (embedOnly) {
    return <main className="h-full w-full overflow-hidden bg-white">{chatWindow}</main>;
  }

  return (
    <main className="flex flex-1 min-h-0 w-full items-center justify-center bg-[#0c3570] bg-[radial-gradient(circle_at_top,#1757ad_0%,#0b2f66_65%,#08234d_100%)] sm:p-6">
      {chatWindow}
    </main>
  );
}
