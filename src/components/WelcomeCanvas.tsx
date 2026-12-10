import { ArrowRight, FileText, KeyRound, ShieldCheck } from 'lucide-react';
import { HealMark } from './HealMark';

interface WelcomeCanvasProps {
  busy: boolean;
  onStartTicket: () => void;
  onStartReset: () => void;
  onQuickPrompt: (prompt: string) => void;
}

const STARTER_QUESTIONS = [
  {
    label: 'Tasy travando ou lento',
    prompt: 'O Sistema Tasy está lento e travando no meu setor.',
  },
  {
    label: 'Sem acesso à internet',
    prompt: 'Minha estação perdeu conexão com a rede e internet.',
  },
  {
    label: 'Impressora não imprime',
    prompt: 'A impressora do setor parou de imprimir etiquetas.',
  },
];

export function WelcomeCanvas({
  busy,
  onStartTicket,
  onStartReset,
  onQuickPrompt,
}: WelcomeCanvasProps) {
  return (
    <div className="mx-auto my-auto flex w-full max-w-[740px] flex-col px-5 py-6 sm:px-8 sm:py-10">
      <div className="mb-6 sm:mb-8">
        <div className="mb-4 sm:mb-5 inline-flex items-center gap-2.5">
          <HealMark size={34} />
          <span className="text-[13px] font-medium text-[#516884]">
            Suporte de TI · Atendimento imediato
          </span>
        </div>

        <h1 className="font-[var(--font-display)] text-[clamp(1.5rem,3vw,2.2rem)] font-semibold leading-[1.2] tracking-[-0.02em] text-[#101e33] [text-wrap:balance]">
          Como podemos ajudar seu setor hoje?
        </h1>
        <p className="mt-2.5 max-w-[60ch] text-[14.5px] sm:text-[15px] leading-relaxed text-[#475a72]">
          Abra um chamado técnico com protocolo imediato, redefina sua senha com segurança ou envie uma dúvida abaixo.
        </p>
      </div>

      {/* Primary guided flow cards */}
      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 sm:gap-4">
        <button
          type="button"
          disabled={busy}
          onClick={onStartTicket}
          className="group flex flex-col justify-between rounded-xl border border-[#d4dfee] bg-white p-4 sm:p-5 text-left transition-all duration-150 hover:border-[#134f9f] hover:bg-[#f9fbff] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#134f9f] disabled:opacity-50"
        >
          <span className="block">
            <span className="flex items-center justify-between">
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-[#eaf1fb] text-[#134f9f]">
                <FileText className="h-5 w-5" />
              </span>
              <ArrowRight className="h-4 w-4 text-[#7c90a8] transition-transform duration-150 group-hover:translate-x-0.5 group-hover:text-[#134f9f]" />
            </span>
            <span className="mt-3.5 block font-[var(--font-display)] text-[16px] font-semibold text-[#101e33]">
              Abrir chamado técnico
            </span>
            <span className="mt-1.5 block text-[13.5px] leading-relaxed text-[#475a72]">
              Relate problemas no Sistema Tasy, rede, impressoras ou permissões de acesso.
            </span>
          </span>
          <span className="mt-4 sm:mt-5 block text-[12px] text-[#556a84]">
            8 etapas guiadas <span aria-hidden="true">·</span> protocolo imediato
          </span>
        </button>

        <button
          type="button"
          disabled={busy}
          onClick={onStartReset}
          className="group flex flex-col justify-between rounded-xl border border-[#d4dfee] bg-white p-4 sm:p-5 text-left transition-all duration-150 hover:border-[#134f9f] hover:bg-[#f9fbff] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#134f9f] disabled:opacity-50"
        >
          <span className="block">
            <span className="flex items-center justify-between">
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-[#eaf1fb] text-[#134f9f]">
                <KeyRound className="h-5 w-5" />
              </span>
              <ArrowRight className="h-4 w-4 text-[#7c90a8] transition-transform duration-150 group-hover:translate-x-0.5 group-hover:text-[#134f9f]" />
            </span>
            <span className="mt-3.5 block font-[var(--font-display)] text-[16px] font-semibold text-[#101e33]">
              Reset de senha
            </span>
            <span className="mt-1.5 block text-[13.5px] leading-relaxed text-[#475a72]">
              Valide CPF e data de nascimento para criar uma nova senha corporativa com segurança.
            </span>
          </span>
          <span className="mt-4 sm:mt-5 block text-[12px] text-[#556a84]">
            4 etapas seguras <span aria-hidden="true">·</span> caracteres ocultos
          </span>
        </button>
      </div>

      {/* Quick topic strip + privacy note */}
      <div className="mt-6 sm:mt-8 border-t border-[#e3ebf5] pt-4 sm:pt-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-[13px]">
            <span className="text-[#556a84]">Ou pergunte sobre:</span>
            {STARTER_QUESTIONS.map((item) => (
              <button
                key={item.label}
                type="button"
                disabled={busy}
                onClick={() => onQuickPrompt(item.prompt)}
                className="font-medium text-[#134f9f] underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#134f9f] disabled:opacity-50 whitespace-nowrap"
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>

        <p className="mt-4 flex items-center gap-2 text-[12px] text-[#556a84]">
          <ShieldCheck className="h-4 w-4 shrink-0 text-[#134f9f]" />
          <span>
            Proteção automática: CPFs, datas de nascimento e senhas nunca ficam expostos no histórico da conversa.
          </span>
        </p>
      </div>
    </div>
  );
}
