import { useEffect, useRef, useState } from 'react';
import { ArrowUp, Eye, EyeOff } from 'lucide-react';

interface ComposerProps {
  value: string;
  onChange: (value: string) => void;
  onSubmit: () => void;
  secretMode: boolean;
  placeholder: string;
  busy: boolean;
  hasActiveFlow: boolean;
  compact?: boolean;
}

export function Composer({
  value,
  onChange,
  onSubmit,
  secretMode,
  placeholder,
  busy,
  hasActiveFlow,
  compact = false,
}: ComposerProps) {
  const [revealSecret, setRevealSecret] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const secretInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setRevealSecret(false);
    if (!busy && (hasActiveFlow || secretMode)) {
      const target = secretMode ? secretInputRef.current : textareaRef.current;
      target?.focus();
    }
  }, [secretMode, placeholder, busy, hasActiveFlow]);

  useEffect(() => {
    if (!secretMode && textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = `${Math.min(
        textareaRef.current.scrollHeight,
        120
      )}px`;
    }
  }, [value, secretMode]);

  const canSubmit = !busy && (secretMode ? value.length > 0 : value.trim().length > 0);

  const handleFormSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    if (!canSubmit) return;
    onSubmit();
  };

  return (
    <div
      className={
        compact
          ? 'w-full px-3.5 pb-3'
          : 'mx-auto w-full max-w-[780px] px-4 pb-3 sm:px-6 sm:pb-4'
      }
    >
      <form
        onSubmit={handleFormSubmit}
        className={`flex items-end gap-2 rounded-xl border border-[#cbd6e4] bg-white transition-colors focus-within:border-[#134f9f] focus-within:ring-2 focus-within:ring-[#134f9f]/15 ${
          compact ? 'p-1.5' : 'p-2'
        }`}
      >
        {secretMode ? (
          <>
            <label htmlFor="heal-secure-input" className="sr-only">
              Campo de senha protegida
            </label>
            <input
              ref={secretInputRef}
              id="heal-secure-input"
              name="secret"
              type={revealSecret ? 'text' : 'password'}
              autoComplete="new-password"
              disabled={busy}
              value={value}
              onChange={(e) => onChange(e.target.value)}
              placeholder={placeholder}
              className="min-w-0 flex-1 bg-transparent px-2.5 py-2 text-[14px] text-[#101e33] placeholder:text-[#7c90a8] placeholder:truncate focus:outline-none font-mono"
            />
            <button
              type="button"
              onClick={() => setRevealSecret((prev) => !prev)}
              aria-label={revealSecret ? 'Ocultar senha' : 'Mostrar senha'}
              className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-[#556a84] transition-colors hover:bg-[#edf3fa] hover:text-[#101e33] focus-visible:outline-2 focus-visible:outline-[#134f9f]"
            >
              {revealSecret ? (
                <EyeOff className="h-4 w-4" />
              ) : (
                <Eye className="h-4 w-4" />
              )}
            </button>
          </>
        ) : (
          <>
            <label htmlFor="heal-chat-input" className="sr-only">
              Sua mensagem para o Assistente HEAL
            </label>
            <textarea
              ref={textareaRef}
              id="heal-chat-input"
              name="message"
              rows={1}
              maxLength={4000}
              disabled={busy}
              value={value}
              onChange={(e) => onChange(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  if (canSubmit) onSubmit();
                }
              }}
              placeholder={placeholder}
              autoComplete="off"
              className={`min-w-0 flex-1 resize-none bg-transparent px-2.5 py-2 leading-[1.45] text-[#101e33] placeholder:text-[#7c90a8] placeholder:truncate focus:outline-none max-h-[120px] ${
                compact ? 'min-h-[38px] text-[13.5px]' : 'min-h-[40px] text-[14.5px]'
              }`}
            />
          </>
        )}

        <button
          type="submit"
          disabled={!canSubmit}
          aria-label="Enviar mensagem"
          className={`inline-flex shrink-0 items-center justify-center rounded-lg bg-[#134f9f] text-white transition-colors hover:bg-[#0e3d7d] disabled:bg-[#c5d2e3] disabled:text-[#f4f7fb] disabled:cursor-not-allowed focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#134f9f] ${
            compact ? 'h-9 w-9' : 'h-10 w-10'
          }`}
        >
          <ArrowUp className="h-4 w-4" />
        </button>
      </form>

      <p className="mt-2 text-center text-[11px] text-[#6a7e97]">
        {hasActiveFlow
          ? 'Digite “cancelar” para sair desta solicitação.'
          : compact
          ? 'O assistente fará as perguntas necessárias aqui no chat.'
          : 'Pressione Enter para enviar · Shift+Enter para quebrar linha'}
      </p>
    </div>
  );
}
