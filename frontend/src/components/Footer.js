import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container footer-grid">
        <div>
          <div className="brand" style={{ marginBottom: '0.75rem' }}>
            <span className="brand-mark" />
            BookShare
          </div>
          <p className="muted" style={{ maxWidth: '28rem', margin: 0 }}>
            A campus book exchange for students — share textbooks, borrow what you need, and keep learning
            circulating.
          </p>
        </div>
        <div>
          <h4 style={{ marginTop: 0 }}>Explore</h4>
          <p>
            <Link to="/browse">Browse books</Link>
          </p>
          <p>
            <Link to="/register">Create account</Link>
          </p>
          <p>
            <Link to="/login">Sign in</Link>
          </p>
        </div>
        <div>
          <h4 style={{ marginTop: 0 }}>Support</h4>
          <p className="muted">support@bookshare.edu</p>
          <p className="muted">Terms · Privacy · Campus guidelines</p>
        </div>
      </div>
    </footer>
  );
}
