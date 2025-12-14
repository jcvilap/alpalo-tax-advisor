import type { NextPageContext } from 'next';

interface ErrorProps {
  statusCode?: number;
}

function Error({ statusCode }: ErrorProps) {
  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: '#f9fafb',
      fontFamily: 'system-ui, -apple-system, sans-serif',
    }}>
      <div style={{ textAlign: 'center' }}>
        <h1 style={{
          fontSize: '3.75rem',
          fontWeight: 'bold',
          color: '#111827',
          marginBottom: '1rem',
        }}>
          {statusCode || 'Error'}
        </h1>
        <h2 style={{
          fontSize: '1.5rem',
          fontWeight: '500',
          color: '#374151',
          marginBottom: '1rem',
        }}>
          {statusCode === 404
            ? 'Page Not Found'
            : 'An error occurred'}
        </h2>
        <p style={{ color: '#6b7280', marginBottom: '2rem' }}>
          {statusCode === 404
            ? "The page you're looking for doesn't exist."
            : 'Something went wrong. Please try again.'}
        </p>
        <a
          href="/"
          style={{
            display: 'inline-block',
            padding: '0.75rem 1.5rem',
            backgroundColor: '#0284c7',
            color: 'white',
            fontWeight: '500',
            borderRadius: '0.5rem',
            textDecoration: 'none',
          }}
        >
          Back to Calculator
        </a>
      </div>
    </div>
  );
}

Error.getInitialProps = ({ res, err }: NextPageContext) => {
  const statusCode = res ? res.statusCode : err ? err.statusCode : 404;
  return { statusCode };
};

export default Error;
