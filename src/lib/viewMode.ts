export type AppVersion = 'chatbot' | 'workspace';

const TASY_ORIGINS = new Set([
  'http://tasy.heal.br', 'https://tasy.heal.br',
  'http://tasyhml.heal.br', 'https://tasyhml.heal.br',
]);

export function getInitialView(search: string, referrer: string, embedded: boolean): AppVersion {
  const mode = new URLSearchParams(search).get('mode');
  let fromTasy = false;
  try { fromTasy = TASY_ORIGINS.has(new URL(referrer).origin); } catch { /* Sem referenciador. */ }
  if (fromTasy || (embedded && mode === 'chatbot')) return 'chatbot';
  return 'workspace';
}
