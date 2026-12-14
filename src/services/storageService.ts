import { createDemoState } from '../data/demoData';
import { StudioState } from '../types';

const STORAGE_KEY = 'studioflow_state_v2';

export function loadStudioState(): StudioState {
  if (typeof window === 'undefined' || !window.localStorage) {
    return createDemoState();
  }
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const initial = createDemoState();
      saveStudioState(initial);
      return initial;
    }
    const parsed = JSON.parse(raw) as Partial<StudioState>;
    if (
      !parsed ||
      !Array.isArray(parsed.services) ||
      !Array.isArray(parsed.specialists) ||
      !Array.isArray(parsed.appointments)
    ) {
      const fallback = createDemoState();
      saveStudioState(fallback);
      return fallback;
    }
    return {
      version: parsed.version ?? 1,
      services: parsed.services,
      specialists: parsed.specialists,
      appointments: parsed.appointments,
    };
  } catch {
    const fallback = createDemoState();
    saveStudioState(fallback);
    return fallback;
  }
}

export function saveStudioState(state: StudioState): void {
  if (typeof window === 'undefined' || !window.localStorage) {
    return;
  }
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore quota errors in demo storage
  }
}

export function resetStudioState(baseDate?: Date): StudioState {
  const fresh = createDemoState(baseDate);
  saveStudioState(fresh);
  return fresh;
}
