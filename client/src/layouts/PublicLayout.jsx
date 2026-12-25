import { useState } from 'react';
import { Link, Outlet } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import Logo from '../components/Logo.jsx';
import Button from '../components/Button.jsx';
import { useAuth } from '../context/AuthContext.jsx';

export const PublicLayout = () => {
  const [menuOpen, setMenuOpen] = useState(false);
  const { isAuthenticated } = useAuth();

  const navLinks = [
    { label: 'Home', href: '/#home' },
    { label: 'How It Works', href: '/#how-it-works' },
    { label: 'Features', href: '/#features' },
    { label: 'About', href: '/#about' },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-sand-50">
      <header className="sticky top-0 z-40 bg-sand-50/85 backdrop-blur-md border-b border-sand-200/80">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-18 py-3.5 flex items-center justify-between gap-4">
          <Logo to="/" />

          <nav className="hidden md:flex items-center gap-7" aria-label="Main navigation">
            {navLinks.map((item) => (
              <a
                key={item.label}
                href={item.href}
                className="text-sm font-medium text-charcoal-600 hover:text-lavender-700 transition-colors"
              >
                {item.label}
              </a>
            ))}
          </nav>

          <div className="hidden md:flex items-center gap-3">
            {isAuthenticated ? (
              <Link to="/dashboard">
                <Button size="sm">Open Dashboard</Button>
              </Link>
            ) : (
              <>
                <Link to="/login">
                  <Button variant="ghost" size="sm">
                    Login
                  </Button>
                </Link>
                <Link to="/register">
                  <Button size="sm">Get Started</Button>
                </Link>
              </>
            )}
          </div>

          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            className="md:hidden p-2 rounded-xl text-charcoal-700 hover:bg-sand-100 transition-colors"
            aria-label={menuOpen ? 'Close menu' : 'Open menu'}
          >
            {menuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>

        {menuOpen && (
          <div className="md:hidden border-t border-sand-200 bg-white px-4 py-4 space-y-3 animate-fade-in">
            {navLinks.map((item) => (
              <a
                key={item.label}
                href={item.href}
                onClick={() => setMenuOpen(false)}
                className="block py-2 text-sm font-medium text-charcoal-700 hover:text-lavender-700"
              >
                {item.label}
              </a>
            ))}
            <div className="pt-2 border-t border-sand-100 flex flex-col gap-2">
              {isAuthenticated ? (
                <Link to="/dashboard" onClick={() => setMenuOpen(false)}>
                  <Button className="w-full">Open Dashboard</Button>
                </Link>
              ) : (
                <>
                  <Link to="/login" onClick={() => setMenuOpen(false)}>
                    <Button variant="secondary" className="w-full">
                      Login
                    </Button>
                  </Link>
                  <Link to="/register" onClick={() => setMenuOpen(false)}>
                    <Button className="w-full">Get Started</Button>
                  </Link>
                </>
              )}
            </div>
          </div>
        )}
      </header>

      <main className="flex-1">
        <Outlet />
      </main>

      <footer className="border-t border-sand-200 bg-white">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-12">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 pb-8 border-b border-sand-100">
            <div className="md:col-span-5 space-y-3">
              <Logo to="/" showTagline />
              <p className="text-sm text-charcoal-500 leading-relaxed max-w-sm">
                A calm, private CBT-inspired cognitive reframing space designed to help you slow
                down, examine thoughts thoughtfully, and build balanced perspectives over time.
              </p>
            </div>

            <div className="md:col-span-3 space-y-2.5">
              <h4 className="text-xs font-semibold uppercase tracking-wider text-charcoal-500">
                Platform
              </h4>
              <ul className="space-y-2 text-sm text-charcoal-600">
                <li>
                  <a href="/#how-it-works" className="hover:text-lavender-700 transition-colors">
                    How It Works
                  </a>
                </li>
                <li>
                  <a href="/#features" className="hover:text-lavender-700 transition-colors">
                    Features
                  </a>
                </li>
                <li>
                  <Link to="/library" className="hover:text-lavender-700 transition-colors">
                    Thinking Traps Library
                  </Link>
                </li>
                <li>
                  <Link to="/register" className="hover:text-lavender-700 transition-colors">
                    Create Account
                  </Link>
                </li>
              </ul>
            </div>

            <div className="md:col-span-4 space-y-2.5">
              <h4 className="text-xs font-semibold uppercase tracking-wider text-charcoal-500">
                Trust &amp; Legal
              </h4>
              <ul className="space-y-2 text-sm text-charcoal-600">
                <li>
                  <Link to="/privacy" className="hover:text-lavender-700 transition-colors">
                    Privacy Policy
                  </Link>
                </li>
                <li>
                  <Link to="/terms" className="hover:text-lavender-700 transition-colors">
                    Terms of Use
                  </Link>
                </li>
                <li>
                  <Link to="/disclaimer" className="hover:text-lavender-700 transition-colors">
                    Wellness Disclaimer
                  </Link>
                </li>
                <li>
                  <Link to="/contact" className="hover:text-lavender-700 transition-colors">
                    Contact
                  </Link>
                </li>
              </ul>
            </div>
          </div>

          <div className="pt-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-charcoal-500">
            <p>&copy; {new Date().getFullYear()} SelfTalkShift. All rights reserved.</p>
            <p className="max-w-lg sm:text-right">
              SelfTalkShift is an educational self-reflection tool, not a replacement for licensed
              therapy, medical diagnosis, or crisis intervention.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default PublicLayout;
