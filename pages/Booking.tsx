
import React, { useState, useEffect, useRef } from 'react';
import { StorageService } from '../storage';
import { Calendar as CalendarIcon, Clock, Phone, User, CheckCircle, ShieldCheck, ChevronRight, ChevronLeft, MapPin } from 'lucide-react';

const Booking: React.FC = () => {
   const [content, setContent] = useState<any>(null);
   const [formData, setFormData] = useState({ name: '', phone: '', date: '', time: '' });
   const [submitted, setSubmitted] = useState(false);
   const [showCalendar, setShowCalendar] = useState(false);
   const calendarRef = useRef<HTMLDivElement>(null);
   const [captcha, setCaptcha] = useState({ num1: 0, num2: 0, sum: 0 });
   const [userCaptcha, setUserCaptcha] = useState('');
   const [viewDate, setViewDate] = useState(new Date());

   const generateCaptcha = () => {
      const n1 = Math.floor(Math.random() * 10) + 1;
      const n2 = Math.floor(Math.random() * 10) + 1;
      setCaptcha({ num1: n1, num2: n2, sum: n1 + n2 });
      setUserCaptcha('');
   };

   useEffect(() => {
      const fetchContent = async () => {
         try {
            const data = await StorageService.getSiteContent();
            setContent(data);
         } catch (err) {
            console.error('Fetch error:', err);
         }
      };
      fetchContent();

      generateCaptcha();
      const handleClickOutside = (event: MouseEvent) => {
         if (calendarRef.current && !calendarRef.current.contains(event.target as Node)) setShowCalendar(false);
      };
      document.addEventListener('mousedown', handleClickOutside);
      window.addEventListener('cms_content_updated', fetchContent);
      return () => {
         document.removeEventListener('mousedown', handleClickOutside);
         window.removeEventListener('cms_content_updated', fetchContent);
      };
   }, []);

   if (!content) return (
      <div className="flex items-center justify-center min-h-[400px]">
         <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
      </div>
   );


   const handleSubmit = async (e: React.FormEvent) => {
      e.preventDefault();
      // Security check
      if (parseInt(userCaptcha) !== captcha.sum) {
         alert('پاسخ امنیتی اشتباه است.');
         generateCaptcha();
         return;
      }
      // Simple sanitization
      const cleanName = formData.name.replace(/[<>]/g, '');
      await StorageService.saveAppointment({
         id: Math.random().toString(36).substr(2, 9),
         patientName: cleanName,
         phoneNumber: formData.phone,
         date: formData.date,
         time: formData.time,
         status: 'pending'
      });
      setSubmitted(true);
   };

   const getShamsiParts = (date: Date) => {
      const enParts = new Intl.DateTimeFormat('en-u-ca-persian', { year: 'numeric', month: 'numeric', day: 'numeric', timeZone: 'Asia/Tehran' }).formatToParts(date);
      const year = parseInt(enParts.find(p => p.type === 'year')?.value || '0');
      const month = parseInt(enParts.find(p => p.type === 'month')?.value || '0');
      const day = parseInt(enParts.find(p => p.type === 'day')?.value || '0');
      const monthName = new Intl.DateTimeFormat('fa-IR-u-ca-persian', { month: 'long', timeZone: 'Asia/Tehran' }).format(date);
      return { year, month, day, monthName };
   };

   const renderCalendar = () => {
      const { year, month, monthName } = getShamsiParts(viewDate);
      const weekdays = ['ش', 'ی', 'د', 'س', 'چ', 'پ', 'ج'];
      const daysInMonth = month <= 6 ? 31 : month <= 11 ? 30 : 29;

      return (
         <div className="p-4 w-64 md:w-72 bg-white shadow-2xl rounded-3xl border border-slate-100 animate-in zoom-in-95 duration-200">
            <div className="flex justify-between items-center mb-4">
               <button type="button" onClick={() => { const d = new Date(viewDate); d.setMonth(d.getMonth() - 1); setViewDate(d); }} className="p-2 hover:bg-indigo-50 text-indigo-600 rounded-xl"><ChevronRight size={18} /></button>
               <div className="text-center font-bold text-sm text-slate-800">{monthName} {year}</div>
               <button type="button" onClick={() => { const d = new Date(viewDate); d.setMonth(d.getMonth() + 1); setViewDate(d); }} className="p-2 hover:bg-indigo-50 text-indigo-600 rounded-xl"><ChevronLeft size={18} /></button>
            </div>
            <div className="grid grid-cols-7 gap-1">
               {weekdays.map(w => <div key={w} className="text-[10px] font-black text-slate-400 text-center py-1">{w}</div>)}
               {Array.from({ length: daysInMonth }).map((_, i) => {
                  const dayNum = i + 1;
                  const isSelected = formData.date === `${year}/${month}/${dayNum}`;
                  return (
                     <button
                        key={dayNum}
                        type="button"
                        onClick={() => { setFormData({ ...formData, date: `${year}/${month}/${dayNum}` }); setShowCalendar(false); }}
                        className={`aspect-square flex items-center justify-center text-xs font-bold rounded-xl transition-all ${isSelected ? 'bg-indigo-600 text-white shadow-md' : 'hover:bg-indigo-50 text-slate-600'}`}
                     >
                        {dayNum}
                     </button>
                  );
               })}
            </div>
         </div>
      );
   };

   if (submitted) {
      return (
         <div className="max-w-xl mx-auto py-20 text-center space-y-8 animate-in zoom-in duration-500">
            <div className="inline-flex bg-emerald-100 text-emerald-600 p-6 rounded-[2.5rem] shadow-xl shadow-emerald-50">
               <CheckCircle size={80} strokeWidth={1.5} />
            </div>
            <div className="space-y-4 px-4">
               <h2 className="text-3xl md:text-4xl font-black text-slate-900">نوبت شما رزرو شد!</h2>
               <p className="text-slate-500 text-base md:text-lg leading-relaxed md:px-10">
                  اطلاعات نوبت برای مراجع <span className="text-indigo-600 font-bold">{formData.name}</span> ثبت گردید. همکاران ما به زودی جهت تایید نهایی با شما تماس خواهند گرفت.
               </p>
            </div>
            <button onClick={() => setSubmitted(false)} className="bg-slate-900 text-white px-10 py-4 rounded-2xl font-bold hover:scale-105 transition-all shadow-xl">
               بازگشت و ثبت نوبت جدید
            </button>
         </div>
      );
   }

   return (
      <div className="max-w-5xl mx-auto px-2 md:px-4">
         <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 md:gap-12 items-start">
            {/* Clinic Info (Top on Mobile, Side on Desktop) */}
            <div className="lg:col-span-5 space-y-6">
               <div className="bg-indigo-950 p-8 md:p-10 rounded-[2.5rem] md:rounded-[3rem] text-white shadow-2xl relative overflow-hidden">
                  <div className="absolute top-0 left-0 w-full h-full bg-indigo-500/10 blur-3xl"></div>
                  <div className="relative z-10 space-y-6">
                     <ShieldCheck size={48} className="text-indigo-400" />
                     <h2 className="text-2xl md:text-3xl font-black leading-tight">رزرو نوبت مشاوره تخصصی</h2>
                     <p className="text-indigo-200 text-xs md:text-sm leading-relaxed">
                        برای دریافت خدمات درمانی و ارزیابی تله‌های زندگی، لطفاً فرم زیر را تکمیل کنید.
                     </p>
                     <div className="space-y-4 pt-4 border-t border-white/10">
                        <div className="flex items-center gap-4">
                           <div className="bg-white/10 p-3 rounded-xl"><Phone size={20} className="text-indigo-400" /></div>
                           <div className="text-right">
                              <p className="text-[10px] text-indigo-300 font-bold uppercase tracking-wider">تلفن کلینیک</p>
                              <p className="font-bold text-sm tracking-widest" dir="ltr">{content.phone}</p>
                           </div>
                        </div>
                        <div className="flex items-center gap-4">
                           <div className="bg-white/10 p-3 rounded-xl"><Clock size={20} className="text-indigo-400" /></div>
                           <div className="text-right">
                              <p className="text-[10px] text-indigo-300 font-bold uppercase tracking-wider">ساعات فعالیت</p>
                              <p className="font-bold text-sm">{content.workingHours}</p>
                           </div>
                        </div>
                        <div className="flex items-center gap-4">
                           <div className="bg-white/10 p-3 rounded-xl"><MapPin size={20} className="text-indigo-400" /></div>
                           <div className="text-right">
                              <p className="text-[10px] text-indigo-300 font-bold uppercase tracking-wider">آدرس کلینیک</p>
                              <p className="font-bold text-[11px] leading-relaxed">{content.address}</p>
                           </div>
                        </div>
                     </div>
                  </div>
               </div>
            </div>

            {/* Booking Form */}
            <div className="lg:col-span-7 bg-white p-6 md:p-10 rounded-[2.5rem] md:rounded-[3rem] shadow-sm border border-slate-100 w-full overflow-hidden">
               <form onSubmit={handleSubmit} className="space-y-6 w-full max-w-full">
                  <div className="space-y-2">
                     <label className="text-xs font-black text-slate-500 mr-2 flex items-center gap-2">
                        <User size={14} className="text-indigo-600" /> نام مراجع
                     </label>
                     <input
                        type="text"
                        required
                        value={formData.name}
                        onChange={e => setFormData({ ...formData, name: e.target.value })}
                        placeholder="مثال: سارا رحیمی"
                        className="w-full bg-slate-50 border border-slate-100 rounded-2xl px-5 py-4 text-sm font-bold focus:ring-4 focus:ring-indigo-50 outline-none transition-all"
                     />
                  </div>

                  <div className="space-y-2">
                     <label className="text-xs font-black text-slate-500 mr-2 flex items-center gap-2">
                        <Phone size={14} className="text-indigo-600" /> شماره تماس
                     </label>
                     <input
                        type="tel"
                        required
                        dir="ltr"
                        value={formData.phone}
                        onChange={e => setFormData({ ...formData, phone: e.target.value })}
                        placeholder="0912..."
                        className="w-full bg-slate-50 border border-slate-100 rounded-2xl px-5 py-4 text-sm font-bold focus:ring-4 focus:ring-indigo-50 outline-none text-right"
                     />
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6">
                     <div className="space-y-2 relative" ref={calendarRef}>
                        <label className="text-xs font-black text-slate-500 mr-2 flex items-center gap-2">
                           <CalendarIcon size={14} className="text-indigo-600" /> تاریخ رزرو
                        </label>
                        <button
                           type="button"
                           onClick={() => setShowCalendar(!showCalendar)}
                           className="w-full bg-slate-50 border border-slate-100 rounded-2xl px-5 py-4 text-sm font-bold flex justify-between items-center hover:bg-slate-100 transition-all"
                        >
                           <span className="truncate">{formData.date || 'انتخاب تاریخ...'}</span>
                           <CalendarIcon size={18} className="text-indigo-600 shrink-0" />
                        </button>
                        {showCalendar && <div className="absolute top-full right-0 z-50 mt-2">{renderCalendar()}</div>}
                     </div>

                     <div className="space-y-2">
                        <label className="text-xs font-black text-slate-500 mr-2 flex items-center gap-2">
                           <Clock size={14} className="text-indigo-600" /> ساعت پیشنهادی
                        </label>
                        <select
                           required
                           value={formData.time}
                           onChange={e => setFormData({ ...formData, time: e.target.value })}
                           className="w-full bg-slate-50 border border-slate-100 rounded-2xl px-5 py-4 text-sm font-bold focus:ring-4 focus:ring-indigo-50 outline-none appearance-none cursor-pointer"
                        >
                           <option value="">انتخاب ساعت...</option>
                           {['۱۰:۰۰', '۱۲:۰۰', '۱۴:۰۰', '۱۶:۰۰', '۱۸:۰۰', '۱۹:۰۰'].map(t => (
                              <option key={t} value={t}>{t}</option>
                           ))}
                        </select>
                     </div>
                  </div>

                  {/* Enhanced Security/Captcha Block */}
                  <div className="p-4 bg-indigo-50/50 rounded-3xl border border-indigo-100 flex flex-col sm:flex-row items-center gap-4">
                     <div className="flex items-center gap-3 shrink-0 w-full sm:w-auto">
                        <div className="bg-indigo-600 p-2.5 rounded-xl text-white">
                           <ShieldCheck size={20} />
                        </div>
                        <div className="bg-white border-2 border-indigo-200 px-4 py-2 rounded-2xl font-black text-indigo-900 shadow-sm flex-1 sm:flex-none text-center">
                           {captcha.num1} + {captcha.num2} = ?
                        </div>
                     </div>
                     <input
                        type="number"
                        required
                        value={userCaptcha}
                        onChange={e => setUserCaptcha(e.target.value)}
                        placeholder="پاسخ امنیتی..."
                        className="w-full sm:flex-1 bg-white border-2 border-indigo-100 rounded-2xl px-5 py-2.5 outline-none focus:border-indigo-500 font-black text-center text-lg shadow-sm"
                     />
                  </div>

                  <button
                     type="submit"
                     className="w-full bg-indigo-600 text-white py-5 rounded-[2rem] font-black text-lg hover:bg-indigo-700 shadow-xl shadow-indigo-100 transition-all flex items-center justify-center gap-3 active:scale-95"
                  >
                     تایید و ثبت نوبت
                     <ChevronLeft size={22} />
                  </button>
               </form>
            </div>
         </div>
      </div>
   );
};

export default Booking;
