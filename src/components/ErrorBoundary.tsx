import React from 'react';
import styles from './ErrorBoundary.module.css';

declare global {
  interface Window {
    __ERROR_REPORTER__?: (error: Error, info: React.ErrorInfo) => void;
  }
}

interface ErrorBoundaryState {
  hasError: boolean;
  error: Error | null;
}

class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, error };
  }

  static testThrow(
    type: 'render' | 'event' = 'render',
    message?: string
  ): void | (() => never) {
    if (type === 'render') {
      throw new Error(message || 'Manual render error test');
    }
    return () => {
      throw new Error(message || 'Manual event error test');
    };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo): void {
    console.error('ErrorBoundary caught an error:', error, info);
    if (typeof window.__ERROR_REPORTER__ === 'function') {
      window.__ERROR_REPORTER__(error, info);
    }
  }

  handleReload = () => {
    location.reload();
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className={styles.errorBoundaryOverlay}>
          <div className={styles.errorBoundaryCard}>
            <div className={styles.errorBoundaryIcon}>⚠️</div>
            <h1 className={styles.errorBoundaryTitle}>应用出现异常</h1>
            <p className={styles.errorBoundaryMessage}>
              {this.state.error?.message || '发生了未知错误'}
            </p>
            {this.state.error?.stack && (
              <div className={styles.errorBoundaryStack}>
                {this.state.error.stack}
              </div>
            )}
            <button
              onClick={this.handleReload}
              className={styles.errorBoundaryButton}
            >
              重新加载
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
