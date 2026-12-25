import { useState } from 'react';
import { NavLink, Outlet, useNavigate, Link } from 'react-router-dom';
import {
  LayoutDashboard,
  Sparkles,
  BookOpen,
  Compass,
  BarChart3,
  User,
  LogOut,
  Menu,
  X,
  Plus,
} from 'lucide-react';
import Logo from '../components/Logo.jsx';
import Button from '../components/Button.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';

const NAV_ITEMS = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/reframe', label: 'Reframe Thought', icon: Sparkles },
  { to: '/journal', label: 'Thought Journal', icon: BookOpen },
  { to: '/thinking-traps', label: 'Thinking Traps', icon: Compass },
  { to: '/analytics', label: 'Progress', icon: BarChart3 },
  { to: '/profile', label: 'Profile & Settings', icon: User },
];

export const AppLayout = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { user, logout } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    toast.success('You have been signed out safely.');
    navigate('/');
  };

  const renderNavLinks = (onNavigate) => (
    <nav className="space-y-1" aria-label="Workspace navigation">
      {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
        <NavLink
          key={to}
          to={to}
          onClick={onNavigate}
          className={({ isActive }) =>
            `flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all ${
              isActive
                ? 'bg-lavender-100 text-lavender-800 shadow-sm'
                : 'text-charcoal-600 hover:bg-sand-100 hover:text-charcoal-900'
            }`
          }
        >
          <Icon className="w-[18px] h-[18px] shrink-0" />
          <span>{label}</span>
        </NavLink>
      ))}
    </nav>
  );

  const initials = user?.name
    ? user.name
        .split(' ')
        .map((n) => n[0])
        .slice(0, 2)
        .join('')
        .toUpperCase()
    : 'ST';

  return (
    <div className="min-h-screen bg-sand-50 flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:flex-col lg:w-64 lg:fixed lg:inset-y-0 bg-white border-r border-sand-200">
        <div className="px-5 py-5 border-b border-sand-100">
          <Logo to="/dashboard" size="sm" />
        </div>

        <div className="flex-1 px-3 py-5 overflow-y-auto space-y-6">
          <Link to="/reframe" className="block">
            <Button className="w-full" size="sm">
              <Plus className="w-4 h-4" />
              New Thought Session
            </Button>
          </Link>

          {renderNavLinks()}
        </div>

        <div className="p-4 border-t border-sand-100 space-y-3">
          <div className="flex items-center gap-3 px-2">
            <div className="w-9 h-9 rounded-full bg-sage-100 text-sage-800 flex items-center justify-center text-xs font-semibold shrink-0">
              {initials}
            </div>
            <div className="min-w-0">
              <p className="text-sm font-semibold text-charcoal-900 truncate">{user?.name}</p>
              <p className="text-xs text-charcoal-500 truncate">{user?.email}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm font-medium text-charcoal-600 hover:bg-rose-50 hover:text-rose-700 transition-colors"
          >
            <LogOut className="w-4 h-4" />
            Sign Out
          </button>
        </div>
      </aside>

      {/* Mobile Drawer */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-50 lg:hidden bg-charcoal-900/35 backdrop-blur-[2px]"
          onClick={() => setSidebarOpen(false)}
        >
          <aside
            className="w-72 max-w-[85vw] h-full bg-white shadow-float flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-4 border-b border-sand-100 flex items-center justify-between">
              <Logo to="/dashboard" size="sm" />
              <button
                type="button"
                onClick={() => setSidebarOpen(false)}
                className="p-1.5 rounded-xl text-charcoal-500 hover:bg-sand-100"
                aria-label="Close navigation menu"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="flex-1 p-4 overflow-y-auto space-y-5">
              <Link to="/reframe" onClick={() => setSidebarOpen(false)} className="block">
                <Button className="w-full" size="sm">
                  <Plus className="w-4 h-4" />
                  New Thought Session
                </Button>
              </Link>
              {renderNavLinks(() => setSidebarOpen(false))}
            </div>
            <div className="p-4 border-t border-sand-100">
              <button
                type="button"
                onClick={handleLogout}
                className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-medium text-charcoal-600 hover:bg-rose-50 hover:text-rose-700"
              >
                <LogOut className="w-4 h-4" />
                Sign Out
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col lg:pl-64 min-w-0">
        {/* Mobile Header */}
        <header className="lg:hidden sticky top-0 z-30 bg-white/90 backdrop-blur-md border-b border-sand-200 px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="p-2 rounded-xl text-charcoal-700 hover:bg-sand-100"
              aria-label="Open menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <Logo to="/dashboard" size="sm" />
          </div>
          <Link to="/reframe">
            <Button size="sm" className="px-3 py-1.5 text-xs">
              <Plus className="w-3.5 h-3.5" />
              New
            </Button>
          </Link>
        </header>

        <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
          <Outlet />
        </main>

        <footer className="max-w-6xl w-full mx-auto px-4 sm:px-6 lg:px-8 pb-6 pt-2">
          <p className="text-[11px] text-charcoal-400 text-center leading-relaxed">
            SelfTalkShift is a self-reflection tool inspired by CBT principles—not a medical
            diagnosis or therapy substitute.{' '}
            <Link to="/disclaimer" className="underline hover:text-charcoal-600">
              Disclaimer
            </Link>{' '}
            ·{' '}
            <Link to="/privacy" className="underline hover:text-charcoal-600">
              Privacy
            </Link>
          </p>
        </footer>
      </div>
    </div>
  );
};

export default AppLayout;
