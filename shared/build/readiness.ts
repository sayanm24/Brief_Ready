import type { Readiness } from '../briefModel';
import type { AnalyzeResult } from '../types';

export function computeReadiness(result: AnalyzeResult): Readiness {
  return {
    confirmed: result.items.filter((i) => i.status === 'confirmed').length,
    total: result.items.length,
  };
}
