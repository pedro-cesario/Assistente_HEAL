import assert from 'node:assert/strict';
import { test } from 'node:test';
import { getInitialView } from './viewMode';

test('acesso direto abre Central Completa', () => {
  assert.equal(getInitialView('', '', false), 'workspace');
  assert.equal(getInitialView('?mode=chatbot', '', false), 'workspace');
  assert.equal(getInitialView('', 'https://outro.exemplo.br/pagina', false), 'workspace');
  assert.equal(getInitialView('', 'file:///chat-host.html', true), 'workspace');
});

test('origens do Tasy em HTTP e HTTPS abrem o chatbot', () => {
  for (const origin of [
    'http://tasy.heal.br', 'https://tasy.heal.br',
    'http://tasyhml.heal.br', 'https://tasyhml.heal.br',
  ]) {
    assert.equal(getInitialView('', `${origin}/tasy`, true), 'chatbot');
  }
});

test('URL explícita do Manager abre o chatbot no iframe local do Native', () => {
  assert.equal(getInitialView('?mode=chatbot', 'file:///chat-host.html', true), 'chatbot');
});
