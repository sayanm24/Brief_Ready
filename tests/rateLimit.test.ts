import { beforeEach, describe, expect, it } from 'vitest';
import { RATE_LIMIT_MESSAGE, allowRequest, resetRateLimit } from '../server/rateLimit';

describe('rateLimit', () => {
  beforeEach(resetRateLimit);

  it('allows 10 a minute then blocks', () => {
    for (let i = 0; i < 10; i += 1) expect(allowRequest('1.1.1.1', 1000 + i)).toBe(true);
    expect(allowRequest('1.1.1.1', 2000)).toBe(false);
    expect(RATE_LIMIT_MESSAGE).toContain('10 reviews a minute');
  });
  it('tracks each IP separately', () => {
    for (let i = 0; i < 10; i += 1) allowRequest('a', 1000);
    expect(allowRequest('b', 1000)).toBe(true);
  });
  it('slides the window', () => {
    for (let i = 0; i < 10; i += 1) allowRequest('a', 1000);
    expect(allowRequest('a', 61_001)).toBe(true);
  });
});
