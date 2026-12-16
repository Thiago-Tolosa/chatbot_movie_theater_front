import { Icon } from './Icon';
import type { Message } from '../types';

export function MessageBubble({ role, text }: Message) {
  const isBot = role === 'bot';
  const content = isBot
    ? text.split(/\*\*([^*\n]+)\*\*/).map((part, index) =>
        index % 2 === 0 ? part : <strong key={index}>{part}</strong>,
      )
    : text;

  return (
    <div className={`turn ${role}`}>
      {isBot && <Icon name="ticket" className="avatar" />}
      <p className="bubble">{content}</p>
    </div>
  );
}
