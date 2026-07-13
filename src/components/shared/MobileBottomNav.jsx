import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { base44 } from '@/api/base44Client';
import { Home, Search, Briefcase, MessageSquare, User, Store, Newspaper } from 'lucide-react';

const NAV_ITEMS = [
  { path: '/', label: 'Home', icon: Home },
  { path: '/ActivityFeed', label: 'Feed', icon: Newspaper },
  { path: '/Jobs', label: 'Jobs', icon: Briefcase },
  { path: '/Directory', label: 'Explore', icon: Search },
  { path: '/CandidateProfile', label: 'Profile', icon: User },
];

export default function MobileBottomNav() {
  const location = useLocation();
  const [isAuth, setIsAuth] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    base44.auth.isAuthenticated().then(setIsAuth);
  }, []);

  // Poll unread messages periodically
  useEffect(() => {
    if (!isAuth) return;
    const fetchUnread = () => {
      base44.entities.Conversation.filter({ unread_count: { $gt: 0 } })
        .then(convs => {
          const total = convs.reduce((sum, c) => sum + (c.unread_count || 0), 0);
          setUnreadCount(total);
        })
        .catch(() => {});
    };
    fetchUnread();
    const interval = setInterval(fetchUnread, 30000); // poll every 30s
    return () => clearInterval(interval);
  }, [isAuth]);

  if (!isAuth) return null;

  return (
    <nav className="lg:hidden fixed bottom-0 left-0 right-0 z-50 bg-white border-t border-black/10 safe-area-bottom">
      <div className="flex items-center justify-around h-14">
        {NAV_ITEMS.map((item) => {
          const isActive = location.pathname === item.path || 
            (item.path !== '/' && location.pathname.startsWith(item.path));
          const Icon = item.icon;
          const showBadge = item.path === '/Messages' && unreadCount > 0;

          return (
            <Link
              key={item.path}
              to={item.path}
              className={`flex flex-col items-center justify-center gap-0.5 px-3 py-1.5 min-w-0 transition-colors relative ${
                isActive ? 'text-black' : 'text-black/40'
              }`}
            >
              <Icon className="w-5 h-5" />
              {showBadge && (
                <span className="absolute top-0.5 right-0.5 min-w-[18px] h-[18px] bg-[#eb00b0] text-white text-[10px] font-bold rounded-full flex items-center justify-center px-1">
                  {unreadCount > 99 ? '99+' : unreadCount}
                </span>
              )}
              <span className="text-[10px] font-semibold">
                {item.label}
              </span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}