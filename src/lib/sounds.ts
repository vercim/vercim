import { play } from '@anaarsonist/ruido';

export function playHover() {
  play('select', { emphasis: 'subtle', volume: 0.35, pitch: 3 });
}
