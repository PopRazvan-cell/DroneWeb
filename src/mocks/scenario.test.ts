import { afterEach, describe, expect, it } from 'vitest';
import {
  getActiveMockScenario,
  parseMockScenario,
  resetMockScenarioSettings,
  setMockScenarioOverride,
} from './scenario';

afterEach(() => {
  resetMockScenarioSettings();
  window.history.replaceState({}, '', '/');
});

describe('parseMockScenario', () => {
  it('recunoaște cele trei scenarii din query string', () => {
    expect(parseMockScenario('?mock=empty')).toBe('empty');
    expect(parseMockScenario('?foo=1&mock=error')).toBe('error');
    expect(parseMockScenario('?mock=slow')).toBe('slow');
  });

  it('ignoră valorile necunoscute sau lipsa parametrului', () => {
    expect(parseMockScenario('')).toBeNull();
    expect(parseMockScenario('?mock=unknown')).toBeNull();
    expect(parseMockScenario('?mock=')).toBeNull();
  });
});

describe('getActiveMockScenario', () => {
  it('citește scenariul din URL-ul paginii când nu există override', () => {
    window.history.replaceState({}, '', '/?mock=error');

    expect(getActiveMockScenario()).toBe('error');
  });

  it('preferă override-ul setat programatic', () => {
    window.history.replaceState({}, '', '/?mock=error');
    setMockScenarioOverride('slow');

    expect(getActiveMockScenario()).toBe('slow');
  });
});
