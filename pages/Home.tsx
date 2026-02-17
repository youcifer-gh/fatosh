
import React, { useState, useEffect } from 'react';
import { SCHEMAS } from '../constants';
import SchemaCard from '../components/SchemaCard';
import {
  Sparkles, ArrowLeft, Brain, Target, Heart, ShieldCheck, Zap, Users, BookOpen,
  Instagram, MessageSquare, Smartphone as WhatsApp, Twitter, ClipboardList,
  ChevronDown, Star, Award, Shield, CheckCircle2, Activity, Smartphone, Clock
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { StorageService } from '../storage';

const Home: React.FC = () => {
  const [content, setContent] = useState<any>(null);
  const [openFaq, setOpenFaq] = useState<number | null>(null);

  useEffect(() => {
    const fetchContent = async () => {
      const data = await StorageService.getSiteContent();
      setContent(data);
    };
    fetchContent();

    window.addEventListener('cms_content_updated', fetchContent);
    return () => window.removeEventListener('cms_content_updated', fetchContent);
  }, []);

  if (!content) return null; // Or a loading spinner

  const iconMap: Record<string, any> = {
    'Brain': <Brain size={32} />,
    'Heart': <Heart size={32} />,
    'Users': <Users size={32} />,
    'ShieldCheck': <ShieldCheck size={32} />,
    'ClipboardList': <ClipboardList size={32} />,
    'Target': <Target size={32} />,
    'Zap': <Zap size={32} />,
    'Star': <Star size={28} />,
    'Award': <Award size={28} />,
    'CheckCircle2': <CheckCircle2 size={28} />,
    'Shield': <Shield size={28} />,
    'Activity': <Activity size={32} />
  };

  return (
    <div className="space-y-10 pb-12">
      {/* 1. Ultra-Premium Hero Section */}
      <section className="relative overflow-hidden rounded-[3.5rem] bg-slate-950 min-h-[600px] flex items-center mx-2 md:mx-0 shadow-2xl">
        <div className="absolute inset-0">
          <img
            src={content.heroImage || "https://images.unsplash.com/photo-1518600506278-4e8ef466b810?auto=format&fit=crop&q=80&w=2000"}
            alt="Deep Thinking"
            className="w-full h-full object-cover opacity-40 scale-105 animate-slow-zoom"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/60 to-transparent"></div>
          <div className="absolute inset-0 bg-gradient-to-l from-indigo-500/10 via-transparent to-purple-500/10"></div>
        </div>

        <div className="relative z-10 max-w-5xl px-8 md:px-16 py-20 text-white">
          <div className="inline-flex items-center gap-2 bg-white/5 backdrop-blur-2xl border border-white/10 px-4 py-2 rounded-full text-xs font-black mb-8 text-indigo-300 animate-slide-up">
            <Sparkles size={16} className="animate-pulse" />
            <span className="tracking-wide uppercase">تحولی نو در روان‌درمانی مدرن</span>
          </div>
          <h1 className="text-4xl md:text-7xl font-black mb-6 leading-[1.2] animate-slide-up delay-100 italic">
            {content.heroTitle}
          </h1>
          <p className="text-slate-300 text-lg md:text-xl mb-10 leading-relaxed max-w-2xl font-light animate-slide-up delay-200">
            {content.heroSubtitle}
          </p>
          <div className="flex flex-wrap gap-5 animate-slide-up delay-300">
            <Link to="/tests" className="group bg-indigo-600 text-white px-10 py-5 rounded-[2rem] font-black text-lg hover:shadow-[0_20px_40px_rgba(79,70,229,0.3)] hover:-translate-y-1 transition-all flex items-center gap-3">
              {content.heroCta}
              <ArrowLeft size={20} className="group-hover:-translate-x-2 transition-transform" />
            </Link>
            <Link to="/booking" className="bg-white/5 backdrop-blur-xl border border-white/10 text-white px-10 py-5 rounded-[2rem] font-black text-lg hover:bg-white/10 transition-all">
              دریافت نوبت مشاوره
            </Link>
          </div>
        </div>

        {/* Floating Decorative Elements */}
        <div className="absolute top-1/4 right-1/4 w-64 h-64 bg-indigo-500/20 rounded-full blur-[100px] animate-pulse"></div>
        <div className="absolute bottom-1/4 left-1/4 w-96 h-96 bg-purple-500/10 rounded-full blur-[120px] animate-pulse delay-1000"></div>
      </section>

      {/* 2. Trust States (Metric Section) */}
      <section className="max-w-6xl mx-auto px-6 -mt-16 md:-mt-24 relative z-20">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {content.trustStats?.map((stat, i) => (
            <div key={i} className="bg-white p-8 rounded-[2.5rem] shadow-xl border border-slate-50 flex flex-col items-center text-center group hover:scale-105 transition-all duration-500">
              <div className="w-14 h-14 bg-indigo-50 rounded-2xl flex items-center justify-center text-indigo-600 mb-4 group-hover:bg-indigo-600 group-hover:text-white transition-colors">
                {iconMap[stat.icon] || <Shield size={28} />}
              </div>
              <p className="text-3xl font-black text-slate-900 mb-1">{stat.value}</p>
              <p className="text-slate-400 text-sm font-bold uppercase tracking-tight">{stat.label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* 3. The Healing Journey (Steps) */}
      <section className="max-w-7xl mx-auto px-6 py-2">
        <div className="text-center mb-8 space-y-2">
          <h2 className="text-3xl md:text-5xl font-black text-slate-900 leading-tight">مسیر رهایی از تله‌های زندگی</h2>
          <p className="text-slate-500 max-w-2xl mx-auto text-base leading-relaxed">ما در ۴ گام اساسی، شما را از شناسایی تا درمان و تغییر الگوهای تکراری همراهی می‌کنیم.</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 relative">
          {/* Connector Line (Hidden on mobile) */}
          <div className="hidden md:block absolute top-1/3 left-0 right-0 h-0.5 bg-gradient-to-r from-transparent via-slate-200 to-transparent -z-10"></div>

          {content.healingSteps?.map((step, i) => (
            <div key={i} className="relative bg-white p-8 rounded-[3rem] border border-slate-100 hover:border-indigo-100 hover:shadow-2xl hover:shadow-indigo-500/5 transition-all group">
              <div className="absolute -top-4 -right-4 w-10 h-10 bg-indigo-600 text-white rounded-full flex items-center justify-center font-black text-lg border-4 border-white shadow-lg">
                {i + 1}
              </div>
              <div className="w-16 h-16 bg-slate-50 rounded-2xl flex items-center justify-center text-slate-400 mb-6 group-hover:text-indigo-600 transition-colors">
                {iconMap[step.icon] || <Activity size={32} />}
              </div>
              <h3 className="text-xl font-black text-slate-900 mb-4">{step.title}</h3>
              <p className="text-slate-500 text-sm leading-relaxed text-justify">{step.description}</p>
            </div>
          ))}
        </div>
      </section>

      {/* 4. Specialized Services Grid */}
      <section className="bg-slate-50 py-10 rounded-[4rem] border border-slate-100 mx-2 md:mx-0">
        <div className="max-w-6xl mx-auto px-6">
          <div className="flex flex-col md:flex-row justify-between items-end gap-6 mb-8">
            <div className="space-y-2">
              <h2 className="text-3xl md:text-5xl font-black text-slate-900">خدمات تخصصی ما</h2>
              <p className="text-slate-500 max-w-xl text-base">رویکردهای نوین در درمان طرحواره، روابط عاطفی و رشد فردی.</p>
            </div>
            <Link to="/booking" className="text-indigo-600 font-black flex items-center gap-2 hover:gap-4 transition-all pb-1 border-b-2 border-indigo-600 text-sm">
              مشاهده همه‌ خدمات <ArrowLeft size={16} />
            </Link>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {content.services.map((service, i) => (
              <div key={i} className="bg-white rounded-[3rem] border border-slate-200/50 hover:bg-white hover:shadow-2xl hover:shadow-indigo-500/10 transition-all duration-700 hover:-translate-y-3 group cursor-pointer shadow-sm overflow-hidden flex flex-col">
                <div className="relative h-56 overflow-hidden">
                  <img
                    src={service.image || `https://images.unsplash.com/photo-${1516062423079 + i}-7e07afeed224?auto=format&fit=crop&q=80&w=1000`}
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                    alt={service.title}
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-indigo-950/60 to-transparent"></div>
                  <div className="absolute bottom-6 right-6 w-14 h-14 bg-white/10 backdrop-blur-md rounded-2xl flex items-center justify-center text-white border border-white/20">
                    {iconMap[service.icon] || <Heart size={28} />}
                  </div>
                </div>
                <div className="p-8 space-y-4 flex-1">
                  <h3 className="text-2xl font-black text-slate-800">{service.title}</h3>
                  <p className="text-sm leading-relaxed text-slate-500 line-clamp-3">{service.description}</p>
                </div>
                <div className="px-8 py-6 border-t border-slate-50 flex justify-between items-center group/btn">
                  <span className="text-xs font-black text-indigo-600 uppercase tracking-widest">اطلاعات بیشتر</span>
                  <div className="p-2 bg-indigo-50 text-indigo-600 rounded-xl group-hover/btn:bg-indigo-600 group-hover/btn:text-white transition-all">
                    <ArrowLeft size={18} />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 5. About Section with Visual Identity */}
      <section className="max-w-7xl mx-auto px-6 py-2">
        <div className="bg-white rounded-[4rem] border border-slate-100 shadow-sm overflow-hidden flex flex-col lg:flex-row">
          <div className="lg:w-1/2 relative min-h-[350px]">
            <img
              src={content.aboutImage || "https://images.unsplash.com/photo-1573497019940-1c28c88b4f3e?auto=format&fit=crop&q=80&w=1000"}
              alt="Our Mission"
              className="absolute inset-0 w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-indigo-950/20"></div>
          </div>
          <div className="lg:w-1/2 p-10 md:p-16 space-y-6 flex flex-col justify-center">
            <div className="flex items-center gap-3 text-indigo-600 font-black text-sm uppercase tracking-widest">
              <Award size={20} /> کیفیت جهانی، تجربه بومی
            </div>
            <h2 className="text-3xl md:text-5xl font-black text-slate-900 leading-tight">{content.aboutTitle}</h2>
            <p className="text-slate-600 leading-loose text-justify text-lg font-light">
              {content.aboutText}
            </p>
            <div className="grid grid-cols-2 gap-8 pt-6">
              <div>
                <p className="text-3xl font-black text-indigo-600">۱۵+</p>
                <p className="text-slate-400 text-xs font-bold uppercase mt-1">سال تجربه درخشان</p>
              </div>
              <div>
                <p className="text-3xl font-black text-indigo-600">۱۰۰٪</p>
                <p className="text-slate-400 text-xs font-bold uppercase mt-1">رضایت مراجعین</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 6. Frequently Asked Questions (Premium Accordion) */}
      <section className="max-w-4xl mx-auto px-6 py-2">
        <div className="text-center mb-8 space-y-2">
          <h2 className="text-3xl md:text-4xl font-black text-slate-900">پاسخ به پرسش‌های متداول</h2>
          <p className="text-slate-500 text-sm">هر آنچه در مسیر درمان طرحواره نیاز است بدانید.</p>
        </div>
        <div className="space-y-4">
          {content.faq?.map((item, i) => (
            <div key={i} className="bg-white rounded-[2rem] border border-slate-200 overflow-hidden transition-all duration-300">
              <button
                onClick={() => setOpenFaq(openFaq === i ? null : i)}
                className="w-full px-8 py-6 flex items-center justify-between text-right group"
              >
                <span className={`text-lg font-bold transition-colors ${openFaq === i ? 'text-indigo-600' : 'text-slate-900'}`}>{item.question}</span>
                <div className={`p-2 rounded-xl transition-all ${openFaq === i ? 'bg-indigo-600 text-white rotate-180' : 'bg-slate-50 text-slate-400 group-hover:bg-slate-100'}`}>
                  <ChevronDown size={20} />
                </div>
              </button>
              <div className={`transition-all duration-500 ease-in-out ${openFaq === i ? 'max-h-[300px] opacity-100' : 'max-h-0 opacity-0 overflow-hidden'}`}>
                <div className="px-8 pb-8 text-slate-500 leading-loose text-justify border-t border-slate-50 pt-6">
                  {item.answer}
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 7. Footer - Final Call to Action & Info */}
      <footer className="bg-slate-900 rounded-[4rem] text-white p-12 md:p-24 relative overflow-hidden mx-2 md:mx-0">
        <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-600/20 blur-[120px]"></div>
        <div className="relative z-10 grid grid-cols-1 lg:grid-cols-2 gap-16 items-start">
          <div className="space-y-8">
            <h3 className="text-4xl font-black leading-tight tracking-tight">آماده‌اید تا زندگی خود را <br /><span className="text-indigo-400">بازتعریف کنید؟</span></h3>
            <p className="text-slate-400 max-w-sm text-lg italic">"تغییر دردناک است، اما ماندن در تله‌های قدیمی کشنده است."</p>
            <div className="flex gap-4">
              {[
                { icon: <Instagram size={22} />, link: content.instagram },
                { icon: <MessageSquare size={22} />, link: content.telegram },
                { icon: <WhatsApp size={22} />, link: content.whatsapp },
                { icon: <Twitter size={22} />, link: content.twitter },
              ].map((social, i) => (
                <a key={i} href={social.link} target="_blank" rel="noreferrer" className="w-14 h-14 bg-white/5 border border-white/10 rounded-2xl flex items-center justify-center hover:bg-indigo-600 hover:border-indigo-600 transition-all">
                  {social.icon}
                </a>
              ))}
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
            <div className="space-y-6">
              <h4 className="text-indigo-400 font-black uppercase text-xs tracking-widest">اطلاعات تماس</h4>
              <div className="space-y-4">
                <p className="flex items-center gap-3 text-sm"><Smartphone size={18} className="text-indigo-500" /> {content.phone}</p>
                <p className="flex items-center gap-3 text-sm"><Target size={18} className="text-indigo-500" /> {content.address}</p>
                <p className="flex items-center gap-3 text-sm"><Clock size={18} className="text-indigo-500" /> {content.workingHours}</p>
              </div>
            </div>
            <div className="space-y-6">
              <h4 className="text-indigo-400 font-black uppercase text-xs tracking-widest">لینک‌های سریع</h4>
              <div className="grid grid-cols-1 gap-4 text-sm font-medium">
                <Link to="/tests" className="hover:text-indigo-400 transition-colors">شروع ارزیابی طرحواره‌ها</Link>
                <Link to="/booking" className="hover:text-indigo-400 transition-colors">رزرو وقت مشاوره</Link>
                <Link to="/contact" className="hover:text-indigo-400 transition-colors">تماس مستقیم با کلینیک</Link>
              </div>
            </div>
          </div>
        </div>
        <div className="mt-20 pt-10 border-t border-white/5 flex flex-col md:flex-row justify-between items-center gap-6 text-slate-500 text-[10px] font-bold">
          <div className="flex items-center gap-4">
            {content.logo && <img src={content.logo} alt="Logo" className="h-6 w-auto opacity-50 grayscale hover:grayscale-0 transition-all" />}
            <p className="uppercase tracking-widest">© {new Date().getFullYear()} {content.clinicName} — ALL RIGHTS RESERVED</p>
          </div>
          <p>{content.footerText}</p>
        </div>
      </footer>
    </div>
  );
};

export default Home;
