import Navbar from './Navbar';
import Footer from './Footer';

export default function Layout({ children }) {
  return (
    <div className="app-shell">
      <Navbar />
      <main className="page">
        <div className="container">{children}</div>
      </main>
      <Footer />
    </div>
  );
}
