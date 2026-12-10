import test from 'node:test';
import assert from 'node:assert/strict';
import {
  TICKET_STEPS,
  detectIntent,
  finalizeTicketDraft,
  getPasswordChecks,
  isSensitive,
  isValidCpfLength,
  normalizeCpf,
  validBirth,
  validPassword,
  validateTicketStep,
} from './assistantLogic';
import {
  simulateCreateTicket,
  simulateGeneralReply,
  simulateResetSave,
  simulateResetValidate,
} from './demoApi';

test('sensitive data detector catches CPF, birth date, and inline passwords', () => {
  assert.equal(isSensitive('Meu CPF é 123.456.789-01'), true);
  assert.equal(isSensitive('12345678901'), true);
  assert.equal(isSensitive('Nasci em 15/03/1990'), true);
  assert.equal(isSensitive('minha senha atual é Segredo123!'), true);
  assert.equal(isSensitive('O Tasy está travando na recepção'), false);
});

test('birth date validation accepts valid past calendar dates and rejects invalid ones', () => {
  const ref = new Date(2026, 11, 10);
  assert.equal(validBirth('15/03/1990', ref), true);
  assert.equal(validBirth('29/02/2024', ref), true);
  assert.equal(validBirth('31/02/2024', ref), false);
  assert.equal(validBirth('15/03/2030', ref), false);
  assert.equal(validBirth('1990-03-15', ref), false);
});

test('password checks and validation enforce length, letter, number, and symbol', () => {
  assert.equal(validPassword('Exemplo@1234'), true);
  assert.equal(validPassword('Heal2026'), false);
  assert.equal(validPassword('He@1'), false);
  assert.equal(validPassword('12345678!'), false);

  const checks = getPasswordChecks('Exemplo@1234');
  assert.deepEqual(checks, {
    minLength: true,
    hasLetter: true,
    hasNumber: true,
    hasSymbol: true,
    isValid: true,
  });
});

test('CPF normalization strips punctuation and validates 11 digits', () => {
  assert.equal(normalizeCpf('123.456.789-01'), '12345678901');
  assert.equal(isValidCpfLength('123.456.789-01'), true);
  assert.equal(isValidCpfLength('12345'), false);
});

test('intent detection recognizes ticket opening and password reset requests', () => {
  assert.equal(detectIntent('Preciso redefinir minha senha'), 'reset');
  assert.equal(detectIntent('Quero abrir um chamado para o Tasy'), 'ticket');
  assert.equal(detectIntent('O computador da UTI não liga'), null);
});

test('ticket step validation enforces required bounds, email syntax, and optional skipping', () => {
  const nomeStep = TICKET_STEPS[0];
  assert.equal(validateTicketStep(nomeStep, 'A').ok, false);
  assert.equal(validateTicketStep(nomeStep, 'Mariana Silva').ok, true);

  const emailStep = TICKET_STEPS[2];
  assert.equal(validateTicketStep(emailStep, 'invalido').ok, false);
  assert.equal(validateTicketStep(emailStep, 'mariana@heal.org.br').ok, true);
  const skippedEmail = validateTicketStep(emailStep, 'pular');
  assert.equal(skippedEmail.ok, true);
  assert.equal(skippedEmail.skipped, true);
  assert.equal(skippedEmail.storedValue, '');

  const ramalStep = TICKET_STEPS[3];
  const skippedRamal = validateTicketStep(ramalStep, 'Pular');
  assert.equal(skippedRamal.ok, true);
  assert.equal(skippedRamal.storedValue, 'Não informado');
});

test('simulated demo API handles reset validation, save, ticket creation, and general IT replies', () => {
  const validated = simulateResetValidate('12345678901', '15/03/1990');
  assert.equal(validated.username, 'usuário de demonstração');
  assert.ok(validated.token.startsWith('token-apenas-da-previa'));

  assert.throws(
    () => simulateResetValidate('00000000000', '15/03/1990'),
    /Não consegui confirmar esses dados na prévia/
  );

  const saved = simulateResetSave(validated.token, 'Exemplo@1234', 'Exemplo@1234');
  assert.ok(saved.protocol.startsWith('RS-'));

  const draft = finalizeTicketDraft({
    nome: 'Mariana Silva',
    setor: 'UTI Adulto',
    categoria: 'Sistema Tasy',
    titulo: 'Erro ao imprimir prescrição',
    descricao: 'Ao clicar em imprimir no prontuário o Tasy fecha sozinho.',
  });
  const created = simulateCreateTicket(draft);
  assert.equal(created.ticketId, 'DEMO');

  const tasyReply = simulateGeneralReply('Meu Tasy está muito lento hoje', []);
  assert.match(tasyReply.reply, /Tasy/i);
  assert.equal(tasyReply.quickFollowUps?.[0]?.action, 'ticket');
});
