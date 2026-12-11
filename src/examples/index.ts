import type { AnalyzeResult } from '../../shared/types';
import bakery from './bakery-website.json';
import clinic from './clinic-booking.json';
import event from './event-site.json';

export interface Example {
  id: string;
  label: string;
  description: string;
  text: string;
  result: AnalyzeResult;
}

export const EXAMPLES: Example[] = [bakery, clinic, event] as Example[];
