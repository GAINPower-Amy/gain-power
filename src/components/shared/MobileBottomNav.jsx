import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { base44 } from '@/api/base44Client';
import { Home, Search, Briefcase, MessageSquare, User } from 'lucide-react';

const NAV_ITEMS = [
  { path: '/', label: 'Home', icon: Home },
  { path: '/Directory', label: 'Explore', icon: Search },
  { path: '/Jobs', label: 'Jobs', icon: Briefcase },
  { path: '/Messages', label: 'Messages', icon: MessageSquare },
  { path: '/CandidateProfile', label: 'Profile', icon: User },
];

export default function MobileBottomNav() {
  const location = useLocation();
  const [isAuth, setIsAuth] = useState(false);

  useEffect(() => {
    base44.auth.isAuthenticated().then(setIsAuth);
  }, []);

  // Only show on mobile
  if (!isAuth) return null;

  const filteredItems = NAV_ITEMS.filter(item => {
    if (item.path === '/Messages' && !isAuth) return false;
    return true;
  });

  return (
    <nav className="lg:hidden fixed bottom-0 left-0 right-0 z-50 bg-white border-t border-black/10 safe-area-bottom">
      <div className="flex items-center justify-around h-14">
        {filteredItems.map((item) => {
          const isActive = location.pathname === item.path || 
            (item.path !== '/' && location.pathname.startsWith(item.path));
          const Icon = item.icon;

          return (
            <Link
              key={item.path}
              to={item.path}
              className={`flex flex-col items-center justify-center gap-0.5 px-3 py-1.5 min-w-0 transition-colors ${
                isActive ? 'text-black' : 'text-black/40'
              }`}
            >
              <Icon className={`w-5 h-5 ${isActive ? '' : ''}`} />
              <span className={`text-[10px] font-semibold ${isActive ? 'text-black' : 'text-black/40'}`}>
                {item.label}
              </span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}