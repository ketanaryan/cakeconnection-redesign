import React from 'react';

interface Props {
  name?: string;
  fallback?: React.ReactNode;
  children: React.ReactNode;
}

/**
 * Isolates a heavy section (WebGL / canvas / video) so a failure there
 * (no WebGL support, GPU context lost, chunk load error) hides only that
 * section instead of blanking the whole page.
 */
export class SectionBoundary extends React.Component<Props, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch(error: unknown) {
    console.error(`[SectionBoundary] "${this.props.name ?? 'section'}" failed to render`, error);
  }

  render() {
    if (this.state.failed) return this.props.fallback ?? null;
    return this.props.children;
  }
}
