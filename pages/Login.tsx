
import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { Lock, User, ShieldCheck, ArrowLeft } from 'lucide-react';

const Login: React.FC = () => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleAdminLogin = (e: React.FormEvent) => {
    e.preventDefault();
    const envAdminUser = import.meta.env.VITE_ADMIN_USER || 'admin';
    const envAdminPass = import.meta.env.VITE_ADMIN_PASS || 'admin123';

    if (username === envAdminUser && password === envAdminPass) {
      login('مدیر سیستم', 'admin');
      navigate('/admin');
    } else {
      alert('نام کاربری یا رمز عبور اشتباه است.');
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center p-4">
      <div className="max-w-md w-full bg-white rounded-[3rem] shadow-2xl border border-slate-100 overflow-hidden">
        <div className="bg-indigo-900 p-10 text-center text-white relative">
          <div className="inline-flex bg-white/10 p-4 rounded-3xl mb-4">
            <ShieldCheck size={40} className="text-indigo-300" />
          </div>
          <h2 className="text-2xl font-black">ورود به پنل مدیریت</h2>
          <p className="text-indigo-200 text-sm mt-2 opacity-80">دسترسی محدود به درمانگران و ادمین سایت</p>
        </div>

        <form onSubmit={handleAdminLogin} className="p-10 space-y-6">
          <div className="space-y-2">
            <label className="text-sm font-bold text-slate-700 mr-2 flex items-center gap-2">
              <User size={16} /> نام کاربری
            </label>
            <input
              type="text"
              className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-6 py-4 outline-none focus:ring-4 focus:ring-indigo-50 focus:border-indigo-500 transition-all font-bold"
              value={username}
              onChange={e => setUsername(e.target.value)}
              placeholder="admin"
            />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-bold text-slate-700 mr-2 flex items-center gap-2">
              <Lock size={16} /> رمز عبور
            </label>
            <input
              type="password"
              className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-6 py-4 outline-none focus:ring-4 focus:ring-indigo-50 focus:border-indigo-500 transition-all font-bold"
              value={password}
              onChange={e => setPassword(e.target.value)}
              placeholder="••••••••"
            />
          </div>

          <button
            type="submit"
            className="w-full bg-indigo-600 text-white py-5 rounded-2xl font-black text-lg hover:bg-indigo-700 shadow-xl shadow-indigo-100 transition-all flex items-center justify-center gap-2"
          >
            ورود به سیستم
          </button>

          <button
            type="button"
            onClick={() => navigate('/')}
            className="w-full text-slate-400 font-bold py-2 hover:text-indigo-600 transition-colors flex items-center justify-center gap-2"
          >
            <ArrowLeft size={16} /> بازگشت به صفحه اصلی
          </button>
        </form>
      </div>
    </div>
  );
};

export default Login;
