import { useState } from 'react';
import {
  Check,
  CheckCircle2,
  Copy,
  KeyRound,
  Lock,
  ShieldAlert,
} from 'lucide-react';
import type { ChatMessage } from '../lib/types';
import { HealMark } from './HealMark';

interface MessageItemProps {
  message: ChatMessage;
  isReviewActionable: boolean;
  busy: boolean;
  compact?: boolean;
  onConfirmTicket: () => void;
  onCancelFlow: () => void;
  onQuickAction: (action: 'ticket' | 'reset') => void;
}

export function MessageItem({
  message,
  isReviewActionable,
  busy,
  compact = false,
  onConfirmTicket,
  onCancelFlow,
  onQuickAction,
}: MessageItemProps) {
  const [copied, setCopied] = useState(false);

  const handleCopyProtocol = async (protocol: string) => {
    try {
      await navigator.clipboard.writeText(protocol);
    } catch {
      // Fallback gracefully in restricted sandboxes
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  };

  if (message.role === 'user') {
    const isMasked = message.kind === 'masked';
    return (
      <div className="flex flex-col items-end">
        <div
          className={`${
            compact ? 'max-w-[88%] px-3.5 py-2 text-[13.5px]' : 'max-w-[min(86%,540px)] px-4 py-2.5 text-[14.5px]'
          } rounded-2xl rounded-br-[4px] leading-[1.55] ${
            isMasked
              ? 'border border-[#d3dfee] bg-[#eef3fa] text-[#354b66]'
              : 'bg-[#134f9f] text-white'
          }`}
        >
          {isMasked ? (
            <span className="inline-flex items-center gap-2 text-[13px] font-medium">
              <Lock className="h-3.5 w-3.5 shrink-0 text-[#134f9f]" />
              <span>{message.text}</span>
            </span>
          ) : (
            <p className="whitespace-pre-wrap break-words">{message.text}</p>
          )}
        </div>
        <span className="mt-1 px-1 text-[11px] tabular-nums text-[#6d8099]">
          Você · {message.timestamp}
        </span>
      </div>
    );
  }

  return (
    <div className={`flex items-start ${compact ? 'gap-2.5' : 'gap-3'}`}>
      {!compact && (
        <div className="mt-0.5 shrink-0">
          <HealMark size={28} />
        </div>
      )}

      <div
        className={`min-w-0 flex-1 space-y-2 ${
          compact ? 'max-w-[94%]' : 'max-w-[min(88%,620px)]'
        }`}
      >
        {message.kind === 'sensitive-warning' ? (
          <div className="rounded-xl border border-[#ebd4ab] bg-[#fefaf2] p-3.5 text-[#5c3d09]">
            <div className="flex items-start gap-2.5">
              <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-[#b45309]" />
              <div className="space-y-2">
                <p className="text-[13px] font-semibold text-[#783f04]">
                  Proteção de dados sensíveis
                </p>
                <p className="text-[13.5px] leading-relaxed text-[#5c3d09]">
                  {message.text}
                </p>
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => onQuickAction('reset')}
                  className="inline-flex items-center gap-2 rounded-lg bg-[#134f9f] px-3.5 py-2 text-[12.5px] font-medium text-white transition-colors hover:bg-[#0e3d7d] disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#134f9f]"
                >
                  <KeyRound className="h-3.5 w-3.5" />
                  <span>Iniciar reset seguro</span>
                </button>
              </div>
            </div>
          </div>
        ) : message.kind === 'ticket-review' && message.ticketReview ? (
          <div className="rounded-xl border border-[#d3dfee] bg-white overflow-hidden">
            <div className="border-b border-[#e5ecf5] bg-[#f5f8fd] px-3.5 py-2.5">
              <p className="font-[var(--font-display)] text-[14px] font-semibold text-[#101e33]">
                Confira os dados antes de abrir
              </p>
              <p className="mt-0.5 text-[12px] text-[#556a84]">
                Revise o resumo abaixo e confirme o envio.
              </p>
            </div>
            <dl className="divide-y divide-[#edf2f8] px-3.5 text-[13px]">
              <SummaryRow label="Nome" value={message.ticketReview.nome} compact={compact} />
              <SummaryRow label="Setor" value={message.ticketReview.setor} compact={compact} />
              {message.ticketReview.email && (
                <SummaryRow label="E-mail" value={message.ticketReview.email} compact={compact} />
              )}
              <SummaryRow label="Ramal" value={message.ticketReview.ramal} mono compact={compact} />
              <SummaryRow label="Categoria" value={message.ticketReview.categoria} compact={compact} />
              <SummaryRow label="Assunto" value={message.ticketReview.titulo} compact={compact} />
              <SummaryRow label="Descrição" value={message.ticketReview.descricao} compact={compact} />
              {message.ticketReview.hostname && (
                <SummaryRow
                  label="Computador"
                  value={message.ticketReview.hostname}
                  mono
                  compact={compact}
                />
              )}
            </dl>
            {isReviewActionable && (
              <div className="flex flex-wrap items-center gap-2 border-t border-[#e5ecf5] bg-[#fafcff] px-3.5 py-2.5">
                <button
                  type="button"
                  disabled={busy}
                  onClick={onConfirmTicket}
                  className="inline-flex flex-1 sm:flex-none items-center justify-center rounded-lg bg-[#134f9f] px-3.5 py-2 text-[12.5px] font-medium text-white transition-colors hover:bg-[#0e3d7d] disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#134f9f] whitespace-nowrap"
                >
                  Confirmar e abrir chamado
                </button>
                <button
                  type="button"
                  disabled={busy}
                  onClick={onCancelFlow}
                  className="inline-flex items-center justify-center rounded-lg border border-[#cad7e8] bg-white px-3.5 py-2 text-[12.5px] font-medium text-[#3b506b] transition-colors hover:bg-[#f0f5fc] hover:text-[#101e33] disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#134f9f] whitespace-nowrap"
                >
                  Cancelar
                </button>
              </div>
            )}
          </div>
        ) : message.kind === 'ticket-receipt' && message.ticketReceipt ? (
          <div
            className="rounded-xl border border-[#b9dfc9] bg-[#f4fbf7] p-3.5"
            data-testid="ticket-receipt-card"
          >
            <div className="flex items-start gap-2.5">
              <CheckCircle2 className="mt-0.5 h-4.5 w-4.5 shrink-0 text-[#15803d]" />
              <div>
                <p className="font-[var(--font-display)] text-[14px] font-semibold text-[#113521]">
                  Chamado registrado com sucesso
                </p>
                <p className="mt-0.5 text-[13px] text-[#284a36]">
                  Guarde o número de protocolo abaixo para acompanhar.
                </p>
              </div>
            </div>

            <div className="mt-3 flex flex-wrap items-center justify-between gap-2.5 rounded-lg border border-[#cfe9da] bg-white px-3 py-2.5">
              <div>
                <p className="text-[11px] text-[#556a84]">Protocolo</p>
                <p className="font-mono text-[15px] font-semibold tabular-nums text-[#134f9f]">
                  #{message.ticketReceipt.ticketId}
                </p>
              </div>
              {!compact && (
                <div className="text-[12.5px] text-[#475a72]">
                  <span>{message.ticketReceipt.data.categoria}</span>
                  <span aria-hidden="true" className="mx-1.5">
                    ·
                  </span>
                  <span>{message.ticketReceipt.data.setor}</span>
                </div>
              )}
              <button
                type="button"
                onClick={() => handleCopyProtocol(message.ticketReceipt!.ticketId)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#c6d6eb] bg-white px-2.5 py-1.5 text-[12px] font-medium text-[#172e4f] transition-colors hover:border-[#134f9f] hover:text-[#134f9f] focus-visible:outline-2 focus-visible:outline-[#134f9f] whitespace-nowrap"
              >
                {copied ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-[#15803d]" />
                    <span>Copiado</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" />
                    <span>Copiar</span>
                  </>
                )}
              </button>
            </div>
          </div>
        ) : message.kind === 'reset-receipt' && message.resetReceipt ? (
          <div
            className="rounded-xl border border-[#b9dfc9] bg-[#f4fbf7] p-3.5"
            data-testid="reset-receipt-card"
          >
            <div className="flex items-start gap-2.5">
              <CheckCircle2 className="mt-0.5 h-4.5 w-4.5 shrink-0 text-[#15803d]" />
              <div className="space-y-1">
                <p className="font-[var(--font-display)] text-[14px] font-semibold text-[#113521]">
                  Senha alterada com sucesso
                </p>
                <p className="text-[13px] leading-relaxed text-[#284a36]">
                  Sua nova credencial para{' '}
                  <span className="font-mono font-medium text-[#113521]">
                    {message.resetReceipt.username}
                  </span>{' '}
                  já está ativa.
                </p>
                <p className="pt-0.5 text-[11.5px] text-[#486855] tabular-nums">
                  {message.resetReceipt.protocol && (
                    <>Registro <span className="font-mono font-medium">#{message.resetReceipt.protocol}</span> · </>
                  )}
                  {message.resetReceipt.completedAt}
                </p>
              </div>
            </div>
          </div>
        ) : (
          <div
            className={`rounded-2xl rounded-tl-[4px] bg-[#f1f5fb] text-[#14253d] leading-[1.58] ${
              compact ? 'px-3.5 py-2.5 text-[13.5px]' : 'px-4 py-3 text-[14.5px]'
            }`}
          >
            <p className="whitespace-pre-wrap break-words">{message.text}</p>
            {message.images && message.images.length > 0 && (
              <div className="mt-3 space-y-2">
                {message.images.map((item) => (
                  <img
                    key={item.url}
                    src={item.url}
                    alt={item.alt}
                    loading="lazy"
                    className="max-h-[320px] max-w-full rounded-lg border border-[#dce6f2] bg-white object-contain"
                  />
                ))}
              </div>
            )}
            {message.sources && message.sources.length > 0 && (
              <div className="mt-3 border-t border-[#dce6f2] pt-2 text-[11.5px] text-[#536982]">
                <span className="font-medium">Base de conhecimento GLPI:</span>{' '}
                {message.sources.map((source) => `#${source.id} ${source.title}`).join(' · ')}
              </div>
            )}
            {message.quickFollowUps && message.quickFollowUps.length > 0 && (
              <div className="mt-2.5 flex flex-wrap gap-1.5 pt-0.5">
                {message.quickFollowUps.map((followUp) => (
                  <button
                    key={followUp.label}
                    type="button"
                    disabled={busy}
                    onClick={() => onQuickAction(followUp.action)}
                    className="rounded-lg border border-[#c1d4ee] bg-white px-3 py-1.5 text-[12px] font-medium text-[#134f9f] transition-colors hover:border-[#134f9f] hover:bg-[#eaf1fb] disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-[#134f9f] whitespace-nowrap"
                  >
                    {followUp.label}
                  </button>
                ))}
              </div>
            )}
          </div>
        )}

        <span className="block px-1 text-[11px] tabular-nums text-[#6d8099]">
          Assistente HEAL · {message.timestamp}
        </span>
      </div>
    </div>
  );
}

function SummaryRow({
  label,
  value,
  mono = false,
  compact = false,
}: {
  label: string;
  value: string;
  mono?: boolean;
  compact?: boolean;
}) {
  return (
    <div
      className={
        compact
          ? 'grid grid-cols-1 gap-0.5 py-2'
          : 'grid grid-cols-1 gap-1 py-2.5 sm:grid-cols-[118px_1fr] sm:gap-4'
      }
    >
      <dt className="text-[11.5px] font-medium text-[#556a84]">{label}</dt>
      <dd
        className={`text-[#101e33] whitespace-pre-wrap break-words ${
          mono ? 'font-mono text-[12.5px] tabular-nums' : ''
        }`}
      >
        {value}
      </dd>
    </div>
  );
}
