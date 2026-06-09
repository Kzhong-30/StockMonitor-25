import React, { useEffect } from 'react';
import ErrorBoundary from './ErrorBoundary';

export const ErrorBoundaryTestHarness: React.FC<{
  mode: 'render' | 'effect' | 'event' | 'off';
  onErrorReported?: (ok: boolean) => void;
}> = ({ mode, onErrorReported }) => {
  useEffect(() => {
    window.__ERROR_REPORTER__ = (error, info) => {
      if (onErrorReported) onErrorReported(!!error.message && !!info.componentStack);
    };
    return () => {
      delete (window as { __ERROR_REPORTER__?: unknown }).__ERROR_REPORTER__;
    };
  }, [onErrorReported]);

  if (mode === 'render') {
    return (
      <ErrorBoundary>
        <ThrowOnRender />
      </ErrorBoundary>
    );
  }

  if (mode === 'off') return <div data-testid="off">idle</div>;

  return (
    <ErrorBoundary>
      <div>
        {mode === 'effect' && <EffectThrow />}
        {mode === 'event' && (
          <button data-testid="thrower" onClick={ErrorBoundary.testThrow('event')!}>
            click
          </button>
        )}
      </div>
    </ErrorBoundary>
  );
};

const ThrowOnRender: React.FC = () => {
  ErrorBoundary.testThrow('render', 'Render test thrown');
  return null;
};

const EffectThrow: React.FC = () => {
  useEffect(() => {
    const t = setTimeout(() => {
      (ErrorBoundary.testThrow('event', 'Effect test thrown') as () => never)();
    }, 0);
    return () => clearTimeout(t);
  }, []);
  return null;
};

export default ErrorBoundaryTestHarness;
