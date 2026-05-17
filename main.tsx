import React, { useState, useEffect, FormEvent } from 'react';
import { BrowserRouter, Routes, Route, Navigate, Link, useLocation } from 'react-router-dom';
import { onAuthStateChanged, signInAnonymously } from 'firebase/auth';
import { auth } from '@/src/lib/firebase';
import { Layout, Shield, Lock, LogOut, Radio, Package, LayoutDashboard, ChevronRight, Calendar, Moon, Sun, Menu, X } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '@/src/lib/utils';
import TaskModule from '@/src/components/TaskModule';
import InventoryModule from '@/src/components/InventoryModule';
import Dashboard from '@/src/components/Dashboard';
import SocialScheduleModule from '@/src/components/SocialScheduleModule';

type UserRole = 'admin' | 'employee' | null;

export default function App() {
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    return localStorage.getItem('alqaed_theme') as 'light' | 'dark' || 'dark';
  });

  const [role, setRole] = useState<UserRole>(() => {
    return localStorage.getItem('alqaed_auth_role') as UserRole || null;
  });

  useEffect(() => {
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
    localStorage.setItem('alqaed_theme', theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme(prev => prev === 'light' ? 'dark' : 'light');
  };

  const [isAuthReady, setIsAuthReady] = useState(false);
  const [accessKey, setAccessKey] = useState('');
  const [error, setError] = useState(false);

  useEffect(() => {
    onAuthStateChanged(auth, (user) => {
      setIsAuthReady(true);
    });

    signInAnonymously(auth).catch(err => {
      console.warn("Anonymous authentication is disabled or restricted:", err.message);
    });
  }, []);

  const handleLogin = (e: FormEvent) => {
    e.preventDefault();
    const key = accessKey.toUpperCase();
    if (key === 'KAIDNEWS') {
      setRole('admin');
      localStorage.setItem('alqaed_auth_role', 'admin');
      setError(false);
    } else if (key === 'KAIDTEAM') {
      setRole('employee');
      localStorage.setItem('alqaed_auth_role', 'employee');
      setError(false);
    } else {
      setError(true);
    }
  };

  const handleLogout = () => {
    setRole(null);
    localStorage.removeItem('alqaed_auth_role');
  };

  if (!isAuthReady) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-brand-dark">
        <div className="animate-pulse font-bold text-xl">جاري التحميل...</div>
      </div>
    );
  }

  if (!role) {
    return (
      <div className="min-h-screen bg-brand-dark flex items-center justify-center p-4 relative overflow-hidden" dir="rtl">
        {/* Background Blobs */}
        <div className="mesh-blob top-[-100px] left-[-100px] w-[400px] h-[400px] bg-blue-600/20 shadow-[0_0_100px_rgba(37,99,235,0.2)]" />
        <div className="mesh-blob bottom-[-50px] right-[20%] w-[500px] h-[500px] bg-indigo-600/20 shadow-[0_0_150px_rgba(79,70,229,0.2)]" />
        
        <div className="glass-panel rounded-[2.5rem] max-w-sm w-full p-10 text-center relative overflow-hidden z-10 transition-transform duration-500 scale-100 hover:scale-[1.01]">
          <div className="absolute top-0 left-0 w-full h-1 bg-brand/50 shadow-[0_0_15px_rgba(220,38,38,0.5)]" />
          <div className="w-24 h-24 bg-white/5 rounded-full flex items-center justify-center mx-auto mb-6 border border-white/10 dark:bg-white/5 bg-black/5">
            <Lock className="w-12 h-12 text-brand" />
          </div>
          <h2 className="text-3xl font-black mb-2 tracking-tight">القائد نيوز</h2>
          <p className="text-slate-400 text-sm mb-4 font-bold">يرجى إدخال مفتاح الوصول للمنصة</p>

          <div className="text-[11px] text-slate-400 mb-6 bg-white/5 p-3 rounded-xl text-right border border-white/5 dark:bg-white/5 bg-black/5">
            <div className="mb-1"><Shield className="w-3 h-3 inline ml-1 text-brand" /> للمديرين: <code className="font-bold bg-white/10 px-1 rounded dark:bg-white/10 bg-black/10">KAIDNEWS</code></div>
            <div><Radio className="w-3 h-3 inline ml-1 text-slate-500" /> للصحفيين: <code className="font-bold bg-white/10 px-1 rounded dark:bg-white/10 bg-black/10">KAIDTEAM</code></div>
          </div>
          
          <form onSubmit={handleLogin} className="space-y-4">
            <input 
              type="password" 
              value={accessKey}
              onChange={(e) => setAccessKey(e.target.value)}
              className={cn(
                "w-full bg-white/5 border-2 border-white/10 rounded-2xl px-4 py-4 outline-none focus:border-brand/50 focus:bg-white/10 text-center font-mono tracking-[0.5em] text-lg font-bold transition-all dark:bg-white/5 bg-black/5 dark:border-white/10 border-black/10",
                error && "border-red-500/50 animate-shake"
              )}
              placeholder="••••••••" 
            />
            
            <button type="submit" className="w-full bg-brand hover:bg-red-700 text-white font-black py-4 rounded-2xl transition-all shadow-xl shadow-brand/30 active:scale-95 text-lg">
              تسجيل الدخول
            </button>
          </form>
          {error && <p className="text-red-400 text-xs mt-4 font-black bg-red-900/20 p-2 rounded-lg border border-red-500/20 animate-pulse">المفتاح غير صحيح!</p>}
        </div>
      </div>
    );
  }

  return (
    <BrowserRouter>
      <AppContent 
        role={role} 
        theme={theme} 
        toggleTheme={toggleTheme} 
        handleLogout={handleLogout} 
      />
    </BrowserRouter>
  );
}

function AppContent({ role, theme, toggleTheme, handleLogout }: { 
  role: UserRole, 
  theme: 'light' | 'dark', 
  toggleTheme: () => void, 
  handleLogout: () => void 
}) {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const location = useLocation();

  useEffect(() => {
    setIsMobileMenuOpen(false);
  }, [location.pathname]);

  return (
    <div className="flex min-h-screen bg-brand-dark relative overflow-hidden" dir="rtl">
      {/* Global Background Blobs */}
      <div className="mesh-blob top-[-100px] left-[-100px] w-[500px] h-[500px] bg-blue-600/10" />
      <div className="mesh-blob bottom-[-50px] right-[20%] w-[600px] h-[600px] bg-indigo-600/10" />
      <div className="mesh-blob top-[20%] right-[-100px] w-[400px] h-[400px] bg-brand/5" />

      {/* Mobile Header */}
      <header className="lg:hidden fixed top-0 left-0 right-0 h-16 glass-panel border-b border-white/10 z-[100] flex items-center justify-between px-6">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-brand rounded-lg flex items-center justify-center font-bold text-lg shadow-lg shadow-brand/20 text-white">
            ق
          </div>
          <h1 className="font-black text-lg tracking-tight">القائد نيوز</h1>
        </div>
        <button 
          onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          className="p-2 bg-brand/10 text-brand rounded-lg transition-all active:scale-90"
        >
          {isMobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </header>

      {/* Mobile Overlay */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setIsMobileMenuOpen(false)}
            className="lg:hidden fixed inset-0 bg-black/60 backdrop-blur-sm z-[110]"
          />
        )}
      </AnimatePresence>

      {/* Sidebar */}
      <aside className={cn(
        "fixed lg:sticky top-0 right-0 h-screen w-64 glass-panel border-l border-white/10 flex flex-col z-[120] transition-transform duration-500",
        "lg:translate-x-0",
        isMobileMenuOpen ? "translate-x-0" : "translate-x-full lg:translate-x-0"
      )}>
        <div className="p-6 border-b border-white/5 hidden lg:block">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-brand rounded-xl flex items-center justify-center font-bold text-xl shadow-lg shadow-brand/20 text-white">
              ق
            </div>
            <div>
              <h1 className="font-black text-xl tracking-tight leading-none">القائد نيوز</h1>
              <p className="text-[10px] text-slate-400 uppercase tracking-widest mt-1 font-bold">المنصة المتكاملة</p>
            </div>
          </div>
        </div>

        {/* Mobile Sidebar Header */}
        <div className="p-6 border-b border-white/5 lg:hidden flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-brand rounded-xl flex items-center justify-center font-bold text-xl shadow-lg shadow-brand/20 text-white">
              ق
            </div>
            <h1 className="font-black text-lg tracking-tight">القائد نيوز</h1>
          </div>
          <button onClick={() => setIsMobileMenuOpen(false)} className="text-slate-400 hover:text-brand">
            <X size={20} />
          </button>
        </div>

        <nav className="flex-1 p-4 space-y-2 overflow-y-auto custom-scroll">
          <NavItem to="/" icon={<LayoutDashboard />} label="لوحة التحكم" />
          <NavItem to="/tasks" icon={<Layout />} label="إدارة المهام" />
          <NavItem to="/inventory" icon={<Package />} label="إدارة العتاد" />
          <NavItem to="/social" icon={<Calendar />} label="جدولة السوشيال" />
        </nav>

        <div className="p-4 mt-auto space-y-4 border-t border-white/5">
          <button 
            onClick={toggleTheme}
            className="w-full flex items-center justify-between px-4 py-3 rounded-xl bg-brand/10 border border-brand/20 text-brand transition-all text-xs font-bold"
          >
            <span>{theme === 'dark' ? 'الوضع الفاتح' : 'الوضع المظلم'}</span>
            {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>

          <div className="p-4 bg-gradient-to-br from-brand/5 to-transparent rounded-2xl border border-brand/5 mb-4">
            <p className="text-[10px] text-slate-400 font-bold uppercase mb-2">حالة النظام</p>
            <div className="flex items-center gap-2">
              <div className={cn(
                "w-2 h-2 rounded-full animate-pulse shadow-[0_0_8px]",
                role === 'admin' ? "bg-green-500 shadow-green-500/50" : "bg-blue-500 shadow-blue-500/50"
              )} />
              <span className="text-xs font-bold opacity-70">
                {role === 'admin' ? "مدير نظامي" : "طاقم صحفي"}
              </span>
            </div>
          </div>
          
          <button 
            onClick={handleLogout}
            className="w-full flex items-center justify-between px-4 py-3 rounded-xl bg-brand/5 hover:bg-brand/10 text-slate-500 hover:text-brand border border-brand/5 transition-all text-xs font-bold group"
          >
            <span>خروج آمن</span>
            <LogOut className="w-4 h-4 opacity-30 group-hover:opacity-100" />
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-4 md:p-8 pt-20 lg:pt-8 relative z-10 h-screen overflow-y-auto custom-scroll">
        <Routes>
          <Route path="/" element={<Dashboard role={role} />} />
          <Route path="/tasks" element={<TaskModule role={role} />} />
          <Route path="/inventory" element={<InventoryModule role={role} />} />
          <Route path="/social" element={<SocialScheduleModule role={role} />} />
          <Route path="*" element={<Navigate to="/" />} />
        </Routes>
      </main>
    </div>
  );
}

function NavItem({ to, icon, label }: { to: string, icon: React.ReactNode, label: string }) {
  const location = useLocation();
  const isActive = location.pathname === to;

  return (
    <Link 
      to={to} 
      className={cn(
        "flex items-center justify-between px-4 py-3 rounded-xl transition-all duration-300 group text-sm font-bold",
        isActive 
          ? "bg-brand/10 text-brand shadow-xl shadow-brand/10 border border-brand/20" 
          : "text-slate-400 hover:bg-brand/5 hover:text-brand"
      )}
    >
      <div className="flex items-center gap-3">
        <span className={cn(
          "transition-colors",
          isActive ? "text-brand shadow-[0_0_10px_rgba(220,38,38,0.5)]" : "text-slate-500 group-hover:text-brand"
        )}>
          {icon}
        </span>
        <span>{label}</span>
      </div>
      {isActive && <ChevronRight className="w-4 h-4 opacity-50" />}
    </Link>
  );
}
