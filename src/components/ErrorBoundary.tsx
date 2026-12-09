import { Component, type ErrorInfo, type ReactNode } from "react";

type ErrorBoundaryProps = {
  children: ReactNode;
  /** Rendered instead of the children if they throw. Defaults to nothing. */
  fallback?: ReactNode;
  /** Label used in the console message to identify what failed. */
  name?: string;
};

type ErrorBoundaryState = { failed: boolean };

/**
 * Contains a crash to the part of the page that caused it. Without a
 * boundary, an error in any one effect (e.g. a WebGL background the browser
 * refuses to create) unmounts the entire site and leaves a blank page.
 * React only supports error boundaries as class components.
 */
class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { failed: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { failed: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error(
      `[ErrorBoundary${this.props.name ? `: ${this.props.name}` : ""}]`,
      error,
      info.componentStack,
    );
  }

  render() {
    if (this.state.failed) return this.props.fallback ?? null;
    return this.props.children;
  }
}

export default ErrorBoundary;
