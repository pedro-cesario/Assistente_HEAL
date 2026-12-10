import { useState } from 'react';
import {
  Check,
  Copy,
  FileText,
  KeyRound,
  Plus,
  RotateCcw,
  Trash2,
  X,
} from 'lucide-react';
import type { ActiveFlow, SessionRecord } from '../lib/types';
import { HealMark } from './HealMark';

interface SidebarProps {
  activeFlow: ActiveFlow;
  busy: boolean;
  demoMode: boolean;
  records: SessionRecord[];
  isOpenMobile: boolean;
  onCloseMobile: () => void;
  onNewConversation: () => void;
  onStartTicket: () => void;
  onStartReset: () => void;
  onQuickPrompt: (text: string) => void;
  onSelectRecord: (record: SessionRecord) => void;
  onClearRecords: () => void;
}

const QUICK_TOPICS = [
  { label: 'Sistema Tasy lento ou travando', prompt: 'O Sistema Tasy está lento e travando no meu setor.' },
  { label: 'Estação sem acesso à rede', prompt: 'O computador do setor está sem acesso à rede e internet.' },
  { label: 'Impressora de etiquetas parada', prompt: 'A impressora de etiquetas não está imprimindo.' },
  { label: 'Horário e plantão da TI', prompt: 'Qual é o horário de atendimento e plantão da TI?' },
];

export function Sidebar({
  activeFlow,
  busy,
  demoMode,
  records,
  isOpenMobile,
  onCloseMobile,
  onNewConversation,
  onStartTicket,
  onStartReset,
  onQuickPrompt,
  onSelectRecord,
  onClearRecords,
}: SidebarProps) {
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const handleCopy = async (record: SessionRecord, event: React.MouseEvent) => {
    event.stopPropagation();
    if (!record.protocol) return;
    try {
      await navigator.clipboard.writeText(record.protocol);
    } catch {
      // Clipboard fallback
    }
    setCopiedId(record.id);
    window.setTimeout(() => setCopiedId((prev) => (prev === record.id ? null : prev)), 1800);
  };

  const content = (
    <div className="flex h-full flex-col bg-[#eff3f8] text-[#101e33]">
      {/* Brand identity */}
      <div className="flex h-16 shrink-0 items-center justify-between border-b border-[#dce4ee] px-5">
        <div className="flex items-center gap-3 min-w-0">
          <HealMark size={30} className="shrink-0" />
          <div className="min-w-0">
            <p className="font-[var(--font-display)] text-[15px] font-semibold leading-tight tracking-tight text-[#101e33] truncate">
              Assistente HEAL
            </p>
            <p className="text-[12px] leading-tight text-[#556a84] mt-0.5 truncate">
              Central de Suporte de TI
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={onCloseMobile}
          aria-label="Fechar menu lateral"
          className="inline-flex h-10 w-10 items-center justify-center rounded-lg text-[#475a72] hover:bg-[#e3ebf5] hover:text-[#101e33] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#134f9f] lg:hidden"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      {/* Primary action */}
      <div className="px-4 pt-4 pb-2 shrink-0">
        <button
          type="button"
          disabled={busy}
          onClick={() => {
            onNewConversation();
            onCloseMobile();
          }}
          className="flex w-full items-center justify-center gap-2 rounded-lg border border-[#cad7e8] bg-white px-4 py-2.5 text-[13px] font-medium text-[#101e33] transition-colors hover:border-[#134f9f] hover:text-[#134f9f] disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#134f9f] whitespace-nowrap"
        >
          <Plus className="h-4 w-4 shrink-0" />
          <span>Nova conversa</span>
        </button>
      </div>

      {/* Scrollable navigation sections */}
      <div className="heal-scroll flex-1 overflow-y-auto px-4 py-3 space-y-6">
        {/* Guided workflows */}
        <section aria-labelledby="sidebar-flows-heading">
          <h2
            id="sidebar-flows-heading"
            className="px-2 text-[12px] font-medium text-[#556a84] mb-2"
          >
            Atendimento guiado
          </h2>
          <div className="space-y-1">
            <button
              type="button"
              disabled={busy}
              onClick={() => {
                onStartTicket();
                onCloseMobile();
              }}
              aria-current={activeFlow?.kind === 'ticket' ? 'step' : undefined}
              className={`group flex w-full items-start gap-3 rounded-lg px-3 py-2.5 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#134f9f] disabled:opacity-50 ${
                activeFlow?.kind === 'ticket'
                  ? 'bg-[#e1ecfa] text-[#0d3b7a]'
                  : 'text-[#182c47] hover:bg-[#e5edf7]'
              }`}
            >
              <FileText
                className={`mt-0.5 h-4 w-4 shrink-0 ${
                  activeFlow?.kind === 'ticket'
                    ? 'text-[#134f9f]'
                    : 'text-[#516884] group-hover:text-[#134f9f]'
                }`}
              />
              <span className="min-w-0">
                <span className="block text-[13px] font-semibold leading-snug">
                  Abrir chamado
                </span>
                <span className="block text-[12px] leading-snug text-[#556a84] mt-0.5">
                  Tasy, rede, acessos e equipamentos
                </span>
              </span>
            </button>

            <button
              type="button"
              disabled={busy}
              onClick={() => {
                onStartReset();
                onCloseMobile();
              }}
              aria-current={activeFlow?.kind === 'reset' ? 'step' : undefined}
              className={`group flex w-full items-start gap-3 rounded-lg px-3 py-2.5 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#134f9f] disabled:opacity-50 ${
                activeFlow?.kind === 'reset'
                  ? 'bg-[#e1ecfa] text-[#0d3b7a]'
                  : 'text-[#182c47] hover:bg-[#e5edf7]'
              }`}
            >
              <KeyRound
                className={`mt-0.5 h-4 w-4 shrink-0 ${
                  activeFlow?.kind === 'reset'
                    ? 'text-[#134f9f]'
                    : 'text-[#516884] group-hover:text-[#134f9f]'
                }`}
              />
              <span className="min-w-0">
                <span className="block text-[13px] font-semibold leading-snug">
                  Reset de senha
                </span>
                <span className="block text-[12px] leading-snug text-[#556a84] mt-0.5">
                  Validação segura por CPF e data
                </span>
              </span>
            </button>
          </div>
        </section>

        {/* Quick prompts */}
        <section aria-labelledby="sidebar-topics-heading">
          <h2
            id="sidebar-topics-heading"
            className="px-2 text-[12px] font-medium text-[#556a84] mb-2"
          >
            Dúvidas frequentes
          </h2>
          <ul className="space-y-0.5">
            {QUICK_TOPICS.map((topic) => (
              <li key={topic.label}>
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => {
                    onQuickPrompt(topic.prompt);
                    onCloseMobile();
                  }}
                  className="w-full rounded-lg px-3 py-2 text-left text-[13px] leading-snug text-[#31455f] transition-colors hover:bg-[#e5edf7] hover:text-[#101e33] disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#134f9f]"
                >
                  {topic.label}
                </button>
              </li>
            ))}
          </ul>
        </section>

        {/* Session records */}
        <section aria-labelledby="sidebar-records-heading">
          <div className="flex items-center justify-between px-2 mb-2">
            <h2
              id="sidebar-records-heading"
              className="text-[12px] font-medium text-[#556a84]"
            >
              Protocolos da sessão
              {records.length > 0 && (
                <span className="ml-1.5 font-mono tabular-nums text-[#3f536e]">
                  ({records.length})
                </span>
              )}
            </h2>
            {records.length > 0 && (
              <button
                type="button"
                onClick={onClearRecords}
                aria-label="Limpar histórico de protocolos"
                className="inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-[11px] font-medium text-[#556a84] hover:bg-[#e5edf7] hover:text-[#101e33] focus-visible:outline-2 focus-visible:outline-[#134f9f]"
              >
                <Trash2 className="h-3 w-3" />
                <span>Limpar</span>
              </button>
            )}
          </div>

          {records.length === 0 ? (
            <div className="rounded-lg border border-dashed border-[#cad7e8] px-3 py-3.5 text-[12px] leading-relaxed text-[#556a84]">
              Chamados abertos e senhas redefinidas nesta sessão aparecerão aqui com protocolo para consulta.
            </div>
          ) : (
            <ul className="space-y-1.5" data-testid="session-records-list">
              {records.map((record) => {
                const isCopied = copiedId === record.id;
                return (
                  <li
                    key={record.id}
                    className="rounded-lg border border-[#dce4ee] bg-white transition-colors hover:border-[#b4c8e3]"
                  >
                    <div className="flex items-start gap-2 p-2.5">
                      <button
                        type="button"
                        onClick={() => {
                          onSelectRecord(record);
                          onCloseMobile();
                        }}
                        className="min-w-0 flex-1 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#134f9f] rounded"
                      >
                        <div className="flex items-center gap-1.5 text-[12px] text-[#556a84]">
                          {record.protocol && (
                            <>
                              <span className="font-mono font-medium tabular-nums text-[#134f9f]">#{record.protocol}</span>
                              <span aria-hidden="true">·</span>
                            </>
                          )}
                          <span className="tabular-nums">{record.createdAt}</span>
                        </div>
                        <p className="mt-1 text-[13px] font-medium leading-snug text-[#101e33] truncate">
                          {record.title}
                        </p>
                        <p className="mt-0.5 text-[12px] text-[#556a84] truncate">
                          {record.subtitle}
                        </p>
                      </button>
                      {record.protocol && <button
                        type="button"
                        onClick={(e) => handleCopy(record, e)}
                        aria-label={`Copiar protocolo ${record.protocol}`}
                        title={`Copiar #${record.protocol}`}
                        className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-md text-[#516884] hover:bg-[#edf3fa] hover:text-[#134f9f] focus-visible:outline-2 focus-visible:outline-[#134f9f]"
                      >
                        {isCopied ? (
                          <Check className="h-3.5 w-3.5 text-[#15803d]" />
                        ) : (
                          <Copy className="h-3.5 w-3.5" />
                        )}
                      </button>}
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      </div>

      {/* Footer note */}
      <div className="shrink-0 border-t border-[#dce4ee] px-5 py-3.5 text-[12px] text-[#556a84] flex items-center justify-between gap-2">
        <span>{demoMode ? 'Prévia interativa · dados simulados' : 'Suporte de TI HEAL'}</span>
        {activeFlow && (
          <button
            type="button"
            onClick={() => {
              onNewConversation();
              onCloseMobile();
            }}
            aria-label="Reiniciar sessão"
            title="Reiniciar conversa"
            className="inline-flex h-7 w-7 items-center justify-center rounded-md text-[#516884] hover:bg-[#e3ebf5] hover:text-[#101e33]"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </button>
        )}
      </div>
    </div>
  );

  return (
    <>
      <aside
        aria-label="Navegação do Assistente HEAL"
        className="hidden lg:block lg:w-[288px] lg:shrink-0 lg:border-r lg:border-[#dce4ee]"
      >
        {content}
      </aside>

      {isOpenMobile && (
        <div
          className="fixed inset-0 z-40 flex lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Menu do Assistente HEAL"
        >
          <div
            className="fixed inset-0 bg-[#101e33]/35 transition-opacity"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside className="relative z-10 flex h-full w-[min(86vw,312px)] flex-col border-r border-[#dce4ee] shadow-xl">
            {content}
          </aside>
        </div>
      )}
    </>
  );
}
