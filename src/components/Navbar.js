import Link from 'next/link';

// Top navigation bar shown on every page.
export default function Navbar() {
  return (
    <header className="navbar">
      <div className="navbar-inner">
        <Link href="/" className="brand">
          CloudWise
        </Link>
        <nav className="nav-links" aria-label="Main navigation">
          <Link href="/">Home</Link>
          <Link href="/compare">Compare</Link>
          <Link href="/how-we-decide">How We Decide</Link>
        </nav>
      </div>
    </header>
  );
}
