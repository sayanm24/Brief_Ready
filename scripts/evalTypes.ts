import { z } from 'zod';
import { StatusSchema } from '../shared/schemas';

export const EvalCaseSchema = z.object({
  name: z.string(),
  text: z.string(),
  expected: z.array(z.object({ quote: z.string(), status: StatusSchema })),
});
