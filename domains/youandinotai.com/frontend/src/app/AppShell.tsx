import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  Calendar,
  Compass,
  Heart,
  HeartHandshake,
  LogOut,
  MessageCircle,
  Plus,
  ShieldCheck,
  Sparkles,
  User,
  Users,
  Video,
  Wand2,
} from 'lucide-react';

import { useAuth } from '../lib/auth';

export const MOBILE_NAV = [
  { to: '/app', icon: Compass, label: 'Discover', end: true },
  { to: '/app/inbox', icon: MessageCircle, label: 'Messages' },
  { to: '/app/boards', icon: Users, label: 'Boards' },
  { to: '/app/create', icon: Plus, label: 'Create', center: true },
  { to: '/app/matches', icon: Heart, label: 'Matches' },
  { to: '/app/profile', icon: User, label: 'Profile' },
] as const;

const DESKTOP_NAV = [
  { to: '/app', icon: Compass, label: 'Discover', end: true },
  { to: '/app/matches', icon: Heart, label: 'Matches' },
  { to: '/app/inbox', icon: MessageCircle, label: 'Messages' },
  { to: '/app/verify', icon: ShieldCheck, label: 'Verify' },
  { to: '/app/boards', icon: Users, label: 'Boards' },
  { to: '/app/events', icon: Calendar, label: 'Events' },
  { to: '/app/volunteer', icon: HeartHandshake, label: 'Volunteer' },
  { to: '/app/usa', icon: MessageCircle, label: 'USA chat' },
  { to: '/app/create', icon: Wand2, label: 'Create' },
  { to: '/app/video-lobby', icon: Video, label: 'Video' },
  { to: '/app/avatar', icon: Sparkles, label: 'Animate' },
  { to: '/app/preorder', icon: Sparkles, label: 'Elite' },
  { to: '/app/profile', icon: User, label: 'Profile' },
] as const;

function navDesktop(isActive: boolean) {
  return `km-nav-item ${isActive ? 'km-nav-item-active' : ''}`;
}

export function AppShell() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <div className="km-shell min-h-screen text-[var(--km-text)] md:flex">
      {/* Desktop rail */}
      <aside className="hidden md:flex fixed inset-y-0 left-0 z-40 w-72 flex-col border-r border-[#3A3F45] bg-[#12151A]">
        <div className="border-b border-[#3A3F45] px-6 py-6">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <span className="km-heart-mark" aria-hidden>
                ♥
              </span>
              <div>
                <div className="font-display text-lg font-bold tracking-tight text-[#F4F1EA]">
                  YouAndINotAI
                </div>
              </div>
            </div>
          </div>
          <p className="mt-3 text-sm text-[#C9CBCE]">
            Adults 18+. Direct messaging. One bot check for everyone.
          </p>
        </div>

        <nav className="flex-1 space-y-1.5 overflow-y-auto px-3 py-4">
          {DESKTOP_NAV.map(item => (
            <NavLink
              key={item.to}
              to={item.to}
              end={'end' in item ? item.end : false}
              className={({ isActive }) => navDesktop(isActive)}
            >
              <item.icon size={18} />
              <span>{item.label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="space-y-3 border-t border-[#3A3F45] px-4 py-5">
          <div className="km-card px-4 py-3">
            <div className="font-mono text-[0.65rem] font-semibold uppercase tracking-[0.18em] text-[#FFD21E]">
              Signed in
            </div>
            <div className="mt-1 truncate text-sm font-semibold text-[#F4F1EA]">
              {user?.display_name || user?.email || 'Member'}
            </div>
            {user?.bot_shield_verified ? (
              <div className="mt-1 text-xs text-[#9DA3AA]">Verified</div>
            ) : (
              <NavLink
                to="/app/verify"
                className="mt-1 block text-xs font-semibold text-[#FFD21E] hover:underline"
              >
                Finish your human check
              </NavLink>
            )}
          </div>
          <button
            onClick={handleLogout}
            className="km-btn-ghost w-full justify-start gap-3"
          >
            <LogOut size={18} />
            Sign out
          </button>
        </div>
      </aside>

      <div className="flex-1 md:ml-72">
        {/* Mobile top bar */}
        <header className="sticky top-0 z-40 border-b border-[#3A3F45] bg-[#0A0B0D]/95 px-4 py-3 backdrop-blur-md md:hidden">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <span className="km-heart-mark text-lg" aria-hidden>
                ♥
              </span>
              <div>
                <div className="font-display text-base font-bold tracking-tight text-[#F4F1EA] max-[430px]:sr-only">
                  YouAndINotAI
                </div>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <NavLink to="/app/verify" className="km-chip">
                {user?.bot_shield_verified ? 'Verified' : 'Verify'}
              </NavLink>
              <NavLink to="/app/events" className="km-chip">
                Events
              </NavLink>
              <NavLink to="/app/preorder" className="km-chip">
                Elite
              </NavLink>
              <NavLink
                to="/app/profile"
                className="flex h-10 w-10 items-center justify-center rounded-lg border border-[#3A3F45] bg-[#12151A] text-[#F4F1EA]"
              >
                <User size={18} />
              </NavLink>
            </div>
          </div>
        </header>

        {/* Mobile unverified status banner */}
        {!user?.bot_shield_verified && (
          <div className="border-b border-[#3A3F45] bg-[#12151A] px-4 py-2 flex items-center justify-between text-xs md:hidden">
            <span className="truncate text-[#9DA3AA] mr-2">
              {user?.display_name || user?.email || 'Member'}
            </span>
            <NavLink
              to="/app/verify"
              className="shrink-0 font-semibold text-[#FFD21E] hover:underline"
            >
              Finish your human check
            </NavLink>
          </div>
        )}

        <main className="km-workspace min-h-screen pb-28 md:pb-10">
          <Outlet />
        </main>

        {/* Mobile bottom nav — Discover / Messages / Boards / Create / Matches / Profile */}
        <nav className="fixed bottom-0 left-0 right-0 z-50 border-t border-[var(--km-border)] bg-[var(--km-bg)]/92 px-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] pt-2 backdrop-blur-xl md:hidden">
          <div className="grid grid-cols-6 items-end gap-1">
            {MOBILE_NAV.map(item => {
              const isCenter = 'center' in item && item.center;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={'end' in item ? item.end : false}
                  aria-label={isCenter ? item.label : undefined}
                  className={({ isActive }) =>
                    isCenter
                      ? `km-fab-nav ${isActive ? 'km-fab-nav-active' : ''}`
                      : `km-bottom-item ${isActive ? 'km-bottom-item-active' : ''}`
                  }
                >
                  <item.icon size={isCenter ? 22 : 18} />
                  {!isCenter && <span>{item.label}</span>}
                </NavLink>
              );
            })}
          </div>
        </nav>
      </div>
    </div>
  );
}
