import { Icon } from './Icon';
type Props = { dark: boolean; onToggle: () => void };
export function ThemeToggle({ dark, onToggle }: Props) { const label = dark ? 'Ativar modo claro' : 'Ativar modo escuro'; return <button className="theme-button" type="button" aria-label={label} aria-pressed={dark} onClick={onToggle}><Icon name="moon" className="line-icon moon" /><Icon name="sun" className="line-icon sun" /><span>{dark ? 'Modo claro' : 'Modo escuro'}</span></button>; }
