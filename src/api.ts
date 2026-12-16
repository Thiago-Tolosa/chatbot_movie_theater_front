import type { ApiResponse, Message } from './types';

const configured = import.meta.env.VITE_API_BASE_URL?.trim() || 'http://127.0.0.1:8080';
const endpoint = import.meta.env.DEV ? '/api/v1/messages' : new URL('/api/v1/messages', configured).toString();

export async function askCineClub(message: string, history: Message[], signal: AbortSignal): Promise<string> {
  const response = await fetch(endpoint, { method: 'POST', headers: { 'Content-Type': 'application/json' }, signal, body: JSON.stringify({ message, history }) });
  if (!response.ok) throw new Error('API indisponível');
  const data = await response.json() as ApiResponse;
  if (typeof data.answer !== 'string' || !data.answer.trim()) throw new Error('Resposta vazia');
  return data.answer.trim();
}
