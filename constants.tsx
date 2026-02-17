import { SchemaInfo, TestQuestion, TestType, SiteContent } from './types';
import { YSQ_QUESTIONS } from './questions/ysq';
import { SMI_QUESTIONS } from './questions/smi';
import { YRAI_QUESTIONS } from './questions/yrai';
import { YCI_QUESTIONS } from './questions/yci';
import { YPI_QUESTIONS } from './questions/ypi';
import { FFMQ_QUESTIONS } from './questions/ffmq';
import { VLQ_QUESTIONS } from './questions/vlq';

export const SCHEMAS: SchemaInfo[] = [
  { id: 'ED', title: 'محرومیت عاطفی', shortDesc: 'احساس عدم دریافت محبت کافی.', fullDesc: 'اعتقاد به اینکه تمایلات فرد برای حمایت عاطفی توسط دیگران پاسخ داده نمی‌شود. شامل محرومیت از محبت، همدلی و حمایت.', domain: 'بریدگی و طرد', color: 'bg-blue-100 text-blue-700 border-blue-200' },
  { id: 'AB', title: 'رهاشدگی/بی‌ثباتی', shortDesc: 'ترس از دست دادن نزدیکان.', fullDesc: 'اعتقاد به اینکه دیگران نمی‌توانند حمایت عاطفی یا راهنمایی مداوم ارائه دهند زیرا از نظر عاطفی بی‌ثبات هستند یا زود می‌میرند.', domain: 'بریدگی و طرد', color: 'bg-red-100 text-red-700 border-red-200' },
  { id: 'MA', title: 'بی‌اعتمادی/بدرفتاری', shortDesc: 'انتظار آسیب از سوی دیگران.', fullDesc: 'انتظار اینکه دیگران به فرد ضربه می‌زنند، از او سوءاستفاده می‌کنند یا او را تحقیر می‌کنند.', domain: 'بریدگی و طرد', color: 'bg-orange-100 text-orange-700 border-orange-200' },
  { id: 'SI', title: 'انزوای اجتماعی', shortDesc: 'احساس تعلق نداشتن به گروه.', fullDesc: 'احساس اینکه فرد با بقیه دنیا متفاوت است، زشت است یا به هیچ جامعه‌ای تعلق ندارد.', domain: 'بریدگی و طرد', color: 'bg-gray-100 text-gray-700 border-gray-200' },
  { id: 'DS', title: 'نقص/شرم', shortDesc: 'احساس بی‌ارزشی درونی.', fullDesc: 'احساس اینکه فرد در مهم‌ترین جنبه‌های شخصیتش ناقص، بد، منفور یا بی‌ارزش است.', domain: 'بریدگی و طرد', color: 'bg-purple-100 text-purple-700 border-purple-200' },
  { id: 'FA', title: 'شکست', shortDesc: 'اعتقاد به بی‌کفایتی در پیشرفت.', fullDesc: 'باور به اینکه فرد در زمینه‌های پیشرفت (تحصیل، شغل) نسبت به همسالان خود شکست‌خورده است.', domain: 'خودگردانی مختل', color: 'bg-yellow-100 text-yellow-700 border-yellow-200' },
  { id: 'DI', title: 'وابستگی/بی‌کفایتی', shortDesc: 'ناتوانی در انجام کارهای روزمره.', fullDesc: 'اعتقاد به اینکه فرد نمی‌تواند مسئولیت‌های روزمره خود را بدون کمک دیگران به دوش بکشد.', domain: 'خودگردانی مختل', color: 'bg-emerald-100 text-emerald-700 border-emerald-200' },
  { id: 'VH', title: 'آسیب‌پذیری نسبت به ضرر', shortDesc: 'ترس مفرط از وقوع فاجعه.', fullDesc: 'ترس مفرط از اینکه فاجعه‌ای (پزشکی، مالی یا طبیعی) به زودی رخ می‌دهد و فرد نمی‌تواند آن را مهار کند.', domain: 'خودگردانی مختل', color: 'bg-rose-100 text-rose-700 border-rose-200' },
  { id: 'EM', title: 'خویشتن تحول‌نیافته', shortDesc: 'درگیری عاطفی شدید با والدین.', fullDesc: 'نزدیکی عاطفی بیش از حد با یکی از چهره‌های مهم قدرت که مانع از فردیت‌یافتگی می‌شود.', domain: 'خودگردانی مختل', color: 'bg-cyan-100 text-cyan-700 border-cyan-200' },
  { id: 'SB', title: 'اطاعت', shortDesc: 'واگذاری کنترل به دیگران.', fullDesc: 'واگذاری اجباری کنترل به دیگران برای پرهیز از خشم، تلافی یا رها شدن.', domain: 'دیگرجهت‌مندی', color: 'bg-teal-100 text-teal-700 border-teal-200' },
  { id: 'SS', title: 'ایثارگری', shortDesc: 'فداکاری افراطی برای دیگران.', fullDesc: 'تمرکز افراطی بر برآوردن نیازهای دیگران به قیمت نادیده گرفتن نیازهای خود.', domain: 'دیگرجهت‌مندی', color: 'bg-lime-100 text-lime-700 border-lime-200' },
  { id: 'AS', title: 'پذیرش‌جویی/جلب‌توجه', shortDesc: 'نیاز مفرط به تایید دیگران.', fullDesc: 'تاکید مفرط بر کسب تایید، توجه و پذیرش از سوی دیگران به جای شکل‌دادن به یک خودِ واقعی.', domain: 'دیگرجهت‌مندی', color: 'bg-fuchsia-100 text-fuchsia-700 border-fuchsia-200' },
  { id: 'NP', title: 'منفی‌گرایی/بدبینی', shortDesc: 'تمرکز بر جنبه‌های منفی زندگی.', fullDesc: 'تمرکز مداوم بر جنبه‌های منفی زندگی و بی‌توجهی به جنبه‌های مثبت همراه با ترس از اشتباه.', domain: 'گوش‌بزنگی و بازداری', color: 'bg-slate-200 text-slate-700 border-slate-300' },
  { id: 'EI', title: 'بازداری هیجانی', shortDesc: 'کنترل افراطی روی احساسات.', fullDesc: 'محدود کردن افراطی اعمال، احساسات و ارتباطات برای جلوگیری از انتقاد یا از دست دادن کنترل.', domain: 'گوش‌بزنگی و بازداری', color: 'bg-indigo-100 text-indigo-700 border-indigo-200' },
  { id: 'US', title: 'معیارهای سرسختانه', shortDesc: 'کمال‌گرایی افراطی.', fullDesc: 'تلاش مفرط برای رسیدن به استانداردهای بسیار بالا برای جلوگیری از انتقاد.', domain: 'گوش‌بزنگی و بازداری', color: 'bg-amber-100 text-amber-700 border-amber-200' },
  { id: 'PU', title: 'تنبیه', shortDesc: 'باور به تنبیه سخت اشتباهات.', fullDesc: 'اعتقاد به اینکه افراد باید به خاطر اشتباهاتشان به شدت تنبیه شوند و جایی برای بخشش نیست.', domain: 'گوش‌بزنگی و بازداری', color: 'bg-stone-200 text-stone-700 border-stone-300' },
  { id: 'ET', title: 'استحقاق/بزرگ‌منشی', shortDesc: 'احساس برتری نسبت به دیگران.', fullDesc: 'اعتقاد به اینکه فرد برتر از دیگران است و حقوق ویژه‌ای دارد و نباید به محدودیت‌ها تن دهد.', domain: 'محدودیت‌های مختل', color: 'bg-violet-100 text-violet-700 border-violet-200' },
  { id: 'IC', title: 'خویشتن‌داری ناکافی', shortDesc: 'دشواری در تحمل ناکامی.', fullDesc: 'دشواری مداوم در خویشتن‌داری و تحمل ناکامی برای رسیدن به اهداف شخصی.', domain: 'محدودیت‌های مختل', color: 'bg-pink-100 text-pink-700 border-pink-200' },
];

export const YSQ_CATEGORIES = [
  "محرومیت عاطفی", "رهاشدگی", "بی‌اعتمادی", "انزوای اجتماعی", "نقص/شرم",
  "شکست", "وابستگی/بی‌کفایتی", "آسیب‌پذیری", "خویشتن تحول‌نیافته", "اطاعت",
  "ایثارگری", "پذیرش‌جویی", "منفی‌گرایی", "بازداری هیجانی", "معیارهای سرسختانه",
  "استحقاق", "خویشتن‌داری ناکافی", "تنبیه"
];

export const TEST_QUESTIONS: Record<TestType, TestQuestion[]> = {
  [TestType.SCHEMA]: YSQ_QUESTIONS,
  [TestType.MODE]: SMI_QUESTIONS,
  [TestType.AVOIDANCE]: YRAI_QUESTIONS,
  [TestType.OVERCOMPENSATION]: YCI_QUESTIONS,
  [TestType.PARENTING]: YPI_QUESTIONS,
  [TestType.MINDFULNESS]: FFMQ_QUESTIONS,
  [TestType.VALUES]: VLQ_QUESTIONS
};

export const DEFAULT_CONTENT: SiteContent = {
  clinicName: 'SchemaPro',
  logo: undefined,
  phone: '۰۲۱-۱۲۳۴۵۶۷۸',
  address: 'تهران، خیابان ولیعصر، پلاک ۱۲۳',
  workingHours: 'شنبه تا چهارشنبه ۱۰ الی ۲۰',
  heroTitle: 'درمان ریشه‌ای الگوهای تکراری زندگی',
  heroSubtitle: 'طرحواره درمانی راهکاری مدرن برای شناسایی تله‌های زندگی و رهایی از بند الگوهای تکراری گذشته است.',
  heroCta: 'شروع تست تله‌ها',
  heroImage: '/assets/hero-psychology.jpg',
  seoTitle: 'طرحواره درمانی چیست و چرا تغییر ایجاد می‌کند؟',
  seoDescription: 'طرحواره‌ها الگوهایی هستند که در کودکی بر اساس نیازهای عاطفی بی‌پاسخ شکل می‌گیرند. طرحواره درمانی با نفوذ به کودک درون، ریشه‌های هیجانی دردها را ترمیم می‌کند.',
  aboutTitle: 'داستان ما و شما',
  aboutText: 'ما در این کلینیک با تیمی از متخصصان طرحواره درمانی، متعهد به ارتقای سلامت روان جامعه هستیم. رسالت ما کمک به شما برای رهایی از تله‌هایی است که سال‌ها مانع رشدتان بوده‌اند.',
  aboutImage: '/assets/about-clinic.jpg',
  footerText: 'تمامی حقوق برای SchemaPro محفوظ است. طراحی و توسعه توسط تیم آی‌تی کلینیک.',
  services: [
    { title: 'طرحواره درمانی فردی', description: 'درمان ریشه‌ای اختلالات شخصیت و الگوهای تکراری زندگی.', icon: 'Brain', image: '/assets/service-1.jpg' },
    { title: 'مشاوره پیش از ازدواج', description: 'تحلیل طرحواره‌های مکمل در روابط زوجین.', icon: 'Heart', image: '/assets/service-2.jpg' },
    { title: 'گروه درمانی', description: 'توانمندسازی جمعی و بازوالدینی طرحواره‌ای در گروه.', icon: 'Users', image: '/assets/service-3.jpg' }
  ],
  instagram: 'https://instagram.com/schemapro',
  telegram: 'https://t.me/schemapro',
  whatsapp: 'https://wa.me/989123456789',
  twitter: 'https://twitter.com/schemapro',
  trustStats: [
    { label: 'مراجع موفق', value: '+۱,۲۰۰', icon: 'Users' },
    { label: 'متخصص فعال', value: '۱۵', icon: 'ShieldCheck' },
    { label: 'تست انجام شده', value: '+۵,۰۰۰', icon: 'ClipboardList' }
  ],
  healingSteps: [
    { title: 'ارزیابی هوشمند', description: 'انجام تست‌های تخصصی طرحواره برای شناسایی تله‌های زندگی.', icon: 'Brain' },
    { title: 'تحلیل عمیق', description: 'دریافت گزارش تفصیلی و تحلیل ریشه‌های تحولی الگوها.', icon: 'Target' },
    { title: 'مشاوره فردی', description: 'برنامه‌ریزی درمانی با کمک متخصصین مجرب کلینیک.', icon: 'Heart' },
    { title: 'رهایی و رشد', description: 'تغییر الگوهای مخرب و تجربه یک زندگی آگاهانه و آزاد.', icon: 'Zap' }
  ],
  faq: [
    { question: 'طرحواره درمانی چقدر زمان می‌برد؟', answer: 'بسته به عمق طرحواره‌ها، معمولاً بین ۶ ماه تا ۲ سال زمان نیاز است.' },
    { question: 'آیا نتایج تست‌ها محرمانه است؟', answer: 'بله، تمامی نتایج فقط توسط شما و درمانگر مربوطه قابل مشاهده است.' },
    { question: 'آیا برای انجام تست نیاز به پیش‌زمینه خاصی هست؟', answer: 'خیر، سوالات بر اساس تجربیات زیسته شماست و نیاز به دانش تخصصی ندارد.' }
  ]
};
