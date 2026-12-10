import { Check, Circle, Lock, SkipForward, X } from 'lucide-react';
import {
  RESET_STEP_META,
  TICKET_STEPS,
  getPasswordChecks,
} from '../lib/assistantLogic';
import type { ActiveFlow } from '../lib/types';

interface FlowBarProps {
  flow: ActiveFlow;
  busy: boolean;
  secretDraft: string;
  compact?: boolean;
  onQuickOption: (value: string) => void;
  onSkipStep: () => void;
  onCancelFlow: () => void;
}

export function FlowBar({
  flow,
  busy,
  secretDraft,
  compact = false,
  onQuickOption,
  onSkipStep,
  onCancelFlow,
}: FlowBarProps) {
  if (!flow) return null;

  let title = '';
  let stepText = '';
  let progressPercent = 0;
  let optionalStep = false;
  let quickOptions: string[] | undefined;
  let showPasswordChecklist = false;
  let showSecretBanner = false;

  if (flow.kind === 'ticket') {
    const total = TICKET_STEPS.length;
    title = compact ? 'Chamado' : 'Abertura de chamado';
    if (flow.index >= total) {
      stepText = compact ? 'Revisão final' : 'Revisão final · confirme para registrar';
      progressPercent = 100;
    } else {
      const step = TICKET_STEPS[flow.index];
      stepText = compact
        ? `${flow.index + 1}/${total} · ${step.label}`
        : `Etapa ${flow.index + 1} de ${total} · ${step.label}${
            step.optional ? ' (opcional)' : ''
          }`;
      progressPercent = Math.round(((flow.index + 1) / (total + 1)) * 100);
      optionalStep = Boolean(step.optional);
      quickOptions = step.quickOptions;
    }
  } else {
    const meta = RESET_STEP_META[flow.step];
    title = 'Reset de senha';
    stepText = compact
      ? `${meta.index}/${meta.total} · ${meta.label}`
      : `Etapa ${meta.index} de ${meta.total} · ${meta.label}`;
    progressPercent = Math.round((meta.index / meta.total) * 100);
    showPasswordChecklist = flow.step === 'password';
    showSecretBanner = meta.secret;
  }

  const checks = showPasswordChecklist ? getPasswordChecks(secretDraft) : null;

  return (
    <div
      className={
        compact
          ? 'w-full px-3.5 pb-2'
          : 'mx-auto w-full max-w-[780px] px-4 sm:px-6 pb-2'
      }
      data-testid="active-flow-bar"
    >
      <div className="overflow-hidden rounded-xl border border-[#d4dfee] bg-[#f5f8fd]">
        {/* Progress track */}
        <div className="h-[3px] w-full bg-[#e0eaf7]" aria-hidden="true">
          <div
            className="h-full bg-[#134f9f] transition-all duration-200"
            style={{ width: `${progressPercent}%` }}
          />
        </div>

        <div className={compact ? 'px-3 py-2 space-y-2' : 'px-3.5 py-2.5 space-y-2.5'}>
          {/* Header row */}
          <div className="flex items-center justify-between gap-2">
            <div className="min-w-0 flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-[12px] sm:text-[12.5px]">
              <span className="font-semibold text-[#101e33] whitespace-nowrap">
                {title}
              </span>
              <span aria-hidden="true" className="text-[#8a9db5]">
                ·
              </span>
              <span className="text-[#475a72] tabular-nums truncate">{stepText}</span>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              {optionalStep && (
                <button
                  type="button"
                  disabled={busy}
                  onClick={onSkipStep}
                  className="inline-flex items-center gap-1 rounded-lg border border-[#c6d6eb] bg-white px-2.5 py-1 text-[11.5px] font-medium text-[#1b3354] transition-colors hover:border-[#134f9f] hover:text-[#134f9f] disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-[#134f9f] whitespace-nowrap shrink-0"
                >
                  <SkipForward className="h-3 w-3" />
                  <span>{compact ? 'Pular' : 'Pular etapa'}</span>
                </button>
              )}

              <button
                type="button"
                disabled={busy}
                onClick={onCancelFlow}
                className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[11.5px] font-medium text-[#566b85] transition-colors hover:bg-[#e5eef9] hover:text-[#101e33] disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-[#134f9f] whitespace-nowrap shrink-0"
              >
                <X className="h-3.5 w-3.5" />
                <span>Cancelar</span>
              </button>
            </div>
          </div>

          {/* Quick category buttons when on category step */}
          {quickOptions && quickOptions.length > 0 && (
            <div
              className="flex flex-wrap gap-1.5 pt-0.5"
              role="group"
              aria-label="Categorias sugeridas"
            >
              {quickOptions.map((option) => (
                <button
                  key={option}
                  type="button"
                  disabled={busy}
                  onClick={() => onQuickOption(option)}
                  className="rounded-lg border border-[#c6d6eb] bg-white px-2.5 py-1.5 text-[12px] font-medium text-[#172e4f] transition-colors hover:border-[#134f9f] hover:bg-[#eaf1fb] hover:text-[#0d3b7a] disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-[#134f9f] whitespace-nowrap"
                >
                  {option}
                </button>
              ))}
            </div>
          )}

          {/* Live password requirements checklist */}
          {showPasswordChecklist && checks && (
            <div
              className={
                compact
                  ? 'grid grid-cols-2 gap-x-3 gap-y-1 border-t border-[#dfe8f4] pt-2 text-[11.5px]'
                  : 'flex flex-wrap items-center gap-x-4 gap-y-1.5 border-t border-[#dfe8f4] pt-2 text-[12px]'
              }
              aria-live="polite"
            >
              <RequirementItem ok={checks.minLength} label="Mín. 8 caracteres" />
              <RequirementItem ok={checks.hasLetter} label="Letra" />
              <RequirementItem ok={checks.hasNumber} label="Número" />
              <RequirementItem ok={checks.hasSymbol} label="Símbolo (!@#)" />
            </div>
          )}

          {/* Secret input notice */}
          {showSecretBanner && (
            <div className="flex items-center gap-1.5 text-[11.5px] font-medium text-[#134f9f]">
              <Lock className="h-3.5 w-3.5 shrink-0" />
              <span>
                {flow.kind === 'reset' && flow.step === 'confirm'
                  ? 'Confirme a nova senha · os caracteres ficam ocultos'
                  : 'Nova senha · os caracteres ficam ocultos'}
              </span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function RequirementItem({ ok, label }: { ok: boolean; label: string }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 ${
        ok ? 'font-medium text-[#15803d]' : 'text-[#566b85]'
      }`}
    >
      {ok ? (
        <Check className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      ) : (
        <Circle className="h-3 w-3 shrink-0 opacity-60" aria-hidden="true" />
      )}
      <span>{label}</span>
    </span>
  );
}
