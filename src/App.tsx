import { ErrorBoundary } from '@/components/ErrorBoundary';
import { i18n } from '@/lib/i18n';

export function App() {
  return (
    <ErrorBoundary>
      <main>
        <h1>{i18n.app.title}</h1>
      </main>
    </ErrorBoundary>
  );
}
