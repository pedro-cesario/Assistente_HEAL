import type { ResetStepKey, TicketDraft, TicketStep } from './types';

export const TICKET_CATEGORIES = [
  'Sistema Tasy',
  'Rede e Internet',
  'Acessos e Senhas',
  'Equipamentos e Impressoras',
  'Outros',
];

export const TICKET_STEPS: TicketStep[] = [
  {
    key: 'nome',
    label: 'Nome completo',
    question: 'Qual é o seu nome completo?',
    placeholder: 'Ex.: Mariana Oliveira',
    min: 2,
    max: 120,
  },
  {
    key: 'setor',
    label: 'Setor',
    question: 'Em qual setor ou ala você trabalha?',
    placeholder: 'Ex.: Recepção Central, UTI Adulto, Farmácia',
    min: 2,
    max: 100,
  },
  {
    key: 'email',
    label: 'E-mail corporativo',
    question: 'Qual é seu e-mail corporativo? Se não tiver, clique em “Pular etapa” ou digite “pular”.',
    placeholder: 'nome@hospital.org.br (opcional)',
    optional: true,
    max: 150,
  },
  {
    key: 'ramal',
    label: 'Ramal',
    question: 'Qual é seu ramal interno? Se não tiver, você pode pular esta etapa.',
    placeholder: 'Ex.: 2410 (opcional)',
    optional: true,
    max: 30,
  },
  {
    key: 'categoria',
    label: 'Categoria',
    question: 'Qual é a categoria do problema? Selecione uma opção abaixo ou digite o tema.',
    placeholder: 'Ex.: Sistema Tasy, Rede e Internet...',
    min: 2,
    max: 80,
    quickOptions: TICKET_CATEGORIES,
  },
  {
    key: 'titulo',
    label: 'Resumo do problema',
    question: 'Em poucas palavras, qual é o problema?',
    placeholder: 'Ex.: Tasy apresenta lentidão ao emitir prescrição',
    min: 5,
    max: 180,
  },
  {
    key: 'descricao',
    label: 'Detalhes do ocorrido',
    question: 'Conte com mais detalhes o que aconteceu e, se houver, a mensagem de erro exibida.',
    placeholder: 'Descreva quando começou e o que aparece na tela...',
    min: 10,
    max: 4000,
  },
  {
    key: 'hostname',
    label: 'Nome do computador',
    question: 'Qual é o nome ou patrimônio do computador? Se não souber, pode pular.',
    placeholder: 'Ex.: HEAL-ENF-014 (opcional)',
    optional: true,
    max: 100,
  },
];

export const RESET_STEP_META: Record<
  ResetStepKey,
  { index: number; total: number; label: string; placeholder: string; secret: boolean }
> = {
  cpf: {
    index: 1,
    total: 4,
    label: 'CPF',
    placeholder: 'Digite os 11 dígitos do seu CPF (ex.: 000.000.000-00)',
    secret: false,
  },
  birth: {
    index: 2,
    total: 4,
    label: 'Data de nascimento',
    placeholder: 'Digite no formato dd/mm/aaaa',
    secret: false,
  },
  password: {
    index: 3,
    total: 4,
    label: 'Nova senha',
    placeholder: 'Digite sua nova senha...',
    secret: true,
  },
  confirm: {
    index: 4,
    total: 4,
    label: 'Confirmar senha',
    placeholder: 'Repita a nova senha para confirmar...',
    secret: true,
  },
};

export interface PasswordChecks {
  minLength: boolean;
  hasLetter: boolean;
  hasNumber: boolean;
  hasSymbol: boolean;
  isValid: boolean;
}

export function getPasswordChecks(text: string): PasswordChecks {
  const minLength = text.length >= 8;
  const hasLetter = /[A-Za-z]/.test(text);
  const hasNumber = /\d/.test(text);
  const hasSymbol = /[^A-Za-z0-9]/.test(text);
  return {
    minLength,
    hasLetter,
    hasNumber,
    hasSymbol,
    isValid: minLength && hasLetter && hasNumber && hasSymbol,
  };
}

export function validPassword(text: string): boolean {
  return getPasswordChecks(text).isValid;
}

export function normalizeCpf(value: string): string {
  return value.replace(/\D/g, '');
}

export function isValidCpfLength(value: string): boolean {
  return normalizeCpf(value).length === 11;
}

export function validBirth(text: string, referenceDate: Date = new Date()): boolean {
  if (!/^\d{2}\/\d{2}\/\d{4}$/.test(text)) return false;
  const [day, month, year] = text.split('/').map(Number);
  if (year < 1900) return false;
  const date = new Date(year, month - 1, day);
  return (
    date.getFullYear() === year &&
    date.getMonth() === month - 1 &&
    date.getDate() === day &&
    date <= referenceDate
  );
}

export function isSensitive(text: string): boolean {
  return /\b\d{3}\.\d{3}\.\d{3}-\d{2}\b|\b\d{11}\b|\b\d{2}\/\d{2}\/\d{4}\b|\bsenha\s*(?:atual|nova)?\s*(?:é|:|=)\s*\S+/i.test(
    text
  );
}

export function detectIntent(text: string): 'reset' | 'ticket' | null {
  if (
    /\b(reset|redefinir|redefinição|trocar|esqueci|desbloquear)\b.*\bsenha\b|\bsenha\b.*\b(reset|redefinir|redefinição|trocar|bloqueada|esquecida)\b/i.test(
      text
    )
  ) {
    return 'reset';
  }
  if (
    /\b(abrir|criar|registrar|solicitar)\b.*\b(chamado|ticket)\b|\b(chamado|ticket)\b.*\b(abrir|criar|registrar)\b/i.test(
      text
    )
  ) {
    return 'ticket';
  }
  return null;
}

export interface StepValidationResult {
  ok: boolean;
  skipped: boolean;
  storedValue: string;
  displayValue: string;
  error?: string;
}

export function validateTicketStep(step: TicketStep, rawValue: string): StepValidationResult {
  const value = rawValue.trim();
  const skipped = Boolean(step.optional && /^pular$/i.test(value));

  if (skipped) {
    return {
      ok: true,
      skipped: true,
      storedValue: step.key === 'ramal' ? 'Não informado' : '',
      displayValue: 'Etapa pulada',
    };
  }

  if ((step.min && value.length < step.min) || value.length > step.max) {
    const optionalHint = step.optional
      ? ' Se preferir, clique em “Pular etapa” ou digite “pular”.'
      : '';
    return {
      ok: false,
      skipped: false,
      storedValue: '',
      displayValue: '',
      error: `Responda com ${step.min ?? 1} a ${step.max} caracteres.${optionalHint}`,
    };
  }

  if (step.key === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
    return {
      ok: false,
      skipped: false,
      storedValue: '',
      displayValue: '',
      error: 'Esse e-mail parece incompleto. Confira o endereço ou digite “pular”.',
    };
  }

  return {
    ok: true,
    skipped: false,
    storedValue: value,
    displayValue: value,
  };
}

export function finalizeTicketDraft(partial: Partial<TicketDraft>): TicketDraft {
  return {
    nome: partial.nome ?? '',
    setor: partial.setor ?? '',
    email: partial.email ?? '',
    ramal: partial.ramal || 'Não informado',
    categoria: partial.categoria ?? 'Outros',
    titulo: partial.titulo ?? '',
    descricao: partial.descricao ?? '',
    hostname: partial.hostname ?? '',
  };
}

export function formatClockTime(date: Date = new Date()): string {
  return date.toLocaleTimeString('pt-BR', {
    hour: '2-digit',
    minute: '2-digit',
  });
}
