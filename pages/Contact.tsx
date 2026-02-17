
import React, { useState } from 'react';
import { Mail, Phone, MapPin, Send } from 'lucide-react';

const Contact: React.FC = () => {
  const [form, setForm] = useState({ name: '', email: '', message: '' });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    alert('پیام شما با موفقیت ارسال شد. به زودی با شما تماس می‌گیریم.');
    setForm({ name: '', email: '', message: '' });
  };

  return (
    <div className="max-w-6xl mx-auto space-y-12">
      <div className="text-center">
        <h1 className="text-4xl font-black text-slate-900 mb-4">با ما در ارتباط باشید</h1>
        <p className="text-slate-500">سوالات و پیشنهادات خود را با تیم پشتیبانی در میان بگذارید.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 bg-white p-8 md:p-12 rounded-[2.5rem] shadow-sm border border-slate-100">
           <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <input 
                  type="text" 
                  placeholder="نام شما"
                  className="bg-slate-50 border border-slate-200 p-4 rounded-2xl outline-none focus:ring-2 focus:ring-indigo-500"
                  value={form.name}
                  onChange={e => setForm({...form, name: e.target.value})}
                  required
                />
                <input 
                  type="email" 
                  placeholder="ایمیل شما"
                  className="bg-slate-50 border border-slate-200 p-4 rounded-2xl outline-none focus:ring-2 focus:ring-indigo-500"
                  value={form.email}
                  onChange={e => setForm({...form, email: e.target.value})}
                  required
                />
              </div>
              <textarea 
                rows={5}
                placeholder="متن پیام..."
                className="w-full bg-slate-50 border border-slate-200 p-4 rounded-2xl outline-none focus:ring-2 focus:ring-indigo-500"
                value={form.message}
                onChange={e => setForm({...form, message: e.target.value})}
                required
              ></textarea>
              <button 
                className="bg-slate-900 text-white px-10 py-4 rounded-2xl font-bold flex items-center gap-3 hover:bg-slate-800 transition-all shadow-xl"
              >
                ارسال پیام
                <Send size={20} />
              </button>
           </form>
        </div>

        <div className="space-y-6">
           {[
             { icon: <Phone />, title: 'تلفن مستقیم', value: '۰۲۱-۸۸۸۸۷۷۷۷', desc: 'شنبه تا چهارشنبه ۱۰ الی ۱۸' },
             { icon: <Mail />, title: 'ایمیل پشتیبانی', value: 'info@schemapro.ir', desc: 'پاسخگویی در کمتر از ۲۴ ساعت' },
             { icon: <MapPin />, title: 'آدرس کلینیک', value: 'تهران، خیابان ولیعصر، پلاک ۱۲۳', desc: 'دسترسی راحت به مترو و اتوبوس' },
           ].map((item, idx) => (
             <div key={idx} className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm hover:shadow-md transition-shadow">
                <div className="bg-indigo-50 text-indigo-600 w-12 h-12 rounded-xl flex items-center justify-center mb-4">
                  {item.icon}
                </div>
                <h4 className="font-bold text-slate-800 mb-1">{item.title}</h4>
                <p className="text-indigo-600 font-bold mb-1" dir="ltr">{item.value}</p>
                <p className="text-slate-400 text-xs">{item.desc}</p>
             </div>
           ))}
        </div>
      </div>
    </div>
  );
};

export default Contact;
