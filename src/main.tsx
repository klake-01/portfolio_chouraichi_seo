import { createRoot, hydrateRoot } from 'react-dom/client';
import App from './App.tsx';
import './index.css';

const container = document.getElementById('root')!;
const currentPath = window.location.pathname.replace(/\/+$/, '') || '/';
const isPrerendered = container.dataset.prerendered === currentPath;

if (isPrerendered && container.dataset.render !== 'client') {
  // Pages prerendered at build time (scripts/prerenderContent.ts) carry their path in
  // data-prerendered: hydrate that markup.
  hydrateRoot(container, <App />, {
    // React recovers from a mismatch by rendering that part on the client; keep a trace so the
    // E2E hydration check (and DevTools) can see it instead of it passing silently.
    onRecoverableError(error) {
      const w = window as Window & { __ycHydrationErrors?: string[] };
      (w.__ycHydrationErrors ||= []).push(String((error as Error)?.message || error).slice(0, 300));
      if (import.meta.env.DEV) console.warn('[hydration]', error);
    }
  });
} else {
  // Blog hubs (data-render="client"): nginx included the article list + its data, which is not
  // React markup. Keep the data as the hub's first state, then render from scratch. Any other URL
  // served with a page's HTML (the admin SPA uses the home file) is rendered from scratch too.
  const hubData = document.getElementById('blog-hub-data');
  if (hubData?.textContent) {
    try {
      (window as Window & { __ycBlogHubData?: unknown }).__ycBlogHubData = JSON.parse(hubData.textContent);
    } catch {
      /* malformed include: the hub fetches the list itself */
    }
  }
  container.textContent = '';
  createRoot(container).render(<App />);
}
