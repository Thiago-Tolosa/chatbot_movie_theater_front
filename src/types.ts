export type Role = 'visitor' | 'bot';
export type Message = { role: Role; text: string };
export type ApiResponse = { answer?: unknown };
