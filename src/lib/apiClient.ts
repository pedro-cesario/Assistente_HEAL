import {
  simulateCreateTicket,
  simulateGeneralReply,
  simulateResetSave,
  simulateResetValidate,
} from './demoApi';
import type { HistoryTurn, TicketDraft } from './types';

export interface ConfigResponse {
  resetAvailable: boolean;
  demoMode: boolean;
}

export interface ChatApiResponse {
  reply: string;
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

let isDemoBackend = false;

async function postJson<T>(url: string, payload: unknown): Promise<T | null> {
  if (isDemoBackend) return null;
  try {
    const response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
      cache: 'no-store',
    });
    const contentType = response.headers.get('content-type') ?? '';
    if (!contentType.includes('application/json')) {
      isDemoBackend = true;
      return null;
    }
    const body = await response.json().catch(() => ({}));
    if (!response.ok) {
      throw new Error(
        (body as { detail?: string }).detail ||
          'Não foi possível completar a operação.'
      );
    }
    return body as T;
  } catch (error) {
    // Re-throw explicit API error responses; fall back to demo only on transport/404-HTML
    if (error instanceof TypeError) {
      isDemoBackend = true;
      return null;
    }
    throw error;
  }
}

export async function fetchConfig(): Promise<ConfigResponse> {
  try {
    const response = await fetch('/api/config', { cache: 'no-store' });
    const contentType = response.headers.get('content-type') ?? '';
    if (!response.ok || !contentType.includes('application/json')) {
      isDemoBackend = true;
      return { resetAvailable: true, demoMode: true };
    }
    const data = (await response.json()) as {
      resetAvailable?: boolean;
      model?: string;
    };
    return {
      resetAvailable: Boolean(data.resetAvailable),
      demoMode: data.model === 'prévia local',
    };
  } catch {
    isDemoBackend = true;
    return { resetAvailable: true, demoMode: true };
  }
}

export async function postChat(
  message: string,
  history: HistoryTurn[]
): Promise<ChatApiResponse> {
  const remote = await postJson<ChatApiResponse>('/api/chat', {
    message,
    history,
  });
  if (remote) return remote;
  return simulateGeneralReply(message, history);
}

export async function postTicket(data: TicketDraft): Promise<TicketApiResponse> {
  const remote = await postJson<TicketApiResponse>('/api/tickets', data);
  if (remote) return remote;
  return simulateCreateTicket(data);
}

export async function postResetValidate(
  cpf: string,
  birthDate: string
): Promise<ResetValidateApiResponse> {
  const remote = await postJson<ResetValidateApiResponse>(
    '/api/reset/validate',
    { cpf, birthDate }
  );
  if (remote) return remote;
  return simulateResetValidate(cpf, birthDate);
}

export async function postResetSave(
  token: string,
  newPassword: string,
  confirmPassword: string
): Promise<ResetSaveApiResponse> {
  const remote = await postJson<{ success?: boolean; protocol?: string }>(
    '/api/reset/save',
    { token, newPassword, confirmPassword }
  );
  if (remote) {
    return {
      success: Boolean(remote.success ?? true),
      protocol: remote.protocol ?? `RS-${String(Date.now()).slice(-4)}`,
    };
  }
  const simulated = simulateResetSave(token, newPassword, confirmPassword);
  return { success: true, protocol: simulated.protocol };
}
