import { Icon } from './Icon';
import type { Message } from '../types';
export function MessageBubble({ role, text }: Message) { return <div className={`turn ${role}`}>{role === 'bot' && <Icon name="ticket" className="avatar" />}<p className="bubble">{text}</p></div>; }
