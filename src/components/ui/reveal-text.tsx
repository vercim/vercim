import { revealDelay } from '@/components/ui/reveal-style';

interface RevealTextProps {
  as?: 'h2' | 'p';
  id?: string;
  className: string;
  delay?: number;
  children: string;
}

export function RevealText({ as: Tag = 'p', id, className, delay = 0, children }: RevealTextProps) {
  return (
    <Tag id={id} className={`reveal-text ${className}`} style={revealDelay(delay)}>
      {children}
    </Tag>
  );
}
