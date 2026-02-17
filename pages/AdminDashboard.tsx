
import React, { useEffect, useState, useMemo } from 'react';
import { StorageService } from '../storage';
import { TestResult, TestType, SiteContent } from '../types';
import { TEST_QUESTIONS } from '../constants';
import { INTERPRETATIONS } from '../interpretations';
import {
  Users, CalendarCheck, FileText, TrendingUp, CheckCircle2,
  XCircle, Clock, BarChart3, Radar, PieChart as PieIcon,
  X, Download, User, Settings, Globe, Layout, Save, Info, Printer, ChevronLeft,
  Heart, Brain, Instagram, Smartphone, Twitter, MessageSquare, Plus, Trash2,
  Activity, BookOpen, Image as ImageIcon, Camera, Upload
} from 'lucide-react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, RadarChart, PolarGrid, PolarAngleAxis,
  PolarRadiusAxis, Radar as RadarArea, Cell, PieChart, Pie
} from 'recharts';

const AdminDashboard: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'stats' | 'cms'>('stats');
  const [stats, setStats] = useState<any>(null);
  const [appointments, setAppointments] = useState<any[]>([]);
  const [results, setResults] = useState<TestResult[]>([]);
  const [selectedResult, setSelectedResult] = useState<TestResult | null>(null);

  // CMS State
  const [cmsContent, setCmsContent] = useState<SiteContent | null>(null);
  const [activeSubTab, setActiveSubTab] = useState<'general' | 'hero' | 'services' | 'trust' | 'journey' | 'about' | 'faq' | 'social' | 'analytics'>('general');
  const [isSaving, setIsSaving] = useState(false);

  const fetchData = async () => {
    const [s, a, r, c] = await Promise.all([
      StorageService.getStats(),
      StorageService.getAppointments(),
      StorageService.getResults(),
      StorageService.getSiteContent()
    ]);
    setStats(s);
    setAppointments(a);
    setResults(r);
    setCmsContent(c);
  };

  useEffect(() => {
    fetchData();
    window.addEventListener('storage_updated', fetchData);
    return () => window.removeEventListener('storage_updated', fetchData);
  }, []);

  const handleStatusChange = async (id: string, status: 'confirmed' | 'cancelled') => {
    await StorageService.updateAppointmentStatus(id, status);
  };

  const handleDeleteAppointment = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (confirm('آیا از حذف این نوبت اطمینان دارید؟')) {
      await StorageService.deleteAppointment(id);
    }
  };

  const handleDeleteResult = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (confirm('آیا از حذف این نتیجه تست اطمینان دارید؟')) {
      await StorageService.deleteResult(id);
    }
  };

  const handleCmsSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!cmsContent) return;
    setIsSaving(true);

    try {
      await StorageService.updateSiteContent(cmsContent);
      setIsSaving(false);
      alert('✅ تمامی تغییرات محتوایی با موفقیت ذخیره شد.');
    } catch (err) {
      setIsSaving(false);
      console.error("Save failed:", err);
      alert('❌ خطا در ذخیره‌سازی! احتمالاً حجم تصاویر انتخابی بیش از حد مجاز مرورگر است. لطفاً از تصاویر کم‌حجم‌تر استفاده کنید.');
    }
  };

  const analysisData = useMemo(() => {
    if (!selectedResult) return null;
    const questions = TEST_QUESTIONS[selectedResult.type];
    const categories: Record<string, { total: number, count: number }> = {};

    questions.forEach(q => {
      if (!categories[q.category]) categories[q.category] = { total: 0, count: 0 };
      const score = selectedResult.scores[q.id] || 0;
      categories[q.category].total += score;
      categories[q.category].count += 1;
    });

    const barData = Object.keys(categories).map(cat => {
      const avg = Number((categories[cat].total / (categories[cat].count || 1)).toFixed(2));
      return {
        name: cat,
        score: avg,
        description: INTERPRETATIONS[cat] || 'توضیحات در دسترس نیست.'
      };
    }).sort((a, b) => b.score - a.score);

    let domainsData: any[] = [];
    const activeTest = selectedResult.type;

    if (activeTest === TestType.SCHEMA || activeTest === TestType.PARENTING) {
      const schemaDomains = [
        { name: 'بریدگی و طرد', items: ["محرومیت عاطفی", "رهاشدگی", "بی‌اعتمادی", "انزوای اجتماعی", "نقص/شرم"] },
        { name: 'خودگردانی مختل', items: ["شکست", "وابستگی/بی‌کفایتی", "آسیب‌پذیری", "خویشتن تحول‌نیافته"] },
        { name: 'محدودیت‌های مختل', items: ["استحقاق", "خویشتن‌داری ناکافی"] },
        { name: 'دیگرجهت‌مندی', items: ["اطاعت", "ایثارگری", "پذیرش‌جویی"] },
        { name: 'گوش‌بزنگی', items: ["منفی‌گرایی", "بازداری هیجانی", "معیارهای سرسختانه", "تنبیه"] },
      ];
      domainsData = schemaDomains.map(d => {
        const related = barData.filter(b => d.items.includes(b.name));
        const avg = related.reduce((a, b) => a + b.score, 0) / (related.length || 1);
        return { subject: d.name, A: Number(avg.toFixed(1)), fullMark: 6 };
      });
    } else if (activeTest === TestType.VALUES) {
      const valueDomains = [
        { name: 'تغییرخواهی', items: ["خودفرمانی - اندیشه", "خودفرمانی - عمل", "انگیزش", "لذت‌گرایی"] },
        { name: 'خودارتقایی', items: ["موفقیت", "قدرت - تسلط", "قدرت - منابع", "وجهه اجتماعی"] },
        { name: 'حفاظت', items: ["امنیت - شخصی", "امنیت - جامعه", "سنت", "انطباق - قوانین", "انطباق - میان‌فردی", "تواضع"] },
        { name: 'خودفراروی', items: ["خیرخواهی - قابلیت اتکا", "خیرخواهی - مراقبت", "ایثارگری - نگرانی", "ایثارگری - طبیعت", "ایثارگری - مدارا"] },
      ];
      domainsData = valueDomains.map(d => {
        const related = barData.filter(b => d.items.includes(b.name));
        const avg = related.reduce((a, b) => a + b.score, 0) / (related.length || 1);
        return { subject: d.name, A: Number(avg.toFixed(1)), fullMark: 6 };
      });
    } else {
      domainsData = barData.slice(0, 5).map(d => ({ subject: d.name, A: d.score, fullMark: 6 }));
    }

    const pieData = domainsData.map((d, i) => ({
      name: d.subject,
      value: d.A,
      color: ['#6366f1', '#8b5cf6', '#ec4899', '#f43f5e', '#f59e0b'][i % 5]
    }));

    return { bar: barData, domains: domainsData, pie: pieData };
  }, [selectedResult]);

  const compressImage = (base64Str: string, maxWidth = 1200, quality = 0.7, format = 'image/jpeg'): Promise<string> => {
    return new Promise((resolve) => {
      const img = new Image();
      img.src = base64Str;
      img.onload = () => {
        const canvas = document.createElement('canvas');
        let width = img.width;
        let height = img.height;

        if (width > maxWidth) {
          height = (maxWidth / width) * height;
          width = maxWidth;
        }

        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        ctx?.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL(format, quality));
      };
    });
  };

  const handleImageChange = (section: 'hero' | 'service' | 'about' | 'logo', index?: number) => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/*';
    input.onchange = (e: any) => {
      const file = e.target.files?.[0];
      if (file) {
        const reader = new FileReader();
        reader.onload = async (readerEvent) => {
          const base64 = readerEvent.target?.result as string;
          setIsSaving(true); // Show a mini loading while compressing
          try {
            // Use image/png for logo to preserve transparency
            const format = section === 'logo' ? 'image/png' : 'image/jpeg';
            const compressed = await compressImage(base64, section === 'logo' ? 400 : 1200, 0.7, format);

            if (section === 'hero') {
              setCmsContent(prev => ({ ...prev, heroImage: compressed }));
            } else if (section === 'about') {
              setCmsContent(prev => ({ ...prev, aboutImage: compressed }));
            } else if (section === 'logo') {
              setCmsContent(prev => ({ ...prev, logo: compressed }));
            } else if (section === 'service' && typeof index === 'number') {
              const newServices = [...cmsContent.services];
              newServices[index].image = compressed;
              setCmsContent(prev => ({ ...prev, services: newServices }));
            }
          } catch (err) {
            console.error("Compression failed:", err);
            alert("خطا در پردازش تصویر. لطفا دوباره تلاش کنید.");
          } finally {
            setIsSaving(false);
          }
        };
        reader.readAsDataURL(file);
      }
    };
    input.click();
  };

  const handlePrint = () => {
    window.print();
  };

  if (!stats || !cmsContent) return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="flex flex-col items-center gap-4">
        <div className="w-12 h-12 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin"></div>
        <p className="text-slate-500 font-bold">در حال بارگذاری اطلاعات...</p>
      </div>
    </div>
  );

  return (
    <div className="space-y-8 pb-20">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 no-print">
        <div>
          <h1 className="text-3xl font-black text-slate-900 mb-2">داشبورد مدیریت محتوا</h1>
          <p className="text-slate-500 text-sm">مدیریت آمار مراجعین و ویرایش زنده محتوای وب‌سایت.</p>
        </div>
        <div className="flex bg-white p-1 rounded-2xl border border-slate-200 shadow-sm">
          <button
            onClick={() => setActiveTab('stats')}
            className={`flex items-center gap-2 px-6 py-2.5 rounded-xl font-bold text-sm transition-all ${activeTab === 'stats' ? 'bg-indigo-600 text-white shadow-lg' : 'text-slate-500 hover:bg-slate-50'}`}
          >
            <BarChart3 size={18} /> آمار و نوبت‌ها
          </button>
          <button
            onClick={() => setActiveTab('cms')}
            className={`flex items-center gap-2 px-6 py-2.5 rounded-xl font-bold text-sm transition-all ${activeTab === 'cms' ? 'bg-indigo-600 text-white shadow-lg' : 'text-slate-500 hover:bg-slate-50'}`}
          >
            <Settings size={18} /> مدیریت محتوا (CMS)
          </button>
        </div>
      </div>

      {activeTab === 'stats' ? (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 no-print">
            {[
              { label: 'کل نوبت‌ها', value: stats.totalAppointments, icon: <CalendarCheck />, color: 'text-blue-600', bg: 'bg-blue-50' },
              { label: 'نوبت‌های تایید شده', value: stats.confirmedAppointments, icon: <CheckCircle2 />, color: 'text-green-600', bg: 'bg-green-50' },
              { label: 'تست‌های انجام شده', value: stats.totalTests, icon: <FileText />, color: 'text-purple-600', bg: 'bg-purple-50' },
              { label: 'رضایت مراجعین', value: '۹۸٪', icon: <TrendingUp />, color: 'text-orange-600', bg: 'bg-orange-50' },
            ].map((item, idx) => (
              <div key={idx} className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm flex items-center gap-4">
                <div className={`${item.bg} ${item.color} p-4 rounded-2xl`}>{item.icon}</div>
                <div><p className="text-slate-500 text-xs">{item.label}</p><p className="text-2xl font-black text-slate-900">{item.value}</p></div>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 no-print">
            <div className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden">
              <div className="p-6 border-b border-slate-50 flex justify-between items-center bg-slate-50/50">
                <h3 className="font-bold text-slate-800 flex items-center gap-2"><Clock size={20} className="text-indigo-600" /> نوبت‌های اخیر</h3>
              </div>
              <div className="divide-y divide-slate-50">
                {appointments.length === 0 ? <p className="p-8 text-center text-slate-400">نوبتی ثبت نشده.</p> : appointments.map((app) => (
                  <div key={app.id} className="p-5 flex items-center justify-between hover:bg-slate-50 transition-colors">
                    <div><p className="font-bold text-slate-900 text-sm">{app.patientName}</p><p className="text-[10px] text-slate-400">{app.date} - ساعت {app.time}</p></div>
                    <div className="flex items-center gap-2">
                      {app.status === 'pending' ? (
                        <><button onClick={() => handleStatusChange(app.id, 'confirmed')} className="p-1.5 text-green-600 hover:bg-green-50 rounded-lg transition-colors"><CheckCircle2 size={18} /></button>
                          <button onClick={() => handleStatusChange(app.id, 'cancelled')} className="p-1.5 text-red-600 hover:bg-red-50 rounded-lg transition-colors"><XCircle size={18} /></button></>
                      ) : <span className={`text-[10px] font-bold px-2.5 py-1 rounded-full ${app.status === 'confirmed' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>{app.status === 'confirmed' ? 'تایید شده' : 'لغو شده'}</span>}
                      <button onClick={(e) => handleDeleteAppointment(app.id, e)} className="p-1.5 text-slate-300 hover:text-red-500 hover:bg-red-50 rounded-lg transition-all ml-1">
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden">
              <div className="p-6 border-b border-slate-50 bg-slate-50/50">
                <h3 className="font-bold text-slate-800 flex items-center gap-2"><FileText size={20} className="text-indigo-600" /> نتایج ارزیابی‌ها</h3>
              </div>
              <div className="divide-y divide-slate-50 max-h-[400px] overflow-y-auto">
                {results.length === 0 ? <p className="p-8 text-center text-slate-400">تستی انجام نشده.</p> : results.map((res) => (
                  <div key={res.id} onClick={() => setSelectedResult(res)} className="p-5 hover:bg-indigo-50 transition-colors cursor-pointer group flex justify-between items-center">
                    <div><div className="flex items-center gap-2 mb-0.5"><p className="font-bold text-slate-900 text-sm group-hover:text-indigo-700">{res.patientId}</p><span className="text-[9px] bg-indigo-100 text-indigo-600 px-2 py-0.5 rounded-full font-bold">{res.type}</span></div><p className="text-[10px] text-slate-400">{res.date}</p></div>
                    <div className="flex items-center gap-3">
                      <button onClick={(e) => handleDeleteResult(res.id, e)} className="p-1.5 text-slate-300 hover:text-red-500 hover:bg-red-50 rounded-lg transition-all opacity-0 group-hover:opacity-100">
                        <Trash2 size={16} />
                      </button>
                      <div className="text-indigo-400 opacity-0 group-hover:opacity-100"><BarChart3 size={16} /></div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </>
      ) : (
        <div className="bg-white rounded-[2.5rem] border border-slate-100 shadow-xl overflow-hidden animate-in slide-in-from-left-4 duration-500">
          <div className="bg-indigo-950 p-8 text-white flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
            <div>
              <h3 className="text-xl font-black flex items-center gap-3">
                <Globe size={24} className="text-indigo-400" /> مدیریت هوشمند محتوا (CMS)
              </h3>
              <p className="text-indigo-300 text-xs mt-1">ویرایش زنده تمامی بخش‌های وب‌سایت در یک نگاه.</p>
            </div>
            <div className="flex gap-4 w-full md:w-auto">
              <button
                form="cms-form"
                disabled={isSaving}
                className="flex-1 md:flex-none bg-indigo-500 hover:bg-indigo-400 text-white px-8 py-3 rounded-2xl font-bold flex items-center justify-center gap-2 transition-all shadow-lg shadow-indigo-500/20"
              >
                {isSaving ? <span className="animate-spin">⌛</span> : <Save size={20} />}
                ذخیره تمامی تغییرات
              </button>
            </div>
          </div>

          <div className="flex border-b border-slate-100 bg-slate-50/50 overflow-x-auto no-scrollbar">
            {[
              { id: 'general', label: 'اطلاعات عمومی', icon: <Info size={16} /> },
              { id: 'hero', label: 'بخش هیرو', icon: <Layout size={16} /> },
              { id: 'services', label: 'خدمات کلینیک', icon: <Heart size={16} /> },
              { id: 'trust', label: 'آمار و اعتماد', icon: <TrendingUp size={16} /> },
              { id: 'journey', label: 'مسیر درمان', icon: <Activity size={16} /> },
              { id: 'about', label: 'درباره ما', icon: <Users size={16} /> },
              { id: 'faq', label: 'سوالات متداول', icon: <BookOpen size={16} /> },
              { id: 'social', label: 'رسانه و سئو', icon: <Globe size={16} /> },
              { id: 'analytics', label: 'آنالیتیکس', icon: <BarChart3 size={16} /> },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveSubTab(tab.id as any)}
                className={`flex items-center gap-2 px-8 py-4 text-sm font-black transition-all border-b-2 whitespace-nowrap ${activeSubTab === tab.id ? 'border-indigo-600 text-indigo-600 bg-white' : 'border-transparent text-slate-400 hover:text-indigo-400'}`}
              >
                {tab.icon} {tab.label}
              </button>
            ))}
          </div>

          <form id="cms-form" onSubmit={handleCmsSave} className="p-8 md:p-12">
            {activeSubTab === 'general' && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8 animate-in fade-in duration-300">
                <div className="space-y-6">
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-black text-slate-400 uppercase mr-1">نام کلینیک</label>
                    <input type="text" className="w-full bg-slate-50 border border-slate-100 rounded-xl px-4 py-3 text-sm font-bold focus:ring-4 focus:ring-indigo-50 outline-none" value={cmsContent.clinicName} onChange={e => setCmsContent({ ...cmsContent, clinicName: e.target.value })} />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-black text-slate-400 uppercase mr-1">شماره تماس</label>
                    <input type="text" className="w-full bg-slate-50 border border-slate-100 rounded-xl px-4 py-3 text-sm font-bold focus:ring-4 focus:ring-indigo-50 outline-none" value={cmsContent.phone} onChange={e => setCmsContent({ ...cmsContent, phone: e.target.value })} />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-black text-slate-400 uppercase mr-1">آدرس کلینیک</label>
                    <input type="text" className="w-full bg-slate-50 border border-slate-100 rounded-xl px-4 py-3 text-sm font-bold focus:ring-4 focus:ring-indigo-50 outline-none" value={cmsContent.address} onChange={e => setCmsContent({ ...cmsContent, address: e.target.value })} />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-black text-slate-400 uppercase mr-1">ساعات کاری</label>
                    <input type="text" className="w-full bg-slate-50 border border-slate-100 rounded-xl px-4 py-3 text-sm font-bold focus:ring-4 focus:ring-indigo-50 outline-none" value={cmsContent.workingHours} onChange={e => setCmsContent({ ...cmsContent, workingHours: e.target.value })} />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-black text-slate-400 uppercase mr-1">متن کپی‌رایت فوتر</label>
                    <input type="text" className="w-full bg-slate-50 border border-slate-100 rounded-xl px-4 py-3 text-sm font-bold focus:ring-4 focus:ring-indigo-50 outline-none" value={cmsContent.footerText} onChange={e => setCmsContent({ ...cmsContent, footerText: e.target.value })} />
                  </div>
                </div>

                <div className="space-y-6">
                  <div className="space-y-4 p-6 bg-slate-50 rounded-[2.5rem] border border-slate-100">
                    <div className="flex items-center justify-between">
                      <label className="text-xs font-black text-slate-900 uppercase">لوگوی اختصاصی</label>
                      <span className="text-[9px] font-bold text-indigo-500 bg-indigo-50 px-2 py-0.5 rounded-full">سایز پیشنهادی: 200x60</span>
                    </div>

                    <div className="relative h-32 bg-white rounded-2xl border-2 border-dashed border-slate-200 overflow-hidden flex items-center justify-center group">
                      {cmsContent.logo ? (
                        <img src={cmsContent.logo} className="max-h-24 max-w-[80%] object-contain" alt="Current Logo" />
                      ) : (
                        <div className="flex flex-col items-center gap-2 text-slate-300">
                          <ImageIcon size={32} />
                          <span className="text-[10px] font-black">بدون لوگو</span>
                        </div>
                      )}

                      <div className="absolute inset-0 bg-indigo-900/60 opacity-0 group-hover:opacity-100 transition-all flex items-center justify-center gap-3 backdrop-blur-[2px]">
                        <button type="button" onClick={() => handleImageChange('logo')} className="bg-white text-indigo-950 p-2.5 rounded-xl shadow-lg hover:scale-110 active:scale-95 transition-all">
                          <Upload size={18} />
                        </button>
                        {cmsContent.logo && (
                          <button type="button" onClick={() => setCmsContent({ ...cmsContent, logo: undefined })} className="bg-red-500 text-white p-2.5 rounded-xl shadow-lg hover:scale-110 active:scale-95 transition-all">
                            <X size={18} />
                          </button>
                        )}
                      </div>
                    </div>
                    <p className="text-[10px] text-slate-400 leading-relaxed text-center px-4">
                      در صورت آپلود لوگو، این تصویر جایگزین نام متنی کلینیک در هدر و فوتر خواهد شد. پیشنهاد می‌شود از فایل PNG شفاف (Transparent) استفاده کنید.
                    </p>
                  </div>
                </div>
              </div>
            )}

            {activeSubTab === 'hero' && (
              <div className="space-y-8 animate-in fade-in duration-300">
                <div className="flex flex-col md:flex-row gap-10">
                  <div className="flex-1 space-y-6">
                    <div className="space-y-1.5">
                      <label className="text-[10px] font-black text-slate-400 uppercase mr-1">تیتر اصلی (H1)</label>
                      <input type="text" className="w-full bg-slate-50 border border-slate-100 rounded-xl px-4 py-3 text-sm font-bold focus:ring-4 focus:ring-indigo-50 outline-none" value={cmsContent.heroTitle} onChange={e => setCmsContent({ ...cmsContent, heroTitle: e.target.value })} />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-[10px] font-black text-slate-400 uppercase mr-1">توضیح زیر تیتر</label>
                      <textarea rows={3} className="w-full bg-slate-50 border border-slate-100 rounded-xl px-4 py-3 text-sm font-bold focus:ring-4 focus:ring-indigo-50 outline-none" value={cmsContent.heroSubtitle} onChange={e => setCmsContent({ ...cmsContent, heroSubtitle: e.target.value })} />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-[10px] font-black text-slate-400 uppercase mr-1">متن دکمه فراخوان (CTA)</label>
                      <input type="text" className="w-full bg-slate-50 border border-slate-100 rounded-xl px-4 py-3 text-sm font-bold focus:ring-4 focus:ring-indigo-50 outline-none" value={cmsContent.heroCta} onChange={e => setCmsContent({ ...cmsContent, heroCta: e.target.value })} />
                    </div>
                  </div>
                  <div className="w-full md:w-80 space-y-4">
                    <label className="text-[10px] font-black text-slate-400 uppercase mr-1">تصویر شاخص هیرو</label>
                    <div className="relative aspect-video bg-slate-100 rounded-3xl overflow-hidden border-2 border-dashed border-slate-200 group">
                      {cmsContent.heroImage ? (
                        <img src={cmsContent.heroImage} className="w-full h-full object-cover" alt="Hero" />
                      ) : (
                        <div className="w-full h-full flex flex-col items-center justify-center text-slate-400">
                          <ImageIcon size={40} />
                          <span className="text-xs font-bold mt-2">عکسی انتخاب نشده</span>
                        </div>
                      )}
                      <div className="absolute inset-0 bg-indigo-900/40 opacity-0 group-hover:opacity-100 transition-all flex items-center justify-center backdrop-blur-sm">
                        <button type="button" onClick={() => handleImageChange('hero')} className="bg-white text-indigo-900 px-6 py-2.5 rounded-full font-black text-xs flex items-center gap-2 shadow-xl hover:scale-105 active:scale-95 transition-all">
                          <Camera size={14} /> تغییر عکس
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}
            {activeSubTab === 'trust' && (
              <div className="space-y-6 animate-in fade-in duration-300">
                <div className="flex items-center justify-between">
                  <h4 className="font-bold text-slate-800">آمار و ارقام اعتماد</h4>
                  <button type="button" onClick={() => setCmsContent({ ...cmsContent, trustStats: [...(cmsContent.trustStats || []), { label: 'آمار جدید', value: '0', icon: 'Star' }] })} className="text-xs bg-indigo-50 text-indigo-600 px-4 py-2 rounded-lg font-black hover:bg-indigo-100 flex items-center gap-2">
                    <Plus size={14} /> افزودن آمار
                  </button>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  {cmsContent.trustStats?.map((stat, idx) => (
                    <div key={idx} className="bg-slate-50 p-6 rounded-2xl border border-slate-100 space-y-4 relative group">
                      <button type="button" onClick={() => setCmsContent({ ...cmsContent, trustStats: cmsContent.trustStats.filter((_, i) => i !== idx) })} className="absolute top-2 left-2 p-1.5 text-red-400 hover:bg-red-50 rounded-lg opacity-0 group-hover:opacity-100 transition-all"><Trash2 size={14} /></button>
                      <div className="space-y-1.5">
                        <label className="text-[10px] font-black text-slate-400 uppercase">عنوان آمار (مثلاً: مراجعین)</label>
                        <input type="text" className="w-full bg-white border border-slate-200 rounded-xl px-4 py-2.5 text-sm font-bold" value={stat.label} onChange={e => {
                          const newList = [...cmsContent.trustStats];
                          newList[idx].label = e.target.value;
                          setCmsContent({ ...cmsContent, trustStats: newList });
                        }} />
                      </div>
                      <div className="space-y-1.5">
                        <label className="text-[10px] font-black text-slate-400 uppercase">مقدار عددی (مثلاً: +۱,۰۰۰)</label>
                        <input type="text" className="w-full bg-white border border-slate-200 rounded-xl px-4 py-2.5 text-sm font-bold" value={stat.value} onChange={e => {
                          const newList = [...cmsContent.trustStats];
                          newList[idx].value = e.target.value;
                          setCmsContent({ ...cmsContent, trustStats: newList });
                        }} />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {activeSubTab === 'journey' && (
              <div className="space-y-6 animate-in fade-in duration-300">
                <div className="flex items-center justify-between">
                  <h4 className="font-bold text-slate-800">مراحل مسیر درمان</h4>
                  <button type="button" onClick={() => setCmsContent({ ...cmsContent, healingSteps: [...(cmsContent.healingSteps || []), { title: 'گام نو', description: 'توضیحات کوتاه این گام...', icon: 'Target' }] })} className="text-xs bg-indigo-50 text-indigo-600 px-4 py-2 rounded-lg font-black hover:bg-indigo-100 flex items-center gap-2">
                    <Plus size={14} /> افزودن گام
                  </button>
                </div>
                <div className="space-y-4">
                  {cmsContent.healingSteps?.map((step, idx) => (
                    <div key={idx} className="bg-slate-50 p-6 rounded-2xl border border-slate-100 flex flex-col md:flex-row gap-6 relative group">
                      <button type="button" onClick={() => setCmsContent({ ...cmsContent, healingSteps: cmsContent.healingSteps.filter((_, i) => i !== idx) })} className="absolute top-4 left-4 p-1.5 text-red-400 hover:bg-red-50 rounded-lg opacity-0 group-hover:opacity-100 transition-all"><Trash2 size={14} /></button>
                      <div className="flex-1 space-y-4">
                        <div className="space-y-1.5">
                          <label className="text-[10px] font-black text-slate-400 uppercase">عنوان گام</label>
                          <input type="text" className="w-full bg-white border border-slate-200 rounded-xl px-4 py-2.5 text-sm font-bold" value={step.title} onChange={e => {
                            const newList = [...cmsContent.healingSteps];
                            newList[idx].title = e.target.value;
                            setCmsContent({ ...cmsContent, healingSteps: newList });
                          }} />
                        </div>
                        <div className="space-y-1.5">
                          <label className="text-[10px] font-black text-slate-400 uppercase">توضیحات تکمیلی</label>
                          <textarea rows={2} className="w-full bg-white border border-slate-200 rounded-xl px-4 py-2.5 text-sm font-bold" value={step.description} onChange={e => {
                            const newList = [...cmsContent.healingSteps];
                            newList[idx].description = e.target.value;
                            setCmsContent({ ...cmsContent, healingSteps: newList });
                          }} />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {activeSubTab === 'faq' && (
              <div className="space-y-6 animate-in fade-in duration-300">
                <div className="flex items-center justify-between">
                  <h4 className="font-bold text-slate-800">سوالات متداول (FAQ)</h4>
                  <button type="button" onClick={() => setCmsContent({ ...cmsContent, faq: [...(cmsContent.faq || []), { question: 'پرسش جدید؟', answer: 'پاسخ شما در اینجا...' }] })} className="text-xs bg-indigo-50 text-indigo-600 px-4 py-2 rounded-lg font-black hover:bg-indigo-100 flex items-center gap-2">
                    <Plus size={14} /> افزودن پرسش
                  </button>
                </div>
                <div className="space-y-4">
                  {cmsContent.faq?.map((item, idx) => (
                    <div key={idx} className="bg-slate-50 p-6 rounded-2xl border border-slate-100 space-y-4 relative group">
                      <button type="button" onClick={() => setCmsContent({ ...cmsContent, faq: cmsContent.faq.filter((_, i) => i !== idx) })} className="absolute top-4 left-4 p-1.5 text-red-400 hover:bg-red-50 rounded-lg opacity-0 group-hover:opacity-100 transition-all"><Trash2 size={14} /></button>
                      <div className="space-y-1.5">
                        <label className="text-[10px] font-black text-slate-400 uppercase">متن پرسش</label>
                        <input type="text" className="w-full bg-white border border-slate-200 rounded-xl px-4 py-2.5 text-sm font-bold" value={item.question} onChange={e => {
                          const newList = [...cmsContent.faq];
                          newList[idx].question = e.target.value;
                          setCmsContent({ ...cmsContent, faq: newList });
                        }} />
                      </div>
                      <div className="space-y-1.5">
                        <label className="text-[10px] font-black text-slate-400 uppercase">متن پاسخ</label>
                        <textarea rows={3} className="w-full bg-white border border-slate-200 rounded-xl px-4 py-2.5 text-sm font-bold" value={item.answer} onChange={e => {
                          const newList = [...cmsContent.faq];
                          newList[idx].answer = e.target.value;
                          setCmsContent({ ...cmsContent, faq: newList });
                        }} />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
            {activeSubTab === 'services' && (
              <div className="space-y-6 animate-in fade-in duration-300">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  {cmsContent.services.map((service, idx) => (
                    <div key={idx} className="bg-slate-50 p-6 rounded-[2.5rem] border border-slate-100 relative group overflow-hidden">
                      <button
                        type="button"
                        onClick={() => {
                          const newServices = [...cmsContent.services];
                          newServices.splice(idx, 1);
                          setCmsContent({ ...cmsContent, services: newServices });
                        }}
                        className="absolute top-4 left-4 z-20 p-2 bg-white/80 backdrop-blur shadow-sm text-slate-400 hover:text-red-500 rounded-xl opacity-0 group-hover:opacity-100 transition-all"
                      >
                        <Trash2 size={18} />
                      </button>
                      <div className="flex flex-col gap-6">
                        <div className="relative h-44 bg-slate-200 rounded-2xl overflow-hidden border border-slate-100 shadow-inner group/img">
                          {service.image ? (
                            <img src={service.image} className="w-full h-full object-cover" alt={service.title} />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center text-slate-400">
                              <ImageIcon size={32} />
                            </div>
                          )}
                          <div className="absolute inset-0 bg-indigo-900/40 opacity-0 group-hover/img:opacity-100 transition-all flex items-center justify-center backdrop-blur-[2px]">
                            <button type="button" onClick={() => handleImageChange('service', idx)} className="bg-white text-indigo-900 px-4 py-2 rounded-xl font-black text-[10px] flex items-center gap-2 shadow-lg">
                              <Upload size={12} /> آپلود عکس
                            </button>
                          </div>
                        </div>
                        <div className="space-y-4">
                          <div className="space-y-1.5">
                            <label className="text-[10px] font-black text-slate-400 uppercase mr-1">عنوان خدمت</label>
                            <input type="text" className="w-full bg-white border border-slate-200 rounded-xl px-4 py-2.5 text-sm font-bold" value={service.title} onChange={e => {
                              const newServices = [...cmsContent.services];
                              newServices[idx].title = e.target.value;
                              setCmsContent({ ...cmsContent, services: newServices });
                            }} />
                          </div>
                          <div className="space-y-1.5">
                            <label className="text-[10px] font-black text-slate-400 uppercase mr-1">توضیح کوتاه</label>
                            <textarea rows={2} className="w-full bg-white border border-slate-200 rounded-xl px-4 py-2.5 text-sm font-bold" value={service.description} onChange={e => {
                              const newServices = [...cmsContent.services];
                              newServices[idx].description = e.target.value;
                              setCmsContent({ ...cmsContent, services: newServices });
                            }} />
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
                <button
                  type="button"
                  onClick={() => setCmsContent({ ...cmsContent, services: [...cmsContent.services, { title: 'خدمت جدید', description: 'توضیحات خدمت...', icon: 'Heart', image: '' }] })}
                  className="w-full py-6 border-2 border-dashed border-slate-200 rounded-[2.5rem] text-slate-400 font-bold hover:border-indigo-400 hover:text-indigo-400 transition-all flex items-center justify-center gap-2 group"
                >
                  <Plus size={24} className="group-hover:rotate-90 transition-transform duration-500" /> افزودن تخصص یا خدمت جدید
                </button>
              </div>
            )}

            {activeSubTab === 'about' && (
              <div className="space-y-8 animate-in fade-in duration-300">
                <div className="flex flex-col md:flex-row gap-10">
                  <div className="flex-1 space-y-6">
                    <div className="space-y-1.5">
                      <label className="text-[10px] font-black text-slate-400 uppercase mr-1">تیتر بخش درباره ما</label>
                      <input type="text" className="w-full bg-slate-50 border border-slate-100 rounded-xl px-4 py-3 text-sm font-bold focus:ring-4 focus:ring-indigo-50 outline-none" value={cmsContent.aboutTitle} onChange={e => setCmsContent({ ...cmsContent, aboutTitle: e.target.value })} />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-[10px] font-black text-slate-400 uppercase mr-1">متن کامل درباره ما</label>
                      <textarea rows={8} className="w-full bg-slate-50 border border-slate-100 rounded-xl px-4 py-3 text-sm font-bold focus:ring-4 focus:ring-indigo-50 outline-none" value={cmsContent.aboutText} onChange={e => setCmsContent({ ...cmsContent, aboutText: e.target.value })} />
                    </div>
                  </div>
                  <div className="w-full md:w-80 space-y-4">
                    <label className="text-[10px] font-black text-slate-400 uppercase mr-1">تصویر هویت بصری (درباره ما)</label>
                    <div className="relative aspect-[4/5] bg-slate-100 rounded-3xl overflow-hidden border-2 border-dashed border-slate-200 group">
                      {cmsContent.aboutImage ? (
                        <img src={cmsContent.aboutImage} className="w-full h-full object-cover" alt="About" />
                      ) : (
                        <div className="w-full h-full flex flex-col items-center justify-center text-slate-400">
                          <ImageIcon size={40} />
                          <span className="text-xs font-bold mt-2">عکسی انتخاب نشده</span>
                        </div>
                      )}
                      <div className="absolute inset-0 bg-indigo-900/40 opacity-0 group-hover:opacity-100 transition-all flex items-center justify-center backdrop-blur-sm">
                        <button type="button" onClick={() => handleImageChange('about')} className="bg-white text-indigo-900 px-6 py-2.5 rounded-full font-black text-xs flex items-center gap-2 shadow-xl hover:scale-105 active:scale-95 transition-all">
                          <Camera size={14} /> تغییر عکس
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {activeSubTab === 'social' && (
              <div className="space-y-10 animate-in fade-in duration-300">
                <div className="space-y-6">
                  <h4 className="text-sm font-black text-indigo-950 flex items-center gap-2">شبکه‌های اجتماعی</h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-1.5">
                      <label className="text-[10px] font-black text-slate-400 uppercase mr-1 flex items-center gap-1.5"><Instagram size={12} /> اینستاگرام</label>
                      <input type="text" dir="ltr" className="w-full bg-slate-50 border border-slate-100 rounded-xl px-4 py-3 text-sm font-bold" value={cmsContent.instagram} onChange={e => setCmsContent({ ...cmsContent, instagram: e.target.value })} />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-[10px] font-black text-slate-400 uppercase mr-1 flex items-center gap-1.5"><MessageSquare size={12} /> تلگرام</label>
                      <input type="text" dir="ltr" className="w-full bg-slate-50 border border-slate-100 rounded-xl px-4 py-3 text-sm font-bold" value={cmsContent.telegram} onChange={e => setCmsContent({ ...cmsContent, telegram: e.target.value })} />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-[10px] font-black text-slate-400 uppercase mr-1 flex items-center gap-1.5"><Smartphone size={12} /> واتس‌اپ</label>
                      <input type="text" dir="ltr" className="w-full bg-slate-50 border border-slate-100 rounded-xl px-4 py-3 text-sm font-bold" value={cmsContent.whatsapp} onChange={e => setCmsContent({ ...cmsContent, whatsapp: e.target.value })} />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-[10px] font-black text-slate-400 uppercase mr-1 flex items-center gap-1.5"><Twitter size={12} /> توییتر (X)</label>
                      <input type="text" dir="ltr" className="w-full bg-slate-50 border border-slate-100 rounded-xl px-4 py-3 text-sm font-bold" value={cmsContent.twitter} onChange={e => setCmsContent({ ...cmsContent, twitter: e.target.value })} />
                    </div>
                  </div>
                </div>

                <div className="space-y-6 pt-6 border-t border-slate-100">
                  <h4 className="text-sm font-black text-indigo-950 flex items-center gap-2">تنظیمات موتورهای جستجو (SEO)</h4>
                  <div className="space-y-4">
                    <div className="space-y-1.5">
                      <label className="text-[10px] font-black text-slate-400 uppercase mr-1">عنوان مرورگر (SEO Title)</label>
                      <input type="text" className="w-full bg-slate-50 border border-slate-100 rounded-xl px-4 py-3 text-sm font-bold" value={cmsContent.seoTitle} onChange={e => setCmsContent({ ...cmsContent, seoTitle: e.target.value })} />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-[10px] font-black text-slate-400 uppercase mr-1">توضیحات متا (SEO Description)</label>
                      <textarea rows={4} className="w-full bg-slate-50 border border-slate-100 rounded-xl px-4 py-3 text-sm font-bold" value={cmsContent.seoDescription} onChange={e => setCmsContent({ ...cmsContent, seoDescription: e.target.value })} />
                    </div>
                  </div>
                </div>
              </div>
            )}

            {activeSubTab === 'analytics' && (
              <div className="space-y-8 animate-in fade-in duration-300">
                <div className="bg-gradient-to-br from-indigo-50 to-purple-50 p-8 rounded-3xl border border-indigo-100">
                  <div className="flex items-start gap-4 mb-6">
                    <div className="bg-indigo-600 p-3 rounded-2xl text-white">
                      <BarChart3 size={24} />
                    </div>
                    <div>
                      <h4 className="text-lg font-black text-indigo-950">Google Analytics</h4>
                      <p className="text-xs text-indigo-700 mt-1">ردیابی و تحلیل بازدیدکنندگان وب‌سایت</p>
                    </div>
                  </div>

                  <div className="space-y-6">
                    <div className="space-y-3">
                      <label className="text-xs font-black text-indigo-900 flex items-center gap-2">
                        <span className="bg-indigo-600 text-white px-2 py-0.5 rounded-md text-[9px]">TRACKING ID</span>
                        شناسه ردیابی گوگل آنالیتیکس
                      </label>
                      <input
                        type="text"
                        dir="ltr"
                        placeholder="G-XXXXXXXXXX یا UA-XXXXXXXXX"
                        className="w-full bg-white border-2 border-indigo-200 rounded-xl px-5 py-4 text-sm font-bold focus:ring-4 focus:ring-indigo-100 focus:border-indigo-400 outline-none transition-all"
                        value={cmsContent.googleAnalyticsId || ''}
                        onChange={e => setCmsContent({ ...cmsContent, googleAnalyticsId: e.target.value })}
                      />
                    </div>

                    <div className="bg-white/60 backdrop-blur-sm p-6 rounded-2xl border border-indigo-100 space-y-4">
                      <h5 className="text-xs font-black text-indigo-950 flex items-center gap-2">
                        <Info size={14} className="text-indigo-600" />
                        راهنمای دسترسی به شناسه ردیابی
                      </h5>
                      <div className="space-y-2 text-xs text-slate-700 leading-relaxed">
                        <p className="flex items-start gap-2">
                          <span className="bg-indigo-600 text-white rounded-full w-5 h-5 flex items-center justify-center text-[10px] font-black flex-shrink-0 mt-0.5">۱</span>
                          <span>به <a href="https://analytics.google.com" target="_blank" rel="noopener noreferrer" className="text-indigo-600 font-bold hover:underline">Google Analytics</a> بروید و وارد حساب کاربری خود شوید.</span>
                        </p>
                        <p className="flex items-start gap-2">
                          <span className="bg-indigo-600 text-white rounded-full w-5 h-5 flex items-center justify-center text-[10px] font-black flex-shrink-0 mt-0.5">۲</span>
                          <span>از منوی تنظیمات (Admin)، گزینه <strong>Property Settings</strong> را انتخاب کنید.</span>
                        </p>
                        <p className="flex items-start gap-2">
                          <span className="bg-indigo-600 text-white rounded-full w-5 h-5 flex items-center justify-center text-[10px] font-black flex-shrink-0 mt-0.5">۳</span>
                          <span>شناسه ردیابی (Tracking ID) را کپی کنید. این شناسه با <code className="bg-slate-200 px-2 py-0.5 rounded text-[11px] font-mono">G-</code> یا <code className="bg-slate-200 px-2 py-0.5 rounded text-[11px] font-mono">UA-</code> شروع می‌شود.</span>
                        </p>
                        <p className="flex items-start gap-2">
                          <span className="bg-indigo-600 text-white rounded-full w-5 h-5 flex items-center justify-center text-[10px] font-black flex-shrink-0 mt-0.5">۴</span>
                          <span>شناسه را در فیلد بالا وارد کرده و فراموش نکنید که دکمه "ذخیره تمامی تغییرات" را بزنید.</span>
                        </p>
                      </div>
                    </div>

                    <div className="bg-amber-50 border border-amber-200 p-5 rounded-2xl">
                      <div className="flex items-start gap-3">
                        <div className="text-amber-600 flex-shrink-0 mt-0.5">
                          <Info size={18} />
                        </div>
                        <div className="text-xs text-amber-900 leading-relaxed">
                          <p className="font-black mb-1">توجه مهم:</p>
                          <p>پس از ذخیره شناسه ردیابی، برای فعال شدن کامل Google Analytics، نیاز است که اسکریپت آنالیتیکس را در فایل <code className="bg-amber-200 px-1.5 py-0.5 rounded text-[10px] font-mono">index.html</code> پروژه خود قرار دهید. در صورت نیاز به راهنمایی، با توسعه‌دهنده وب‌سایت تماس بگیرید.</p>
                        </div>
                      </div>
                    </div>

                    {cmsContent.googleAnalyticsId && (
                      <div className="bg-green-50 border border-green-200 p-5 rounded-2xl">
                        <div className="flex items-start gap-3">
                          <div className="text-green-600 flex-shrink-0 mt-0.5">
                            <CheckCircle2 size={18} />
                          </div>
                          <div className="text-xs text-green-900">
                            <p className="font-black mb-1">شناسه ذخیره شده:</p>
                            <code className="bg-green-200 px-3 py-1.5 rounded-lg text-xs font-mono block mt-2 text-green-950" dir="ltr">
                              {cmsContent.googleAnalyticsId}
                            </code>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}
          </form>
        </div>
      )}

      {/* Result View Modal - Enhanced */}
      {selectedResult && analysisData && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 md:p-10 bg-slate-900/80 backdrop-blur-md animate-in fade-in duration-300">
          <div className="bg-white rounded-[3rem] w-full max-w-6xl h-full overflow-hidden flex flex-col shadow-2xl animate-in zoom-in-95 duration-300 printable-area">
            <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50 no-print">
              <div className="flex items-center gap-3">
                <div onClick={() => setSelectedResult(null)} className="cursor-pointer text-slate-400 hover:text-slate-600 transition-colors"><ChevronLeft size={24} /></div>
                <div className="bg-indigo-600 p-2 rounded-xl text-white"><User size={20} /></div>
                <div><h2 className="text-xl font-black text-slate-900">{selectedResult.patientId}</h2><p className="text-[10px] text-slate-500 text-right">{selectedResult.type} - {selectedResult.date}</p></div>
              </div>
              <div className="flex gap-3">
                <button onClick={handlePrint} className="flex items-center gap-2 px-5 py-2.5 bg-white border border-slate-200 rounded-xl font-bold text-sm text-slate-600 hover:bg-slate-50"><Printer size={18} /> چاپ گزارش</button>
                <button onClick={() => setSelectedResult(null)} className="p-2 bg-white hover:bg-red-50 text-slate-400 hover:text-red-500 rounded-xl border border-slate-200"><X size={20} /></button>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-8 md:p-12 space-y-12 bg-white">
              {/* Print Header */}
              <div className="hidden print:block text-center border-b-2 border-slate-200 pb-8 mb-8">
                <h1 className="text-3xl font-black mb-2">{cmsContent.clinicName}</h1>
                <h2 className="text-xl font-bold text-slate-700">گزارش تخصصی ارزیابی روان‌شناختی</h2>
                <div className="flex justify-center gap-8 mt-4 text-sm text-slate-500">
                  <p>نام مراجع: {selectedResult.patientId}</p>
                  <p>نوع آزمون: {selectedResult.type}</p>
                  <p>تاریخ: {selectedResult.date}</p>
                </div>
              </div>

              {/* Chart Section */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-16">
                <div className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm">
                  <h3 className="text-xl font-black text-slate-900 mb-8 flex items-center gap-3">
                    <Radar className="text-indigo-600" /> تحلیل حوزه‌های اصلی
                  </h3>
                  <div className="h-[300px] w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <RadarChart cx="50%" cy="50%" outerRadius="80%" data={analysisData.domains}>
                        <PolarGrid stroke="#e2e8f0" />
                        <PolarAngleAxis dataKey="subject" tick={{ fill: '#64748b', fontSize: 10 }} />
                        <RadarArea name="شدت" dataKey="A" stroke="#4f46e5" fill="#4f46e5" fillOpacity={0.5} />
                      </RadarChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                <div className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm">
                  <h3 className="text-xl font-black text-slate-900 mb-8 flex items-center gap-3">
                    <PieIcon className="text-indigo-600" /> توزیع تله‌ها
                  </h3>
                  <div className="h-[300px] w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie data={analysisData.pie} cx="50%" cy="50%" innerRadius={60} outerRadius={80} paddingAngle={5} dataKey="value">
                          {analysisData.pie.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={entry.color} />
                          ))}
                        </Pie>
                        <Tooltip />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                <div className="md:col-span-2 lg:col-span-1 bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm">
                  <h3 className="text-xl font-black text-slate-900 mb-8 flex items-center gap-3">
                    <BarChart3 className="text-indigo-600" /> نمرات تفکیکی
                  </h3>
                  <div className="h-[300px] w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={analysisData.bar} layout="vertical">
                        <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#f1f5f9" />
                        <XAxis type="number" hide />
                        <YAxis dataKey="name" type="category" width={100} tick={{ fill: '#475569', fontSize: 10, fontWeight: 700 }} />
                        <Tooltip />
                        <Bar dataKey="score" radius={[0, 10, 10, 0]}>
                          {analysisData.bar.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={entry.score > 4 ? '#ef4444' : entry.score > 2 ? '#f59e0b' : '#10b981'} />
                          ))}
                        </Bar>
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              </div>

              {/* Detailed Interpretation Section */}
              <div className="space-y-8">
                <h3 className="text-lg font-black text-slate-900 flex items-center gap-2">
                  <FileText size={20} className="text-indigo-600" /> تحلیل تفصیلی و تشریح نتایج
                </h3>
                <div className="grid grid-cols-1 gap-6">
                  {analysisData.bar.map((item, idx) => (
                    <div key={idx} className={`p-8 rounded-[2rem] border transition-all ${item.score >= 4 ? 'bg-red-50/50 border-red-100' : 'bg-slate-50 border-slate-100 text-right'}`}>
                      <div className="flex justify-between items-center mb-4">
                        <h4 className="font-black text-slate-900 text-lg">{item.name}</h4>
                        <div className="flex items-center gap-3">
                          <span className="text-xs font-bold text-slate-500">میانگین امتیاز:</span>
                          <span className={`px-4 py-1.5 rounded-full font-black text-sm ${item.score >= 4 ? 'bg-red-500 text-white' : 'bg-slate-200 text-slate-700'}`}>
                            {item.score} از ۶
                          </span>
                        </div>
                      </div>
                      <p className="text-slate-700 leading-8 text-sm text-right">
                        {item.description}
                      </p>
                      {item.score >= 4 && (
                        <div className="mt-6 p-6 bg-white/60 border border-red-100 rounded-2xl">
                          <h5 className="font-black text-red-700 text-xs mb-3 flex items-center gap-2">
                            <TrendingUp size={14} /> پیشنهاد درمانی (برای تراپیست)
                          </h5>
                          <p className="text-red-900 text-xs leading-6">
                            با توجه به نمره بالینی در این مقیاس، توصیه می‌شود در جلسات آتی بر روی تکنیک‌های تصویرسازی ذهنی و بازوالدینی طرحواره‌ای تمرکز شود. بررسی ریشه‌های تحولی این طرحواره در دوران کودکی اولویت دارد.
                          </p>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              {/* Footer for Printing */}
              <div className="hidden print:flex justify-between items-center border-t-2 border-slate-100 pt-8 mt-12 text-[10px] text-slate-400 font-bold">
                <p>تولید شده توسط سیستم مدیریت کلینیک - {cmsContent?.clinicName}</p>
                <p>صفحه {selectedResult.patientId}</p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;
