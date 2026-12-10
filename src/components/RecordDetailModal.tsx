import { useEffect, useState } from 'react';
import { Check, Copy, X } from 'lucide-react';
import type { SessionRecord } from '../lib/types';

interface RecordDetailModalProps {
  record: SessionRecord | null;
  onClose: () => void;
}

export function RecordDetailModal({ record, onClose }: RecordDetailModalProps) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!record) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [record, onClose]);

  if (!record) return null;

  const handleCopy = async () => {
    if (!record.protocol) return;
    try {
      await navigator.clipboard.writeText(record.protocol);
    } catch {
      // Clipboard fallback
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#101e33]/40 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="record-detail-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-[520px] overflow-hidden rounded-xl border border-[#d4dfee] bg-white shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 border-b border-[#e5ecf5] bg-[#f5f8fd] px-5 py-4">
          <div>
            <p className="text-[12px] text-[#556a84]">
              {record.type === 'ticket' ? 'Chamado técnico' : 'Reset de senha'}{' '}
              <span aria-hidden="true">·</span>{' '}
              <span className="tabular-nums">{record.createdAt}</span>
            </p>
            <h2
              id="record-detail-title"
              className="mt-1 font-mono text-[18px] font-semibold tabular-nums text-[#134f9f]"
            >
              {record.protocol ? `#${record.protocol}` : 'Reset de senha'}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar detalhes"
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-[#516884] hover:bg-[#e5edf7] hover:text-[#101e33] focus-visible:outline-2 focus-visible:outline-[#134f9f]"
          >
            <X className="h-4.5 w-4.5" />
          </button>
        </div>

        <div className="px-5 py-4 text-[13.5px]">
          {record.type === 'ticket' && record.ticketData ? (
            <dl className="divide-y divide-[#edf2f8]">
              <DetailRow label="Solicitante" value={record.ticketData.nome} />
              <DetailRow label="Setor" value={record.ticketData.setor} />
              {record.ticketData.email && (
                <DetailRow label="E-mail" value={record.ticketData.email} />
              )}
              <DetailRow label="Ramal" value={record.ticketData.ramal} mono />
              <DetailRow label="Categoria" value={record.ticketData.categoria} />
              <DetailRow label="Assunto" value={record.ticketData.titulo} />
              <DetailRow label="Descrição" value={record.ticketData.descricao} />
              {record.ticketData.hostname && (
                <DetailRow
                  label="Computador"
                  value={record.ticketData.hostname}
                  mono
                />
              )}
            </dl>
          ) : (
            <dl className="divide-y divide-[#edf2f8]">
              <DetailRow label="Ação" value="Reset de senha corporativa" />
              <DetailRow
                label="Usuário validado"
                value={record.username ?? 'Colaborador HEAL'}
                mono
              />
              <DetailRow label="Status" value="Concluída com segurança" />
            </dl>
          )}
        </div>

        <div className="flex items-center justify-end gap-2.5 border-t border-[#e5ecf5] bg-[#fafcff] px-5 py-3.5">
          {record.protocol && <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#cad7e8] bg-white px-3.5 py-2 text-[13px] font-medium text-[#172e4f] transition-colors hover:border-[#134f9f] hover:text-[#134f9f] focus-visible:outline-2 focus-visible:outline-[#134f9f] whitespace-nowrap"
          >
            {copied ? (
              <>
                <Check className="h-4 w-4 text-[#15803d]" />
                <span>Protocolo copiado</span>
              </>
            ) : (
              <>
                <Copy className="h-4 w-4" />
                <span>Copiar protocolo</span>
              </>
            )}
          </button>}
          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center justify-center rounded-lg bg-[#134f9f] px-4 py-2 text-[13px] font-medium text-white transition-colors hover:bg-[#0e3d7d] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#134f9f] whitespace-nowrap"
          >
            Fechar
          </button>
        </div>
      </div>
    </div>
  );
}

function DetailRow({
  label,
  value,
  mono = false,
}: {
  label: string;
  value: string;
  mono?: boolean;
}) {
  return (
    <div className="grid grid-cols-1 gap-1 py-2.5 sm:grid-cols-[120px_1fr] sm:gap-4">
      <dt className="text-[12.5px] font-medium text-[#556a84]">{label}</dt>
      <dd
        className={`text-[#101e33] whitespace-pre-wrap break-words ${
          mono ? 'font-mono text-[13px] tabular-nums' : ''
        }`}
      >
        {value}
      </dd>
    </div>
  );
}
