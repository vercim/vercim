'use client';

import { bind, setTheme } from '@anaarsonist/ruido';
import { plastic } from '@anaarsonist/ruido/themes/plastic';
import { useEffect } from 'react';

export function SoundEffects() {
  useEffect(() => {
    setTheme(plastic);
    return bind();
  }, []);

  return null;
}
