import type { VercelRequest, VercelResponse } from '@vercel/node';
import { handleAnalyze } from '../server/handler';

function clientIp(req: VercelRequest): string {
  const forwarded = req.headers['x-forwarded-for'];
  const first = (Array.isArray(forwarded) ? forwarded[0] : forwarded)?.split(',')[0]?.trim();
  return first || req.socket?.remoteAddress || 'unknown';
}

export default async function handler(req: VercelRequest, res: VercelResponse): Promise<void> {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    res.status(405).json({ error: 'Please send a POST request.' });
    return;
  }
  const { status, json } = await handleAnalyze(req.body, clientIp(req));
  res.status(status).json(json);
}
