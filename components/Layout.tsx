
import React, { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { LayoutDashboard, ClipboardList, Calendar, Phone, ShieldCheck, Home, LogOut, User as UserIcon, Menu as MenuIcon, X, LogIn } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { StorageService } from '../storage';

const Layout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout, isAdmin } = useAuth();

  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isPinned, setIsPinned] = useState(false);
  const [siteContent, setSiteContent] = useState<any>(null);

  useEffect(() => {
    const fetchContent = async () => {
      const content = await StorageService.getSiteContent();
      setSiteContent(content);
    };
    fetchContent();

    window.addEventListener('cms_content_updated', fetchContent);
    return () => window.removeEventListener('cms_content_updated', fetchContent);
  }, []);

  const navItems = [
    { path: '/', label: 'صفحه اصلی', icon: <Home size={22} /> },
    { path: '/tests', label: 'تله‌های زندگی', icon: <ClipboardList size={22} /> },
    { path: '/booking', label: 'نوبت‌دهی', icon: <Calendar size={22} /> },
    { path: '/contact', label: 'تماس با ما', icon: <Phone size={22} /> },
  ];

  if (isAdmin) {
    navItems.push({ path: '/admin', label: 'پنل مدیریت', icon: <LayoutDashboard size={22} /> });
  }

  const handleMouseEnter = () => {
    if (window.innerWidth >= 768) setIsMenuOpen(true);
  };

  const handleMouseLeave = () => {
    if (window.innerWidth >= 768 && !isPinned) setIsMenuOpen(false);
  };

  const toggleMenu = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (window.innerWidth < 768) {
      setIsMenuOpen(!isMenuOpen);
    } else {
      setIsPinned(!isPinned);
      setIsMenuOpen(!isPinned);
    }
  };

  useEffect(() => {
    const handleGlobalClick = () => {
      if (window.innerWidth < 768 || !isPinned) {
        setIsMenuOpen(false);
        setIsPinned(false);
      }
    };
    window.addEventListener('click', handleGlobalClick);
    return () => window.removeEventListener('click', handleGlobalClick);
  }, [isPinned]);

  return (
    <div className="min-h-screen flex flex-col bg-[#F9FBFF] text-slate-900 relative">

      {/* Header: Centered Logo, No Login Icon per request */}
      <header className="fixed top-0 right-0 left-0 h-20 bg-white/90 backdrop-blur-xl z-[110] border-b border-slate-100 px-4 md:px-10 flex items-center justify-between no-print shadow-sm">

        {/* Right: Menu Toggle */}
        <div className="w-1/4 flex justify-start">
          <button
            onClick={toggleMenu}
            aria-label="Toggle Menu"
            className={`p-2.5 rounded-2xl transition-all duration-300 ${isPinned ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-200' : 'bg-slate-50 text-slate-500 hover:bg-indigo-50 hover:text-indigo-600 border border-slate-100'
              }`}
          >
            {isPinned ? <X size={24} /> : <MenuIcon size={24} />}
          </button>
        </div>

        {/* Center: Branding */}
        <div className="flex-1 flex justify-center">
          <Link to="/" className="flex items-center gap-3">
            {siteContent?.logo ? (
              <img
                src={siteContent.logo}
                alt={siteContent.clinicName}
                className="h-10 md:h-12 w-auto object-contain animate-fade-in"
              />
            ) : (
              <>
                <div className="relative group">
                  <div className="absolute inset-0 bg-indigo-500 blur-lg opacity-20 group-hover:opacity-40 transition-opacity"></div>
                  <div className="relative bg-indigo-600 p-2 rounded-xl text-white shadow-md border border-indigo-400">
                    <ShieldCheck size={26} />
                  </div>
                </div>
                <div className="text-right hidden sm:block">
                  <h1 className="text-xl font-black text-slate-900 leading-none yekan tracking-tighter">
                    {siteContent?.clinicName || 'SchemaPro'}
                  </h1>
                  <p className="text-[8px] font-black text-indigo-500 uppercase tracking-[0.3em] mt-1">Therapy System</p>
                </div>
              </>
            )}
          </Link>
        </div>

        {/* Left: User Info (Clean & Simple) */}
        <div className="w-1/4 flex justify-end">
          {user ? (
            <div className="bg-slate-50 p-1.5 pr-3 rounded-2xl border border-slate-100 flex items-center gap-2">
              <div className="hidden lg:block">
                <p className="text-[10px] font-black text-slate-700 leading-none">{user.name}</p>
              </div>
              <div className="bg-white p-2 rounded-xl text-indigo-600 shadow-sm">
                <UserIcon size={18} />
              </div>
            </div>
          ) : (
            <div className="w-10"></div> /* Balance spacer */
          )}
        </div>
      </header>

      <div className="flex flex-1 pt-20 relative">
        <nav
          onMouseEnter={handleMouseEnter}
          onMouseLeave={handleMouseLeave}
          onClick={(e) => e.stopPropagation()}
          className={`fixed top-20 right-0 bottom-0 z-[100] bg-white border-l border-slate-100 transition-all duration-500 cubic-bezier(0.4, 0, 0.2, 1) flex flex-col no-print ${isMenuOpen
            ? 'w-72 shadow-[20px_0_50px_rgba(0,0,0,0.05)] translate-x-0'
            : 'w-0 md:w-20 translate-x-full md:translate-x-0 overflow-hidden'
            }`}
        >
          <div className="flex flex-col flex-1 py-6 px-3 gap-2">
            {navItems.map((item) => {
              const isActive = location.pathname === item.path;
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  onClick={() => setIsMenuOpen(false)}
                  className={`relative flex items-center gap-4 h-14 rounded-2xl transition-all duration-300 group overflow-hidden ${isActive
                    ? 'bg-gradient-to-r from-indigo-600 to-indigo-500 text-white shadow-lg shadow-indigo-100'
                    : 'text-slate-400 hover:bg-slate-50 hover:text-indigo-600'
                    }`}
                >
                  <div className="w-14 h-14 flex items-center justify-center shrink-0 transition-transform duration-300 group-hover:scale-110">
                    {item.icon}
                  </div>
                  <span className={`font-bold text-sm whitespace-nowrap transition-all duration-500 ${isMenuOpen ? 'opacity-100 translate-x-0' : 'opacity-0 translate-x-10 pointer-events-none'
                    }`}>
                    {item.label}
                  </span>
                </Link>
              );
            })}
          </div>

          <div className="p-4 border-t border-slate-50 mt-auto">
            {user ? (
              <button
                onClick={() => { logout(); setIsMenuOpen(false); }}
                className="flex items-center gap-4 h-14 rounded-2xl w-full text-red-500 hover:bg-red-50 transition-all duration-300 overflow-hidden"
              >
                <div className="w-14 h-14 flex items-center justify-center shrink-0">
                  <LogOut size={20} />
                </div>
                <span className={`font-black text-xs transition-all duration-500 ${isMenuOpen ? 'opacity-100' : 'opacity-0'}`}>
                  خروج از حساب
                </span>
              </button>
            ) : (
              <button
                onClick={() => { navigate('/login'); setIsMenuOpen(false); }}
                className="flex items-center gap-4 h-14 rounded-2xl w-full bg-slate-900 text-white shadow-md transition-all duration-300 overflow-hidden"
              >
                <div className="w-14 h-14 flex items-center justify-center shrink-0">
                  <LogIn size={20} />
                </div>
                <span className={`font-black text-xs transition-all duration-500 ${isMenuOpen ? 'opacity-100' : 'opacity-0'}`}>
                  ورود درمانگر
                </span>
              </button>
            )}
          </div>
        </nav>

        <main className={`flex-1 flex flex-col transition-all duration-500 w-full md:pr-20`}>
          <div className="p-4 md:p-10 max-w-7xl mx-auto w-full min-h-[calc(100vh-80px)] animate-fade-in">
            {children}
          </div>
        </main>

        <div
          className={`fixed inset-0 bg-slate-900/20 backdrop-blur-[2px] z-[95] transition-all duration-500 ${isMenuOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
            }`}
          onClick={() => { setIsPinned(false); setIsMenuOpen(false); }}
        />
      </div>
    </div>
  );
};

export default Layout;
