import '@testing-library/jest-dom';
import { instalarApiFalsa } from './__tests__/apoyo/apiFalsa';

// Antes de cada prueba: navegador limpio y backend falso con los datos iniciales del caso.
beforeEach(() => {
  localStorage.clear();
  instalarApiFalsa();
});

afterEach(() => {
  vi.unstubAllGlobals();
});
