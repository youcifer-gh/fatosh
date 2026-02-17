
import React, { useState, useMemo, useEffect } from 'react';
import { TestType } from '../types';
import { TEST_QUESTIONS } from '../constants';
import { ClipboardCheck, ArrowRight, BarChart3, Radar, Download, ChevronLeft, AlertCircle, ShieldAlert, Lock, PieChart as PieIcon } from 'lucide-react';
import { StorageService } from '../storage';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar as RadarArea, Cell, PieChart, Pie } from 'recharts';

const TestCenter: React.FC = () => {
  const [activeTest, setActiveTest] = useState<TestType | null>(null);
  const [currentStep, setCurrentStep] = useState(0);
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [isFinished, setIsFinished] = useState(false);
  const [patientName, setPatientName] = useState('');
  const [showError, setShowError] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [captcha, setCaptcha] = useState({ num1: 0, num2: 0, sum: 0 });
  const [userCaptcha, setUserCaptcha] = useState('');
  const [isVerified, setIsVerified] = useState(false);

  useEffect(() => {
    generateCaptcha();
  }, []);

  const generateCaptcha = () => {
    const n1 = Math.floor(Math.random() * 10) + 1;
    const n2 = Math.floor(Math.random() * 10) + 1;
    setCaptcha({ num1: n1, num2: n2, sum: n1 + n2 });
    setUserCaptcha('');
  };

  const handleDownloadPDF = () => {
    const originalTitle = document.title;
    document.title = `گزارش_${activeTest}_${patientName}_${new Date().toLocaleDateString('fa-IR')}`;
    window.print();
    document.title = originalTitle;
  };

  const tests = Object.values(TestType);

  const answerLabels: Record<number, string> = {
    1: 'هیچ وقت',
    2: 'به ندرت',
    3: 'گاهی',
    4: 'اغلب',
    5: 'مدام',
    6: 'همیشه'
  };

  const startTest = (type: TestType) => {
    if (!patientName.trim()) {
      setShowError(true);
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    if (parseInt(userCaptcha) !== captcha.sum) {
      alert('لطفاً پاسخ امنیتی را به درستی وارد کنید.');
      generateCaptcha();
      return;
    }

    setIsVerified(true);
    setActiveTest(type);
    setCurrentStep(0);
    setAnswers({});
    setIsFinished(false);
    setIsSubmitting(false);
  };

  const handleAnswer = (value: number) => {
    const questions = TEST_QUESTIONS[activeTest!];
    const newAnswers = { ...answers, [questions[currentStep].id]: value };
    setAnswers(newAnswers);

    if (currentStep < questions.length - 1) {
      setCurrentStep(currentStep + 1);
    } else {
      finishTest(newAnswers);
    }
  };

  const finishTest = async (finalAnswers: Record<number, number>) => {
    if (isSubmitting) return;
    setIsSubmitting(true);
    try {
      await StorageService.saveResult({
        id: Math.random().toString(36).substr(2, 9),
        patientId: patientName || 'مراجع ناشناس',
        type: activeTest!,
        date: new Date().toLocaleDateString('fa-IR'),
        scores: finalAnswers,
        answers: finalAnswers,
        interpretation: `تحلیل تخصصی ${activeTest} با موفقیت انجام شد.`
      });
      setIsFinished(true);
    } catch (error) {
      console.error('Error saving test results:', error);
      setIsSubmitting(false);
    }
  };

  const analysisData = useMemo(() => {
    if (!activeTest || !isFinished) return { bar: [], activeSchemas: [], domains: [], pie: [] };

    const questions = TEST_QUESTIONS[activeTest];
    const categories: Record<string, { total: number, count: number }> = {};

    questions.forEach(q => {
      if (!categories[q.category]) categories[q.category] = { total: 0, count: 0 };
      const rawScore = answers[q.id] || 0;
      const finalScore = q.isReverse ? (7 - rawScore) : rawScore;
      categories[q.category].total += finalScore;
      categories[q.category].count += 1;
    });

    const barData = Object.keys(categories).map(cat => {
      const average = categories[cat].total / (categories[cat].count || 1);
      return {
        name: cat,
        score: Number(average.toFixed(2)),
        severity: average >= 3 ? "بالا (تله فعال)" : "پایین"
      };
    }).sort((a, b) => b.score - a.score);

    let domainsData: any[] = [];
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
        { name: 'روابط فردی', items: ["خانواده", "ازدواج/روابط", "فرزندپروری"] },
        { name: 'مشارکت پویای اجتماعی', items: ["دوستی/اجتماعی", "مسئولیت اجتماعی"] },
        { name: 'رشد و کارایی', items: ["کار و شغل", "آموزش"] },
        { name: 'خودمراقبتی و معنا', items: ["تفریح", "معنویت", "سلامت"] },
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

    // Special logic for VLQ Gap Analysis
    let vlqAnalysis: any[] = [];
    if (activeTest === TestType.VALUES) {
      const areas = ["خانواده", "ازدواج/روابط", "فرزندپروری", "دوستی/اجتماعی", "کار و شغل", "آموزش", "تفریح", "معنویت", "مسئولیت اجتماعی", "سلامت"];
      vlqAnalysis = areas.map((area, index) => {
        const imp = answers[index + 1] || 0;
        const cons = answers[index + 11] || 0;
        const gap = imp - cons;
        return {
          area,
          importance: imp,
          consistency: cons,
          weightedScore: imp * cons,
          gap,
          priority: (imp >= 8 && gap >= 3) ? "اولویت بالا برای تغییر" : "وضعیت عادی"
        };
      });
    }

    let totalScore = 0;
    questions.forEach(q => {
      const rawScore = answers[q.id] || 0;
      totalScore += q.isReverse ? (7 - rawScore) : rawScore;
    });
    const totalAverage = totalScore / (questions.length || 1);
    let severityLabel = "";
    if (activeTest === TestType.AVOIDANCE) {
      if (totalAverage < 2.5) severityLabel = "سطح اجتناب پایین و سلامت مقابله‌ای";
      else if (totalAverage <= 3.5) severityLabel = "اجتناب متوسط (مستعد استفاده از مکانیسم‌های دفاعی)";
      else severityLabel = "اجتناب شدید (فرار از موقعیت‌های رشد)";
    }

    return {
      bar: barData,
      domains: domainsData,
      pie: pieData,
      totalAverage: Number(totalAverage.toFixed(2)),
      severityLabel,
      vlqAnalysis
    };
  }, [isFinished, activeTest, answers]);

  if (isFinished) {
    return (
      <div className="space-y-10 animate-in fade-in zoom-in duration-700 pb-20 printable-report">
        <div className="bg-white p-8 md:p-12 rounded-[3.5rem] shadow-2xl border border-slate-100">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-12 gap-6">
            <div>
              <h2 className="text-4xl font-black text-slate-900 mb-2">گزارش جامع {activeTest}</h2>
              <p className="text-slate-500 text-lg">تحلیل داده‌های مراجع: <span className="text-indigo-600 font-bold">{patientName}</span></p>
            </div>
            <button
              onClick={handleDownloadPDF}
              className="bg-indigo-600 text-white px-8 py-4 rounded-2xl font-bold flex items-center gap-2 shadow-lg shadow-indigo-100 hover:bg-indigo-700 transition-all no-print"
            >
              <Download size={20} /> دریافت خروجی PDF
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 mb-16">
            {/* Chart 1: Bar Chart */}
            <div className="lg:col-span-8 bg-slate-50/50 p-8 rounded-[2.5rem] border border-slate-100">
              <h3 className="font-black text-2xl text-slate-800 mb-10 flex items-center gap-3">
                <BarChart3 className="text-indigo-600" size={28} /> تحلیل تفکیکی مولفه‌ها
              </h3>
              <div className="h-[500px]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={analysisData.bar} layout="vertical">
                    <CartesianGrid strokeDasharray="3 3" horizontal stroke="#e2e8f0" />
                    <XAxis type="number" domain={[0, 6]} hide />
                    <YAxis dataKey="name" type="category" width={160} tick={{ fontSize: 10, fontFamily: 'Vazirmatn' }} />
                    <Tooltip cursor={{ fill: '#f8fafc' }} />
                    <Bar dataKey="score" radius={[0, 10, 10, 0]} barSize={16}>
                      {analysisData.bar.map((entry: any, index: number) => (
                        <Cell key={`cell-${index}`} fill={(activeTest === TestType.SCHEMA && entry.score >= 3) || (activeTest === TestType.PARENTING && entry.score > 4) ? '#ef4444' : entry.score >= 4 ? '#10b981' : entry.score >= 3 ? '#6366f1' : '#94a3b8'} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Chart 2: Radar Chart */}
            <div className="lg:col-span-4 bg-slate-50/50 p-8 rounded-[2.5rem] border border-slate-100">
              <h3 className="font-black text-2xl text-slate-800 mb-10 flex items-center gap-3">
                <Radar className="text-purple-600" size={28} /> پروفایل حوزه‌ها
              </h3>
              <div className="h-[300px]">
                <ResponsiveContainer width="100%" height="100%">
                  <RadarChart cx="50%" cy="50%" outerRadius="75%" data={analysisData.domains}>
                    <PolarGrid stroke="#cbd5e1" />
                    <PolarAngleAxis dataKey="subject" tick={{ fontSize: 10, fontFamily: 'Vazirmatn' }} />
                    <PolarRadiusAxis angle={30} domain={[0, 6]} />
                    <RadarArea name="شدت" dataKey="A" stroke="#8b5cf6" fill="#8b5cf6" fillOpacity={0.4} />
                  </RadarChart>
                </ResponsiveContainer>
              </div>
              <div className="mt-8 space-y-2">
                {analysisData.domains.map((d, i) => (
                  <div key={i} className="flex justify-between items-center p-3 bg-white rounded-xl border border-slate-100">
                    <span className="text-xs font-bold text-slate-600">{d.subject}</span>
                    <span className="font-black text-indigo-600 text-sm">{d.A} / 6</span>
                  </div>
                ))}
              </div>

              {activeTest === TestType.SCHEMA && (
                <div className="mt-10 p-5 bg-red-50 rounded-3xl border border-red-100">
                  <h4 className="text-sm font-black text-red-700 mb-4 flex items-center gap-2">
                    <ShieldAlert size={16} /> تله‌های زندگی فعال
                  </h4>
                  <div className="space-y-2">
                    {analysisData.bar.filter((b: any) => b.score >= 3).map((b: any, i: number) => (
                      <div key={i} className="flex justify-between items-center text-[10px] font-bold text-red-600">
                        <span>{b.name}</span>
                        <span className="bg-red-100 px-1.5 py-0.5 rounded-md">{b.score}</span>
                      </div>
                    ))}
                    {analysisData.bar.filter((b: any) => b.score >= 3).length === 0 && (
                      <p className="text-[10px] text-slate-400 text-center">تله فعالی شناسایی نشد.</p>
                    )}
                  </div>
                </div>
              )}

              {activeTest === TestType.PARENTING && (
                <div className="mt-10 p-5 bg-red-50 rounded-3xl border border-red-100">
                  <h4 className="text-sm font-black text-red-700 mb-4 flex items-center gap-2">
                    <AlertCircle size={16} /> رفتارهای آسیب‌رسان والد
                  </h4>
                  <div className="space-y-2">
                    {analysisData.bar.filter((b: any) => b.score > 4).map((b: any, i: number) => (
                      <div key={i} className="flex justify-between items-center text-[10px] font-bold text-red-600">
                        <span>{b.name}</span>
                        <span className="bg-red-100 px-1.5 py-0.5 rounded-md">{b.score}</span>
                      </div>
                    ))}
                    {analysisData.bar.filter((b: any) => b.score > 4).length === 0 && (
                      <p className="text-[10px] text-slate-400 text-center">رفتار آسیب‌رسان شدیدی شناسایی نشد.</p>
                    )}
                  </div>
                  <p className="mt-4 text-[9px] text-slate-500 leading-relaxed font-bold border-t border-red-100 pt-3">
                    نمرات بالای ۴ نشان‌دهنده رفتارهایی است که به احتمال قوی ریشه شکل‌گیری طرحواره‌های مراجع هستند.
                  </p>
                </div>
              )}
            </div>

            {/* Chart 3: Pie Chart */}
            <div className="lg:col-span-12 bg-slate-900 p-12 rounded-[3.5rem] text-white overflow-hidden relative page-break">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
                <div>
                  <h3 className="font-black text-3xl mb-6 flex items-center gap-3">
                    <PieIcon size={32} className="text-indigo-400" /> توزیع تله‌های بالینی
                  </h3>
                  <p className="text-indigo-200 leading-loose text-lg mb-8">
                    این نمودار توزیع انرژی روانی مراجع را در حوزه‌های اصلی نشان می‌دهد. هر چه سهم یک بخش بزرگتر باشد، تاثیر آن در زندگی مراجع عمیق‌تر است.
                  </p>
                  <div className="grid grid-cols-2 gap-4">
                    {analysisData.pie.map((p, i) => (
                      <div key={i} className="flex items-center gap-2">
                        <div className="w-3 h-3 rounded-full" style={{ backgroundColor: p.color }}></div>
                        <span className="text-sm font-medium text-slate-300">{p.name}</span>
                      </div>
                    ))}
                  </div>
                </div>
                <div className="h-[350px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={analysisData.pie}
                        innerRadius={80}
                        outerRadius={120}
                        paddingAngle={5}
                        dataKey="value"
                      >
                        {analysisData.pie.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>
          </div>

          {activeTest === TestType.AVOIDANCE && (
            <div className="bg-indigo-50 border border-indigo-100 p-8 rounded-[2.5rem] mt-10 animate-in fade-in slide-in-from-top-4 duration-700">
              <div className="flex flex-col md:flex-row items-center gap-8">
                <div className="bg-white p-6 rounded-3xl shadow-sm border border-indigo-100 text-center min-w-[200px]">
                  <p className="text-[10px] font-black text-slate-400 uppercase mb-1">میانگین کل اجتناب</p>
                  <span className="text-5xl font-black text-indigo-600">{analysisData.totalAverage}</span>
                  <span className="text-slate-300 font-bold ml-1">/ 6</span>
                </div>
                <div className="flex-1">
                  <h4 className="text-xl font-black text-slate-900 mb-3 flex items-center gap-2">
                    <AlertCircle className="text-indigo-600" size={24} /> تفسیر بالینی نمره اجتناب
                  </h4>
                  <p className={`text-lg font-bold ${analysisData.totalAverage > 3.5 ? 'text-red-600' : analysisData.totalAverage >= 2.5 ? 'text-amber-600' : 'text-emerald-600'}`}>
                    {analysisData.severityLabel}
                  </p>
                  <div className="mt-4 flex gap-4">
                    <div className={`h-2 flex-1 rounded-full ${analysisData.totalAverage < 2.5 ? 'bg-emerald-500' : 'bg-slate-200'}`}></div>
                    <div className={`h-2 flex-1 rounded-full ${analysisData.totalAverage >= 2.5 && analysisData.totalAverage <= 3.5 ? 'bg-amber-500' : 'bg-slate-200'}`}></div>
                    <div className={`h-2 flex-1 rounded-full ${analysisData.totalAverage > 3.5 ? 'bg-red-500' : 'bg-slate-200'}`}></div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTest === TestType.VALUES && (
            <div className="mt-12 space-y-10 animate-in fade-in slide-in-from-top-4 duration-700">
              <div className="bg-white border border-slate-100 p-8 rounded-[2.5rem] shadow-sm">
                <h3 className="text-2xl font-black text-slate-900 mb-8 flex items-center gap-3">
                  <Radar className="text-indigo-600" size={28} /> تحلیل شکاف (ارزش در مقابل عمل)
                </h3>
                <div className="overflow-x-auto">
                  <table className="w-full text-right border-collapse">
                    <thead>
                      <tr className="border-b border-slate-100 italic">
                        <th className="py-4 px-2 text-slate-400 font-bold text-sm">حوزه زندگی</th>
                        <th className="py-4 px-2 text-slate-400 font-bold text-sm">اهمیت</th>
                        <th className="py-4 px-2 text-slate-400 font-bold text-sm">اجرا</th>
                        <th className="py-4 px-2 text-slate-400 font-bold text-sm">شکاف (Gap)</th>
                        <th className="py-4 px-2 text-slate-400 font-bold text-sm">وضعیت</th>
                      </tr>
                    </thead>
                    <tbody>
                      {analysisData.vlqAnalysis.map((item: any, i: number) => (
                        <tr key={i} className="border-b border-slate-50 hover:bg-slate-50/50 transition-colors">
                          <td className="py-5 px-2 font-black text-slate-700">{item.area}</td>
                          <td className="py-5 px-2 font-bold text-indigo-600">{item.importance}</td>
                          <td className="py-5 px-2 font-bold text-indigo-400">{item.consistency}</td>
                          <td className="py-5 px-2">
                            <span className={`px-2 py-1 rounded-lg font-black ${item.gap >= 4 ? 'bg-red-100 text-red-600' : item.gap <= 2 ? 'bg-emerald-100 text-emerald-600' : 'bg-slate-100 text-slate-500'}`}>
                              {item.gap}
                            </span>
                          </td>
                          <td className="py-5 px-2">
                            {item.priority === "اولویت بالا برای تغییر" ? (
                              <span className="text-[10px] font-black text-red-500 flex items-center gap-1">
                                <AlertCircle size={12} /> اولویت بالا
                              </span>
                            ) : (
                              <span className="text-[10px] font-bold text-slate-400">عادی</span>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="bg-emerald-50 border border-emerald-100 p-6 rounded-3xl">
                  <h4 className="text-emerald-900 font-black mb-2 flex items-center gap-2">
                    <ShieldAlert size={18} /> نقاط صلح و تعادل
                  </h4>
                  <p className="text-emerald-700 text-xs leading-relaxed font-bold">
                    حوزه‌هایی با شکاف ۰ تا ۲: شما در این بخش‌ها بر اساس آنچه برایتان مهم است زندگی می‌کنید.
                  </p>
                </div>
                <div className="bg-red-50 border border-red-100 p-6 rounded-3xl">
                  <h4 className="text-red-900 font-black mb-2 flex items-center gap-2">
                    <AlertCircle size={18} /> زنگ خطر (عدم انطباق)
                  </h4>
                  <p className="text-red-700 text-xs leading-relaxed font-bold">
                    حوزه‌هایی با شکاف بیش از ۴: این بخش‌ها منبع اصلی اضطراب هستند؛ چرا که برای شما مهم‌اند اما در عمل نادیده گرفته شده‌اند.
                  </p>
                </div>
              </div>
            </div>
          )}

          <div className="mt-12 flex justify-center no-print">
            <button onClick={() => { setActiveTest(null); generateCaptcha(); }} className="flex items-center gap-2 text-indigo-600 font-bold hover:gap-4 transition-all back-btn">
              بازگشت به مرکز آزمون <ChevronLeft />
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (activeTest) {
    const questions = TEST_QUESTIONS[activeTest];
    const progress = ((currentStep + 1) / questions.length) * 100;

    return (
      <div className="max-w-4xl mx-auto py-10 animate-in slide-in-from-bottom-12 duration-700">
        <div className="bg-white p-10 md:p-16 rounded-[4rem] shadow-2xl border border-slate-50 relative overflow-hidden">
          <div className="absolute top-0 left-0 w-full h-2 bg-slate-100">
            <div className="h-full bg-indigo-600 transition-all duration-500 shadow-[0_0_15px_rgba(99,102,241,0.5)]" style={{ width: `${progress}%` }}></div>
          </div>

          <div className="flex justify-between items-center mb-10">
            <div className="flex items-center gap-4">
              <div className="bg-indigo-600 p-3 rounded-2xl text-white">
                <ClipboardCheck size={24} />
              </div>
              <div>
                <h2 className="text-3xl font-black text-slate-900">آزمون {activeTest}</h2>
                <div className="flex items-center gap-2 mt-1">
                  <p className="text-slate-400 text-sm">آماده برای پاسخ‌دهی</p>
                </div>
              </div>
            </div>
            <div className="text-left">
              <span className="text-4xl font-black text-indigo-600">{currentStep + 1}</span>
              <span className="text-slate-300 font-bold"> / {questions.length}</span>
            </div>
          </div>

          <div className="mb-12 min-h-[120px] flex items-center justify-center">
            <h3 className="text-3xl md:text-4xl font-black text-slate-800 leading-tight text-center max-w-2xl px-4">
              {questions[currentStep].text}
            </h3>
          </div>

          <div className={`grid ${activeTest === TestType.VALUES ? 'grid-cols-5 md:grid-cols-10' : 'grid-cols-3 md:grid-cols-6'} gap-3 md:gap-4`}>
            {(activeTest === TestType.VALUES ? [1, 2, 3, 4, 5, 6, 7, 8, 9, 10] : [1, 2, 3, 4, 5, 6]).map((score) => (
              <button
                key={score}
                onClick={() => handleAnswer(score)}
                className={`group relative ${activeTest === TestType.VALUES ? 'p-4 rounded-xl' : 'p-5 rounded-2xl'} bg-slate-50 border-2 border-transparent hover:bg-white hover:border-indigo-600 hover:shadow-xl hover:shadow-indigo-100 transition-all duration-300 text-center`}
              >
                <span className={`block ${activeTest === TestType.VALUES ? 'text-xl mb-0' : 'text-2xl mb-1'} font-black text-slate-300 group-hover:text-indigo-600 transition-colors`}>{score}</span>
                {activeTest !== TestType.VALUES && (
                  <p className="text-[9px] font-black text-slate-400 group-hover:text-indigo-600 uppercase leading-tight">
                    {answerLabels[score] || score}
                  </p>
                )}
              </button>
            ))}
          </div>

          <div className="mt-12 pt-8 border-t border-slate-50 flex justify-between items-center text-slate-400 font-bold">
            <button onClick={() => { setActiveTest(null); generateCaptcha(); }} className="hover:text-red-500 transition-colors">انصراف و خروج</button>
            <div className="flex items-center gap-3 text-sm">
              پیشرفت ارزیابی: {Math.round(progress)}%
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-12 animate-in fade-in duration-1000">
      <div className="bg-white p-6 md:p-8 lg:p-10 rounded-[2.5rem] border border-slate-100 shadow-sm overflow-hidden">
        <div className="flex flex-col md:flex-row items-center justify-between gap-8 md:gap-12">
          <div className="flex-1 text-center md:text-right w-full">
            <h1 className="text-3xl md:text-4xl lg:text-5xl font-black text-slate-900 mb-4 leading-tight">مرکز ارزیابی <span className="text-indigo-600">تله‌های زندگی</span></h1>
            <p className="text-slate-500 text-base md:text-lg leading-relaxed max-w-xl md:mr-0 md:ml-auto">
              آزمون‌های تخصصی طرحواره درمانی با تحلیل آنی و گزارش‌های گرافیکی پیشرفته برای تراپیست‌ها.
            </p>
          </div>

          <div className="w-full md:w-auto md:min-w-[320px] max-w-sm space-y-4">
            <div className="space-y-1.5">
              <label className="text-[11px] font-black text-slate-700 uppercase tracking-wider block mr-1 flex items-center gap-2">
                نام مراجع <span className="text-red-500 text-sm">*</span>
              </label>
              <input
                type="text"
                value={patientName}
                onChange={(e) => { setPatientName(e.target.value); setShowError(false); }}
                placeholder="نام و نام خانوادگی..."
                className={`w-full bg-slate-50 border-2 rounded-2xl px-5 py-3 focus:ring-4 focus:ring-indigo-50 outline-none transition-all font-bold text-base ${showError ? 'border-red-500 animate-shake' : 'border-slate-100 focus:border-indigo-500'}`}
              />
              {showError && <p className="text-red-500 text-[10px] font-bold mr-1">وارد کردن نام مراجع الزامی است!</p>}
            </div>

            <div className="p-3.5 bg-indigo-50/50 rounded-2xl border border-indigo-100 captcha-box">
              <label className="text-[10px] font-black text-indigo-900 block mb-2 flex items-center gap-2 uppercase tracking-widest">
                <ShieldAlert size={12} /> تایید هویت
              </label>
              <div className="flex items-center gap-2.5">
                <div className="bg-white border-2 border-indigo-200 px-3 py-1.5 rounded-xl font-black text-base text-indigo-900 shadow-sm min-w-[70px] text-center">
                  {captcha.num1} + {captcha.num2} = ?
                </div>
                <input
                  type="number"
                  value={userCaptcha}
                  onChange={(e) => setUserCaptcha(e.target.value)}
                  placeholder="..."
                  className="flex-1 bg-white border-2 border-indigo-200 rounded-xl px-3 py-1.5 outline-none focus:border-indigo-500 font-black text-center text-base min-w-0"
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {tests.map((test) => {
          const isImplemented = TEST_QUESTIONS[test].length > 0;
          const isLocked = !patientName.trim();

          return (
            <div
              key={test}
              className={`group bg-white p-10 rounded-[2.5rem] border border-slate-100 shadow-sm transition-all duration-500 relative overflow-hidden ${isImplemented ? 'hover:shadow-2xl hover:-translate-y-2 cursor-pointer' : 'opacity-60 grayscale'
                } ${isLocked && isImplemented ? 'hover:border-red-100' : ''}`}
              onClick={() => isImplemented && startTest(test)}
            >
              <div className="absolute top-0 left-0 w-full h-2.5 bg-indigo-600 opacity-0 group-hover:opacity-100 transition-all"></div>

              {isLocked && isImplemented && (
                <div className="absolute top-5 left-5 text-slate-300 bg-slate-50 p-1.5 rounded-full">
                  <Lock size={14} />
                </div>
              )}

              <div className={`w-16 h-16 rounded-2xl flex items-center justify-center mb-6 transition-all duration-500 ${isLocked ? 'bg-slate-100 text-slate-400' : 'bg-indigo-50 text-indigo-600 group-hover:scale-110 group-hover:bg-indigo-600 group-hover:text-white'
                }`}>
                <ClipboardCheck size={28} />
              </div>

              <h3 className={`text-xl font-black mb-3 transition-colors ${isLocked ? 'text-slate-400' : 'text-slate-800'}`}>آزمون {test}</h3>
              <p className="text-slate-400 text-sm mb-6 leading-relaxed">
                {isImplemented ? `ارزیابی جامع در حوزه ${test} با ${TEST_QUESTIONS[test].length} سوال استاندارد.` : 'این آزمون به زودی اضافه خواهد شد.'}
              </p>

              {isImplemented && (
                <div className={`flex items-center gap-2 font-black text-base transition-all ${isLocked ? 'text-slate-300' : 'text-indigo-600 group-hover:gap-4'}`}>
                  {isLocked ? 'نام مراجع را وارد کنید' : 'شروع ارزیابی'}
                  <ArrowRight size={20} />
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default TestCenter;
