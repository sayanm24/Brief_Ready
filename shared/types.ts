import type { z } from 'zod';
import type {
  AiItemSchema,
  AiQuestionSchema,
  AiResponseSchema,
  AnalyzeRequestSchema,
  AnalyzeResultSchema,
  ApiErrorSchema,
  QuestionSchema,
  QuoteMatchSchema,
  ReviewItemSchema,
  TrustSummarySchema,
} from './schemas';

export type { CategoryId, ItemStatus, Priority } from './categories';

export type AnalyzeRequest = z.infer<typeof AnalyzeRequestSchema>;
export type AiItem = z.infer<typeof AiItemSchema>;
export type AiQuestion = z.infer<typeof AiQuestionSchema>;
export type AiResponse = z.infer<typeof AiResponseSchema>;
export type QuoteMatch = z.infer<typeof QuoteMatchSchema>;
export type ReviewItem = z.infer<typeof ReviewItemSchema>;
export type Question = z.infer<typeof QuestionSchema>;
export type TrustSummary = z.infer<typeof TrustSummarySchema>;
export type AnalyzeResult = z.infer<typeof AnalyzeResultSchema>;
export type ApiError = z.infer<typeof ApiErrorSchema>;
export type AnalysisMode = AnalyzeResult['mode'];

export interface TrustCheckOutput {
  title: AnalyzeResult['title'];
  items: ReviewItem[];
  questions: Question[];
  trust: TrustSummary;
}

export type ValidationResult = { ok: true; text: string } | { ok: false; error: string };
