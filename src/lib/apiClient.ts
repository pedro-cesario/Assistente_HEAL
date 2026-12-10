import {
  simulateCreateTicket,
  simulateGeneralReply,
  simulateResetSave,
  simulateResetValidate,
} from './demoApi';
import type { HistoryTurn, KnowledgeArticle, TicketDraft } from './types';

export interface ConfigResponse {
  resetAvailable: boolean;
  demoMode: boolean;
}

export interface ChatApiResponse {
  reply: string;
  sources?: Array<{ id: number; title: string }>;
  images?: Array<{ url: string; alt: string }>;
  intent?: 'ticket' | 'reset';
  quickFollowUps?: Array<{ label: string; action: 'ticket' | 'reset' }>;
}

export interface TicketApiResponse {
  ticketId: string;
}

export interface ResetValidateApiResponse {
  token: string;
  username: string;
}

export interface ResetSaveApiResponse {
  success: boolean;
  protocol: string;
}

// A demonstração é explícita e só existe no servidor de desenvolvimento.
// Falhas da API de produção nunca podem virar sucesso simulado.
const isDemoBackend = import.meta.env?.DEV &&
  new URLSearchParams(window.location.search).get('demo') === '1';

async function postJson<T>(url: string, payload: unknown): Promise<T> {
  try {
    const response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
      cache: 'no-store',
    });
    const contentType = response.headers.get('content-type') ?? '';
    const body = contentType.includes('application/json')
      ? await response.json().catch(() => ({}))
      : {};
    if (!response.ok) {
      throw new Error(
        (body as { detail?: string }).detail ||
          `O serviço não respondeu corretamente (${response.status}). Tente novamente mais tarde.`
      );
    }
    if (!contentType.includes('application/json')) {
      throw new Error('O servidor retornou uma resposta inesperada. Nenhuma ação foi confirmada.');
    }
    return body as T;
  } catch (error) {
    if (error instanceof TypeError) {
      throw new Error('Sem conexão com o servidor. Nenhuma ação foi confirmada.');
    }
    throw error;
  }
}

export async function fetchConfig(): Promise<ConfigResponse> {
  if (isDemoBackend) return { resetAvailable: true, demoMode: true };
  try {
    const response = await fetch('/api/config', { cache: 'no-store' });
    const contentType = response.headers.get('content-type') ?? '';
    if (!response.ok || !contentType.includes('application/json')) {
      return { resetAvailable: false, demoMode: false };
    }
    const data = (await response.json()) as {
      resetAvailable?: boolean;
      model?: string;
    };
    return {
      resetAvailable: Boolean(data.resetAvailable),
      demoMode: false,
    };
  } catch {
    return { resetAvailable: false, demoMode: false };
  }
}

export async function postChat(
  message: string,
  history: HistoryTurn[]
): Promise<ChatApiResponse> {
  if (isDemoBackend) return simulateGeneralReply(message, history);
  const remote = await postJson<ChatApiResponse>('/api/chat', {
    message,
    history,
  });
  if (typeof remote.reply !== 'string' || !remote.reply.trim()) {
    throw new Error('O assistente retornou uma resposta vazia. Tente novamente.');
  }
  return remote;
}

export async function fetchFrequentArticles(): Promise<KnowledgeArticle[]> {
  if (isDemoBackend) return [];
  try {
    const response = await fetch('/api/knowledge/frequent', { cache: 'no-store' });
    if (!response.ok) return [];
    const data = (await response.json()) as { articles?: KnowledgeArticle[] };
    return Array.isArray(data.articles)
      ? data.articles.filter((item) => Number.isInteger(item.id) && typeof item.title === 'string').slice(0, 4)
      : [];
  } catch {
    return [];
  }
}

export async function postTicket(data: TicketDraft): Promise<TicketApiResponse> {
  if (isDemoBackend) return simulateCreateTicket(data);
  const remote = await postJson<TicketApiResponse>('/api/tickets', data);
  if (!/^\d+$/.test(String(remote.ticketId ?? ''))) {
    throw new Error('O sistema não confirmou o número do chamado. Consulte a TI antes de tentar novamente.');
  }
  return remote;
}

export async function postResetValidate(
  cpf: string,
  birthDate: string
): Promise<ResetValidateApiResponse> {
  if (isDemoBackend) return simulateResetValidate(cpf, birthDate);
  const remote = await postJson<ResetValidateApiResponse>(
    '/api/reset/validate',
    { cpf, birthDate }
  );
  if (!remote.token) throw new Error('A validação não foi confirmada pelo servidor.');
  return remote;
}

export async function postResetSave(
  token: string,
  newPassword: string,
  confirmPassword: string
): Promise<ResetSaveApiResponse> {
  if (isDemoBackend) {
    const simulated = simulateResetSave(token, newPassword, confirmPassword);
    return { success: true, protocol: simulated.protocol };
  }
  const remote = await postJson<{ success?: boolean; protocol?: string }>(
    '/api/reset/save',
    { token, newPassword, confirmPassword }
  );
  if (remote.success !== true) throw new Error('O servidor não confirmou a alteração da senha.');
  return { success: true, protocol: remote.protocol ?? '' };
}
