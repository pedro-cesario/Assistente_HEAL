import { useEffect, useRef, useState } from 'react';
import {
  RESET_STEP_META,
  TICKET_STEPS,
  detectIntent,
  finalizeTicketDraft,
  formatClockTime,
  isSensitive,
  isValidCpfLength,
  normalizeCpf,
  validBirth,
  validPassword,
  validateTicketStep,
} from '../lib/assistantLogic';
import {
  fetchConfig,
  postChat,
  postResetSave,
  postResetValidate,
  postTicket,
} from '../lib/apiClient';
import type {
  ActiveFlow,
  ChatMessage,
  HistoryTurn,
  SessionRecord,
} from '../lib/types';

const STORAGE_KEY = 'heal_session_records_v1';
const TYPING_DELAY_MS = 550;

function pause(ms: number) {
  return new Promise<void>((resolve) => window.setTimeout(resolve, ms));
}

function makeId(prefix: string) {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

function loadRecords(): SessionRecord[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function useHealAssistant() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [history, setHistory] = useState<HistoryTurn[]>([]);
  const [flow, setFlow] = useState<ActiveFlow>(null);
  const [draft, setDraft] = useState('');
  const [busy, setBusy] = useState(false);
  const [isTyping, setIsTyping] = useState(false);
  const [resetAvailable, setResetAvailable] = useState(false);
  const [demoMode, setDemoMode] = useState(false);
  const [records, setRecords] = useState<SessionRecord[]>(() => loadRecords());

  const flowRef = useRef<ActiveFlow>(flow);
  const historyRef = useRef<HistoryTurn[]>(history);
  const resetAvailableRef = useRef(resetAvailable);
  const busyRef = useRef(false);
  const sessionTokenRef = useRef(0);

  flowRef.current = flow;
  historyRef.current = history;
  resetAvailableRef.current = resetAvailable;

  useEffect(() => {
    let active = true;
    void fetchConfig().then((cfg) => {
      if (active) {
        setResetAvailable(cfg.resetAvailable);
        setDemoMode(cfg.demoMode);
      }
    });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(records));
    } catch {
      // Ignore storage quota errors
    }
  }, [records]);

  const appendMessage = (
    msg: Omit<ChatMessage, 'id' | 'timestamp'>,
    recordInHistory = false
  ) => {
    const full: ChatMessage = {
      ...msg,
      id: makeId(msg.role),
      timestamp: formatClockTime(),
    };
    setMessages((prev) => [...prev, full]);
    if (recordInHistory) {
      setHistory((prev) => [
        ...prev,
        { role: msg.role === 'user' ? 'user' : 'assistant', content: msg.text },
      ]);
    }
  };

  const withTyping = async <T,>(
    work: () => Promise<T>,
    token: number
  ): Promise<T | null> => {
    setIsTyping(true);
    const started = Date.now();
    try {
      const result = await work();
      const remaining = Math.max(0, TYPING_DELAY_MS - (Date.now() - started));
      if (remaining > 0) await pause(remaining);
      if (sessionTokenRef.current !== token) return null;
      return result;
    } finally {
      if (sessionTokenRef.current === token) {
        setIsTyping(false);
      }
    }
  };

  const say = async (
    msg: Omit<ChatMessage, 'id' | 'timestamp' | 'role'>,
    token: number,
    recordInHistory = false
  ) => {
    setIsTyping(true);
    await pause(TYPING_DELAY_MS);
    if (sessionTokenRef.current !== token) return;
    setIsTyping(false);
    appendMessage({ ...msg, role: 'assistant' }, recordInHistory);
  };

  const updateFlow = (next: ActiveFlow) => {
    flowRef.current = next;
    setFlow(next);
  };

  const resetConversation = () => {
    sessionTokenRef.current += 1;
    busyRef.current = false;
    setBusy(false);
    setIsTyping(false);
    setMessages([]);
    setHistory([]);
    updateFlow(null);
    setDraft('');
  };

  const startTicketFlow = async (token: number, echoUserLabel?: string) => {
    if (echoUserLabel) {
      appendMessage({ role: 'user', kind: 'text', text: echoUserLabel }, true);
    }
    updateFlow({ kind: 'ticket', index: 0, data: {} });
    await say(
      {
        kind: 'text',
        text: `Perfeito, vamos abrir seu chamado técnico.\n\n${TICKET_STEPS[0].question}`,
      },
      token
    );
  };

  const startResetFlow = async (token: number, echoUserLabel?: string) => {
    if (echoUserLabel) {
      appendMessage({ role: 'user', kind: 'text', text: echoUserLabel }, true);
    }
    if (!resetAvailableRef.current) {
      await say(
        {
          kind: 'text',
          text: 'O reset ficará disponível aqui quando o endereço HTTPS do chatbot estiver ativo.',
        },
        token
      );
      return;
    }
    updateFlow({
      kind: 'reset',
      step: 'cpf',
      cpf: '',
      token: '',
      username: '',
      password: '',
    });
    await say(
      {
        kind: 'text',
        text: 'Certo, vamos cuidar disso com segurança. Seus dados sensíveis serão ocultados no histórico.\n\nPara começar, digite seu CPF (11 dígitos).',
      },
      token
    );
  };

  const cancelCurrentFlow = async (token: number, echoUser = false) => {
    if (echoUser) {
      appendMessage({ role: 'user', kind: 'text', text: 'Cancelar solicitação' });
    }
    updateFlow(null);
    setDraft('');
    await say(
      {
        kind: 'text',
        text: 'Tudo bem, solicitação cancelada. Como posso ajudar você agora?',
        quickFollowUps: [
          { label: 'Abrir chamado', action: 'ticket' },
          { label: 'Reset de senha', action: 'reset' },
        ],
      },
      token
    );
  };

  const handleTicketStepInput = async (rawValue: string, token: number) => {
    const current = flowRef.current;
    if (!current || current.kind !== 'ticket') return;

    if (current.index >= TICKET_STEPS.length) {
      if (!/^confirmar$/i.test(rawValue.trim())) {
        await say(
          {
            kind: 'text',
            text: 'Para registrar o chamado, clique em “Confirmar e abrir chamado” ou digite “confirmar”. Se preferir desistir, digite “cancelar”.',
          },
          token
        );
        return;
      }

      appendMessage({
        role: 'user',
        kind: 'text',
        text: 'Confirmar abertura do chamado',
      });
      const finalData = finalizeTicketDraft(current.data);
      updateFlow(null);

      try {
        const result = await withTyping(() => postTicket(finalData), token);
        if (!result) return;
        const createdAt = formatClockTime();
        appendMessage({
          role: 'assistant',
          kind: 'ticket-receipt',
          text: `Chamado #${result.ticketId} registrado.`,
          ticketReceipt: {
            ticketId: result.ticketId,
            createdAt,
            data: finalData,
          },
        });
        setRecords((prev) => [
          {
            id: makeId('rec'),
            type: 'ticket',
            protocol: result.ticketId,
            title: finalData.titulo,
            subtitle: `${finalData.categoria} · ${finalData.setor}`,
            createdAt,
            ticketData: finalData,
          },
          ...prev,
        ]);
      } catch (err) {
        appendMessage({
          role: 'assistant',
          kind: 'text',
          text:
            err instanceof Error
              ? err.message
              : 'Não foi possível registrar o chamado.',
        });
      }
      return;
    }

    const step = TICKET_STEPS[current.index];
    const validation = validateTicketStep(step, rawValue);
    if (!validation.ok) {
      await say(
        {
          kind: 'text',
          text: validation.error ?? 'Verifique o valor informado e tente novamente.',
        },
        token
      );
      return;
    }

    appendMessage({
      role: 'user',
      kind: 'text',
      text: validation.displayValue,
    });

    const nextData = {
      ...current.data,
      [step.key]: validation.storedValue,
    };
    const nextIndex = current.index + 1;
    updateFlow({ kind: 'ticket', index: nextIndex, data: nextData });

    if (nextIndex < TICKET_STEPS.length) {
      await say({ kind: 'text', text: TICKET_STEPS[nextIndex].question }, token);
    } else {
      const reviewed = finalizeTicketDraft(nextData);
      await say(
        {
          kind: 'ticket-review',
          text: 'Confira os dados antes de abrir o chamado.',
          ticketReview: reviewed,
        },
        token
      );
    }
  };

  const handleResetStepInput = async (rawValue: string, token: number) => {
    const current = flowRef.current;
    if (!current || current.kind !== 'reset') return;

    if (current.step === 'cpf') {
      if (!isValidCpfLength(rawValue)) {
        await say(
          {
            kind: 'text',
            text: 'O CPF precisa ter exatamente 11 dígitos. Confira e digite novamente.',
          },
          token
        );
        return;
      }
      const cpf = normalizeCpf(rawValue);
      appendMessage({ role: 'user', kind: 'masked', text: 'CPF informado (oculto)' });
      updateFlow({ ...current, cpf, step: 'birth' });
      await say(
        {
          kind: 'text',
          text: 'Obrigado. Agora informe sua data de nascimento no formato dd/mm/aaaa.',
        },
        token
      );
      return;
    }

    if (current.step === 'birth') {
      const birth = rawValue.trim();
      if (!validBirth(birth)) {
        await say(
          {
            kind: 'text',
            text: 'Essa data parece incorreta. Digite novamente no formato dd/mm/aaaa (ex.: 15/03/1990).',
          },
          token
        );
        return;
      }

      appendMessage({
        role: 'user',
        kind: 'masked',
        text: 'Data de nascimento informada (oculta)',
      });

      try {
        const validated = await withTyping(
          () => postResetValidate(current.cpf, birth),
          token
        );
        if (!validated) return;
        const resolvedUser = validated.username || 'seu usuário';
        updateFlow({
          kind: 'reset',
          step: 'password',
          cpf: '',
          token: validated.token,
          username: resolvedUser,
          password: '',
        });
        appendMessage({
          role: 'assistant',
          kind: 'text',
          text: `Pronto, confirmei seus dados para ${resolvedUser}. Agora digite uma nova senha seguindo os requisitos exibidos abaixo.`,
        });
      } catch (err) {
        updateFlow({
          kind: 'reset',
          step: 'cpf',
          cpf: '',
          token: '',
          username: '',
          password: '',
        });
        appendMessage({
          role: 'assistant',
          kind: 'text',
          text: `${
            err instanceof Error
              ? err.message
              : 'Não foi possível validar seus dados.'
          } Confira seus dados e digite o CPF novamente.`,
        });
      }
      return;
    }

    if (current.step === 'password') {
      if (!validPassword(rawValue)) {
        await say(
          {
            kind: 'text',
            text: 'A nova senha ainda não atende todos os requisitos: use pelo menos 8 caracteres, incluindo letra, número e símbolo.',
          },
          token
        );
        return;
      }
      appendMessage({
        role: 'user',
        kind: 'masked',
        text: 'Nova senha informada (oculta)',
      });
      updateFlow({ ...current, password: rawValue, step: 'confirm' });
      await say(
        {
          kind: 'text',
          text: 'Certo. Digite a nova senha mais uma vez para confirmar.',
        },
        token
      );
      return;
    }

    if (current.step === 'confirm') {
      appendMessage({
        role: 'user',
        kind: 'masked',
        text: 'Confirmação de senha informada (oculta)',
      });

      if (rawValue !== current.password) {
        updateFlow({ ...current, password: '', step: 'password' });
        await say(
          {
            kind: 'text',
            text: 'As senhas não conferem. Vamos tentar novamente: digite uma nova senha.',
          },
          token
        );
        return;
      }

      const resetToken = current.token;
      const username = current.username;
      const password = current.password;
      updateFlow(null);

      try {
        const saved = await withTyping(
          () => postResetSave(resetToken, password, password),
          token
        );
        if (!saved) return;
        const completedAt = formatClockTime();
        appendMessage({
          role: 'assistant',
          kind: 'reset-receipt',
          text: `Senha alterada com sucesso para ${username}.`,
          resetReceipt: {
            username,
            completedAt,
            protocol: saved.protocol,
          },
        });
        setRecords((prev) => [
          {
            id: makeId('rec'),
            type: 'reset',
            protocol: saved.protocol,
            title: `Reset de senha (${username})`,
            subtitle: 'Acessos e Senhas · Validação segura',
            createdAt: completedAt,
            username,
          },
          ...prev,
        ]);
      } catch (err) {
        appendMessage({
          role: 'assistant',
          kind: 'text',
          text:
            err instanceof Error
              ? err.message
              : 'Não foi possível salvar a nova senha.',
        });
      }
    }
  };

  const handleGeneralInput = async (value: string, token: number) => {
    if (isSensitive(value) || (/\bsenha\b/i.test(value) && !detectIntent(value))) {
      appendMessage({
        role: 'user',
        kind: 'masked',
        text: 'Dado sensível omitido automaticamente',
      });
      await say(
        {
          kind: 'sensitive-warning',
          text: 'Identificamos um CPF, data de nascimento ou senha na mensagem e ocultamos o conteúdo por segurança. Para trocar sua senha, use o fluxo protegido abaixo.',
        },
        token
      );
      return;
    }

    const intent = detectIntent(value);
    if (intent === 'reset') {
      await startResetFlow(token, value);
      return;
    }
    if (intent === 'ticket') {
      await startTicketFlow(token, value);
      return;
    }

    const previous = historyRef.current.slice(-8);
    appendMessage({ role: 'user', kind: 'text', text: value }, true);

    try {
      const response = await withTyping(() => postChat(value, previous), token);
      if (!response) return;
      appendMessage(
        {
          role: 'assistant',
          kind: 'text',
          text: response.reply,
          sources: response.sources,
          images: response.images,
          quickFollowUps: response.quickFollowUps,
        },
        true
      );
      if (response.intent === 'reset') {
        await startResetFlow(token);
      } else if (response.intent === 'ticket') {
        await startTicketFlow(token);
      }
    } catch (err) {
      await say(
        {
          kind: 'text',
          text:
            err instanceof Error
              ? err.message
              : 'Não foi possível enviar sua mensagem agora.',
        },
        token
      );
    }
  };

  const runAction = async (work: (token: number) => Promise<void>) => {
    if (busyRef.current) return;
    const token = sessionTokenRef.current;
    busyRef.current = true;
    setBusy(true);
    try {
      await work(token);
    } finally {
      if (sessionTokenRef.current === token) {
        busyRef.current = false;
        setBusy(false);
      }
    }
  };

  const submitDraft = (overrideValue?: string) => {
    if (busyRef.current) return;
    const isSecret =
      flowRef.current?.kind === 'reset' &&
      RESET_STEP_META[flowRef.current.step].secret;
    const raw = overrideValue ?? draft;
    const value = isSecret ? raw : raw.trim();
    if (!value) return;

    setDraft('');

    void runAction(async (token) => {
      if (flowRef.current && /^cancelar$/i.test(value.trim())) {
        await cancelCurrentFlow(token, true);
        return;
      }
      if (flowRef.current?.kind === 'reset') {
        await handleResetStepInput(value, token);
        return;
      }
      if (flowRef.current?.kind === 'ticket') {
        await handleTicketStepInput(value, token);
        return;
      }
      await handleGeneralInput(value, token);
    });
  };

  const startTicketAction = () => {
    setDraft('');
    void runAction(async (token) => {
      await startTicketFlow(token, 'Abrir chamado');
    });
  };

  const startResetAction = () => {
    setDraft('');
    void runAction(async (token) => {
      await startResetFlow(token, 'Reset de senha');
    });
  };

  const sendQuickPrompt = (prompt: string) => {
    setDraft('');
    void runAction(async (token) => {
      if (flowRef.current) {
        updateFlow(null);
      }
      await handleGeneralInput(prompt, token);
    });
  };

  const cancelFlowAction = () => {
    setDraft('');
    void runAction(async (token) => {
      await cancelCurrentFlow(token, true);
    });
  };

  const secretMode = Boolean(
    flow?.kind === 'reset' && RESET_STEP_META[flow.step].secret
  );

  let composerPlaceholder = 'Escreva uma mensagem...';
  if (flow?.kind === 'reset') {
    composerPlaceholder = RESET_STEP_META[flow.step].placeholder;
  } else if (flow?.kind === 'ticket') {
    const currentStep = TICKET_STEPS[flow.index];
    composerPlaceholder = currentStep
      ? currentStep.placeholder
      : 'Digite “confirmar” ou clique no botão acima...';
  }

  const latestReviewMessageId =
    flow?.kind === 'ticket' && flow.index >= TICKET_STEPS.length
      ? [...messages].reverse().find((m) => m.kind === 'ticket-review')?.id ?? null
      : null;

  return {
    messages,
    flow,
    draft,
    setDraft,
    busy,
    isTyping,
    demoMode,
    records,
    clearRecords: () => setRecords([]),
    secretMode,
    composerPlaceholder,
    latestReviewMessageId,
    resetConversation,
    submitDraft,
    startTicketAction,
    startResetAction,
    sendQuickPrompt,
    confirmTicketAction: () => submitDraft('confirmar'),
    cancelFlowAction,
    skipStepAction: () => submitDraft('pular'),
  };
}
