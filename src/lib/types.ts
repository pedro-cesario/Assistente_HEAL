export type TicketFieldKey =
  | 'nome'
  | 'setor'
  | 'email'
  | 'ramal'
  | 'categoria'
  | 'titulo'
  | 'descricao'
  | 'hostname';

export interface TicketStep {
  key: TicketFieldKey;
  label: string;
  question: string;
  placeholder: string;
  min?: number;
  max: number;
  optional?: boolean;
  quickOptions?: string[];
}

export interface TicketDraft {
  nome: string;
  setor: string;
  email: string;
  ramal: string;
  categoria: string;
  titulo: string;
  descricao: string;
  hostname: string;
}

export type ResetStepKey = 'cpf' | 'birth' | 'password' | 'confirm';

export interface ResetFlowState {
  kind: 'reset';
  step: ResetStepKey;
  cpf: string;
  token: string;
  username: string;
  password: string;
}

export interface TicketFlowState {
  kind: 'ticket';
  index: number;
  data: Partial<TicketDraft>;
}

export type ActiveFlow = ResetFlowState | TicketFlowState | null;

export type MessageKind =
  | 'text'
  | 'masked'
  | 'sensitive-warning'
  | 'ticket-review'
  | 'ticket-receipt'
  | 'reset-receipt';

export interface TicketReceiptData {
  ticketId: string;
  createdAt: string;
  data: TicketDraft;
}

export interface ResetReceiptData {
  username: string;
  completedAt: string;
  protocol: string;
}

export interface ChatMessage {
  id: string;
  role: 'assistant' | 'user';
  kind: MessageKind;
  text: string;
  timestamp: string;
  ticketReview?: TicketDraft;
  ticketReceipt?: TicketReceiptData;
  resetReceipt?: ResetReceiptData;
  quickFollowUps?: Array<{ label: string; action: 'ticket' | 'reset' }>;
  sources?: Array<{ id: number; title: string }>;
  images?: Array<{ url: string; alt: string }>;
}

export interface KnowledgeArticle {
  id: number;
  title: string;
}

export interface SessionRecord {
  id: string;
  type: 'ticket' | 'reset';
  protocol: string;
  title: string;
  subtitle: string;
  createdAt: string;
  ticketData?: TicketDraft;
  username?: string;
}

export interface HistoryTurn {
  role: 'user' | 'assistant';
  content: string;
}
