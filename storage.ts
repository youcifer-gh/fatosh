import { supabase } from './supabase';
import { Patient, Appointment, TestResult, SiteContent } from './types';
import { DEFAULT_CONTENT } from './constants';

export const StorageService = {
  // Stats
  getStats: async () => {
    try {
      const { data: appointments } = await supabase.from('appointments').select('*');
      const { data: results } = await supabase.from('test_results').select('*');

      return {
        totalAppointments: appointments?.length || 0,
        confirmedAppointments: appointments?.filter(a => a.status === 'confirmed').length || 0,
        totalTests: results?.length || 0
      };
    } catch (error) {
      console.error('Error fetching stats:', error);
      return { totalAppointments: 0, confirmedAppointments: 0, totalTests: 0 };
    }
  },

  // Appointments
  getAppointments: async () => {
    const { data, error } = await supabase
      .from('appointments')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) console.error('Error fetching appointments:', error);
    return data || [];
  },

  saveAppointment: async (appointment: Appointment) => {
    const { error } = await supabase
      .from('appointments')
      .insert([appointment]);

    if (error) console.error('Error saving appointment:', error);
    window.dispatchEvent(new Event('storage_updated'));
  },

  updateAppointmentStatus: async (id: string, status: 'confirmed' | 'cancelled') => {
    const { error } = await supabase
      .from('appointments')
      .update({ status })
      .eq('id', id);

    if (error) console.error('Error updating appointment:', error);
    window.dispatchEvent(new Event('storage_updated'));
  },

  deleteAppointment: async (id: string) => {
    const { error } = await supabase
      .from('appointments')
      .delete()
      .eq('id', id);

    if (error) console.error('Error deleting appointment:', error);
    window.dispatchEvent(new Event('storage_updated'));
  },

  // Results
  getResults: async () => {
    const { data, error } = await supabase
      .from('test_results')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) console.error('Error fetching results:', error);
    return data || [];
  },

  saveResult: async (result: TestResult) => {
    const { error } = await supabase
      .from('test_results')
      .insert([result]);

    if (error) console.error('Error saving result:', error);
    window.dispatchEvent(new Event('storage_updated'));
  },

  deleteResult: async (id: string) => {
    const { error } = await supabase
      .from('test_results')
      .delete()
      .eq('id', id);

    if (error) console.error('Error deleting result:', error);
    window.dispatchEvent(new Event('storage_updated'));
  },

  // Site Content (Singleton Pattern)
  getSiteContent: async (): Promise<SiteContent> => {
    try {
      const { data, error } = await supabase
        .from('site_content')
        .select('content')
        .eq('id', 'main')
        .maybeSingle(); // Use maybeSingle to avoid error if not found

      if (error || !data) {
        console.log('Using default content (Supabase record not found)');
        return DEFAULT_CONTENT;
      }
      // Ensure we merge with defaults in case schema changed
      return { ...DEFAULT_CONTENT, ...data.content };
    } catch (e) {
      console.error('getSiteContent error:', e);
      return DEFAULT_CONTENT;
    }
  },

  updateSiteContent: async (content: SiteContent) => {
    const { error } = await supabase
      .from('site_content')
      .upsert({ id: 'main', content, updated_at: new Date().toISOString() });

    if (error) {
      console.error('Error updating site content:', error);
      throw error;
    }
    window.dispatchEvent(new Event('cms_content_updated'));
    window.dispatchEvent(new Event('storage_updated'));
  },

  initialize: async () => {
    console.log("Supabase storage service ready.");
  }
};
