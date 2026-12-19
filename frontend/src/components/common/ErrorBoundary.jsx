import React from 'react';

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, info) {
    console.error('UI ErrorBoundary caught:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className='flex min-h-screen flex-col items-center justify-center bg-paper-50 px-6 text-center'>
          <h1 className='font-serif text-3xl font-bold text-ink-900'>
            Something went unexpectedly wrong
          </h1>
          <p className='mt-3 max-w-md text-sm text-ink-500'>
            {this.state.error?.message || 'Please reload the page to continue.'}
          </p>
          <button
            type='button'
            onClick={() => window.location.assign('/')}
            className='btn-primary mt-6'
          >
            Return to Storefront
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

export default ErrorBoundary;
