type Props = { name: string; className?: string };
export function Icon({ name, className = 'line-icon' }: Props) { return <svg className={className} aria-hidden="true"><use href={`#icon-${name}`} /></svg>; }
