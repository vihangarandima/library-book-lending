import { Link } from 'react-router-dom';

export function NotFound() {
  return (
    <section className="state-box" aria-labelledby="not-found-heading">
      <h1 id="not-found-heading">Page not found</h1>
      <p>
        We could not find the page you were looking for. It may have been moved or the
        address may be incorrect.
      </p>
      <div className="hero-actions" style={{ justifyContent: 'center' }}>
        <Link to="/" className="btn btn-primary">
          Go to Home
        </Link>
        <Link to="/books" className="btn btn-secondary">
          Browse Catalogue
        </Link>
      </div>
    </section>
  );
}
