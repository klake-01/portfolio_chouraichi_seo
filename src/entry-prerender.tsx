/**
 * Build-time render entry (scripts/prerenderContent.ts): renders the real page for the current
 * window.location (a jsdom window set up by the script) so the static HTML carries the full
 * content and links that visitors see. React's static prerender waits for lazy pages to load.
 */
import { prerenderToNodeStream } from 'react-dom/static';
import App from './App';

export async function renderCurrentUrl(): Promise<string> {
  // Infinity: never outline a large Suspense boundary into a hidden segment moved by a script
  // (progressive streaming); crawlers without JavaScript must see the content inside <main>.
  const { prelude } = await prerenderToNodeStream(<App />, { progressiveChunkSize: Number.POSITIVE_INFINITY });
  const chunks: Buffer[] = [];
  for await (const chunk of prelude) chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
  return Buffer.concat(chunks).toString('utf8');
}
