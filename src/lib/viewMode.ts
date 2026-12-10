export type AppVersion = 'chatbot' | 'workspace';

export function getInitialView(search: string, embedded: boolean): { embed: boolean; version: AppVersion } {
  const mode = new URLSearchParams(search).get('mode');
  if (mode === 'chatbot') return { embed: true, version: 'chatbot' };
  if (mode === 'workspace') return { embed: true, version: 'workspace' };
  if (embedded) return { embed: true, version: 'chatbot' };
  return { embed: false, version: 'chatbot' };
}
