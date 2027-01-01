type Preference = 'motion' | 'sound';

const storageKeys = {
  motion: 'vercim:motion',
  sound: 'vercim:sound',
};

const listeners = new Set<() => void>();
let systemMotion: MediaQueryList | undefined;
let choices: Partial<Record<Preference, boolean>> = {};
let motionEnabled = true;
let soundEnabled = true;

function readChoice(preference: Preference) {
  try {
    const value = window.localStorage.getItem(storageKeys[preference]);
    return value === 'on' ? true : value === 'off' ? false : undefined;
  } catch {
    return choices[preference];
  }
}

function syncPreferences() {
  const motion = choices.motion ?? !systemMotion?.matches;
  const sound = choices.sound ?? true;
  const changed = motion !== motionEnabled || sound !== soundEnabled;

  motionEnabled = motion;
  soundEnabled = sound;
  document.documentElement.dataset.motion = motion ? 'on' : 'off';

  if (changed) {
    for (const listener of listeners) listener();
  }
}

export function initializePreferences() {
  if (systemMotion) return;

  systemMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  choices = { motion: readChoice('motion'), sound: readChoice('sound') };
  syncPreferences();

  systemMotion.addEventListener('change', syncPreferences);
  window.addEventListener('storage', event => {
    if (event.key === null || event.key === storageKeys.motion || event.key === storageKeys.sound) {
      choices = { motion: readChoice('motion'), sound: readChoice('sound') };
      syncPreferences();
    }
  });
}

export function getMotionEnabled() {
  initializePreferences();
  return motionEnabled;
}

export function getSoundEnabled() {
  initializePreferences();
  return soundEnabled;
}

export function subscribePreferences(listener: () => void) {
  initializePreferences();
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function setPreference(preference: Preference, enabled: boolean) {
  initializePreferences();
  choices[preference] = enabled;
  try {
    window.localStorage.setItem(storageKeys[preference], enabled ? 'on' : 'off');
  } catch {
    // Keep the choice for this page when storage is unavailable.
  }
  syncPreferences();
}

export function getDefaultPreference() {
  return true;
}
