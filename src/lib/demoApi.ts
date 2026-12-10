import type { HistoryTurn, TicketDraft } from './types';

export interface ResetValidateResult {
  token: string;
  username: string;
}

export interface ResetSaveResult {
  protocol: string;
}

export interface TicketCreateResult {
  ticketId: string;
}

export interface GeneralChatResult {
  reply: string;
  intent?: 'ticket' | 'reset';
  quickFollowUps?: Array<{ label: string; action: 'ticket' | 'reset' }>;
}

let demoTicketSeq = 0;

export function simulateResetValidate(cpf: string, birthDate: string): ResetValidateResult {
  // Deterministic rejection case documented in README for validation error testing
  if (cpf === '00000000000') {
    throw new Error('Não consegui confirmar esses dados na prévia.');
  }
  const suffix = cpf.slice(-2);
  const birthYear = birthDate.split('/')[2] ?? '90';
  return {
    token: `token-apenas-da-previa-${suffix}${birthYear}`,
    username: 'usuário de demonstração',
  };
}

export function simulateResetSave(
  token: string,
  newPassword: string,
  confirmPassword: string
): ResetSaveResult {
  if (!token || newPassword !== confirmPassword) {
    throw new Error('Sessão de redefinição inválida. Inicie novamente.');
  }
  const code = 9000 + Math.floor(Date.now() % 899);
  return {
    protocol: `RS-${code}`,
  };
}

export function simulateCreateTicket(data: TicketDraft): TicketCreateResult {
  if (!data.nome || !data.setor || !data.titulo) {
    throw new Error('Faltam dados obrigatórios para registrar o chamado.');
  }
  demoTicketSeq += 1;
  return {
    ticketId: demoTicketSeq === 1 ? 'DEMO' : `DEMO-${demoTicketSeq}`,
  };
}

export function simulateGeneralReply(
  message: string,
  _history: HistoryTurn[]
): GeneralChatResult {
  const lower = message.toLowerCase();

  if (/\btasy\b/.test(lower)) {
    return {
      reply:
        'Para lentidão ou travamento no Sistema Tasy, tente encerrar a sessão pelo menu Arquivo > Sair e abrir novamente. Se o erro continuar ou impedir prescrições e evoluções, posso abrir um chamado prioritário para a equipe de sistemas agora mesmo.',
      quickFollowUps: [{ label: 'Abrir chamado para Tasy', action: 'ticket' }],
    };
  }

  if (/\b(wi-fi|wifi|rede|internet|cabo|conexão)\b/.test(lower)) {
    return {
      reply:
        'Quando a estação perde acesso à rede, verifique se o cabo de rede está firme na traseira do computador ou se o perfil corporativo está selecionado no Wi-Fi. Persistindo a indisponibilidade no setor, registre um chamado informando o nome do computador.',
      quickFollowUps: [{ label: 'Abrir chamado de Rede', action: 'ticket' }],
    };
  }

  if (/\b(impressora|imprimir|etiqueta|toner|papel)\b/.test(lower)) {
    return {
      reply:
        'Para falhas de impressão ou impressoras de etiquetas, confirme se há papel alinhado e se a fila do Windows não está pausada. Caso apareça luz laranja/vermelha ou erro de comunicação, abra um chamado técnico informando o setor.',
      quickFollowUps: [{ label: 'Abrir chamado de Impressora', action: 'ticket' }],
    };
  }

  if (/\b(senha|acesso|login|bloquead|expirad)\b/.test(lower)) {
    return {
      reply:
        'Você pode redefinir sua senha de acesso corporativo diretamente por aqui em 4 etapas seguras, validando CPF e data de nascimento. Se o problema for permissão de perfil em módulo específico, abra um chamado na categoria Acessos e Senhas.',
      quickFollowUps: [
        { label: 'Redefinir senha agora', action: 'reset' },
        { label: 'Abrir chamado de acesso', action: 'ticket' },
      ],
    };
  }

  if (/\b(horário|plantão|telefone|ramal|contato|suporte)\b/.test(lower)) {
    return {
      reply:
        'A Central de TI atende presencialmente e via chamados de segunda a sexta, das 07h às 19h, com plantão 24h para incidentes críticos assistenciais. Pelo chat você pode registrar seu chamado a qualquer momento.',
      quickFollowUps: [{ label: 'Abrir chamado', action: 'ticket' }],
    };
  }

  if (/\b(oi|olá|ola|bom dia|boa tarde|boa noite|tudo bem)\b/.test(lower)) {
    return {
      reply:
        'Olá! Sou o Assistente HEAL. Posso guiar você na abertura de um chamado técnico, redefinir sua senha com segurança ou ajudar com dúvidas rápidas sobre Tasy, rede e equipamentos. Como prefere começar?',
      quickFollowUps: [
        { label: 'Abrir chamado', action: 'ticket' },
        { label: 'Redefinir senha', action: 'reset' },
      ],
    };
  }

  return {
    reply:
      'Entendi sua solicitação. Posso ajudar a registrar um chamado estruturado para a equipe de TI analisar no seu setor, ou iniciar uma redefinição segura de senha. Qual ação faz mais sentido agora?',
    quickFollowUps: [
      { label: 'Abrir chamado', action: 'ticket' },
      { label: 'Redefinir senha', action: 'reset' },
    ],
  };
}
