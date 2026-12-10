import assert from 'node:assert/strict';
import { afterEach, test } from 'node:test';
import { postResetSave, postTicket } from './apiClient';
import type { TicketDraft } from './types';

const originalFetch = globalThis.fetch;
afterEach(() => { globalThis.fetch = originalFetch; });

const ticket: TicketDraft = {
  nome: 'Pessoa Teste', setor: 'TI', email: '', ramal: 'Não informado',
  categoria: 'Sistema Tasy', titulo: 'Falha no Tasy',
  descricao: 'O sistema não abre nesta estação.', hostname: '',
};

test('falha de rede nunca gera chamado de demonstração', async () => {
  globalThis.fetch = async () => { throw new TypeError('offline'); };
  await assert.rejects(postTicket(ticket), /Sem conexão|Nenhuma ação foi confirmada/);
});

test('resposta HTML de erro nunca vira sucesso simulado', async () => {
  globalThis.fetch = async () => new Response('<h1>Bad Gateway</h1>', {
    status: 502, headers: { 'content-type': 'text/html' },
  });
  await assert.rejects(postTicket(ticket), /502/);
});

test('chamado só confirma com número retornado pela API', async () => {
  globalThis.fetch = async () => Response.json({ ticketId: '2026121234' });
  assert.equal((await postTicket(ticket)).ticketId, '2026121234');
  globalThis.fetch = async () => Response.json({ ticketId: 'DEMO' });
  await assert.rejects(postTicket(ticket), /não confirmou o número/);
});

test('reset não inventa protocolo quando a API não envia um', async () => {
  globalThis.fetch = async () => Response.json({ success: true });
  assert.deepEqual(await postResetSave('token-valido', 'Senha@1234', 'Senha@1234'), {
    success: true, protocol: '',
  });
  globalThis.fetch = async () => Response.json({ success: false });
  await assert.rejects(postResetSave('token-valido', 'Senha@1234', 'Senha@1234'), /não confirmou/);
});
