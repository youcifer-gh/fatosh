
export enum TestType {
  SCHEMA = 'طرحواره',
  MODE = 'ذهنیت',
  AVOIDANCE = 'اجتناب',
  OVERCOMPENSATION = 'جبران افراطی',
  PARENTING = 'فرزند پروری',
  MINDFULNESS = 'توجه آگاهی',
  VALUES = 'ارزش ها'
}

export type UserRole = 'admin' | 'guest';

export interface AuthUser {
  id: string;
  name: string;
  role: UserRole;
}

export interface SiteService {
  title: string;
  description: string;
  icon: string;
  image?: string;
}

export interface TrustStat {
  label: string;
  value: string;
  icon: string;
}

export interface HealingStep {
  title: string;
  description: string;
  icon: string;
}

export interface FaqItem {
  question: string;
  answer: string;
}

export interface SiteContent {
  clinicName: string;
  logo?: string;
  phone: string;
  address: string;
  workingHours: string;
  heroTitle: string;
  heroSubtitle: string;
  heroCta: string;
  heroImage?: string;
  seoTitle: string;
  seoDescription: string;
  aboutTitle: string;
  aboutText: string;
  aboutImage?: string;
  services: SiteService[];
  trustStats: TrustStat[];
  healingSteps: HealingStep[];
  faq: FaqItem[];
  footerText: string;
  instagram: string;
  telegram: string;
  whatsapp: string;
  twitter: string;
  googleAnalyticsId?: string;
}

export interface SchemaInfo {
  id: string;
  title: string;
  shortDesc: string;
  fullDesc: string;
  domain: string;
  color: string;
}

export interface TestQuestion {
  id: number;
  text: string;
  category: string;
  mode?: string;
  isReverse?: boolean;
}

export interface TestResult {
  id: string;
  patientId: string;
  type: TestType;
  date: string;
  scores: Record<string, number>;
  answers?: Record<number, number>;
  categoryScores?: Record<string, number>;
  interpretation: string;
  ownerId?: string;
}

export interface Appointment {
  id: string;
  patientName: string;
  phoneNumber: string;
  date: string;
  time: string;
  status: 'pending' | 'confirmed' | 'cancelled';
  ownerId?: string;
}

export interface Patient {
  id: string;
  name: string;
  phone: string;
  lastVisit: string;
  notes: string;
}
