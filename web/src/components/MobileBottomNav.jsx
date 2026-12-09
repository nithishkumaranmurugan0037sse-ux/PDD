import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { LayoutDashboard, UploadCloud, HeartPulse, Activity, BookOpen } from 'lucide-react';

export default function MobileBottomNav() {
  const { isAuthenticated } = useAuth();
  const location = useLocation();
  const isActive = (p) => location.pathname === p;

  if (!isAuthenticated) return null;

  const items = [
    { to: '/dashboard', label: 'Home', Icon: LayoutDashboard },
    { to: '/upload-vcf', label: 'VCF', Icon: UploadCloud },
    { to: '/lifestyle', label: 'Habits', Icon: HeartPulse },
    { to: '/results', label: 'Results', Icon: Activity },
    { to: '/diseases', label: 'Library', Icon: BookOpen },
  ];

  return (
    <nav
      aria-label="Mobile Portal Navigation"
      className="md:hidden fixed bottom-0 left-0 right-0 z-50 bg-white border-t border-slate-200 flex justify-around items-center py-1.5 shadow-lg"
    >
      {items.map(({ to, label, Icon }) => (
        <Link
          key={to}
          to={to}
          className={`flex flex-col items-center gap-0.5 px-3 py-1 rounded-lg text-[10px] font-semibold ${
            isActive(to) ? 'text-teal-600' : 'text-slate-500'
          }`}
        >
          <Icon className="w-5 h-5" />
          <span>{label}</span>
        </Link>
      ))}
    </nav>
  );
}
