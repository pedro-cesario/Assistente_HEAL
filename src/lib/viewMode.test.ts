import assert from 'node:assert/strict';
import { test } from 'node:test';
import { getInitialView } from './viewMode';

test('Tasy Native incorporado carrega a versão chatbot mesmo sem parâmetro', () => {
  assert.deepEqual(getInitialView('', true), { embed: true, version: 'chatbot' });
  assert.deepEqual(getInitialView('?mode=chatbot', true), { embed: true, version: 'chatbot' });
});

test('workspace continua acessível por rota explícita', () => {
  assert.deepEqual(getInitialView('?mode=workspace', true), { embed: true, version: 'workspace' });
  assert.deepEqual(getInitialView('', false), { embed: false, version: 'chatbot' });
});
