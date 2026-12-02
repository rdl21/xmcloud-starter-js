import { createHash } from 'node:crypto';

export function auth0VisitorId(domain: string, subject: string) {
  return createHash('sha256').update(`${domain}:${subject}`).digest('hex');
}
