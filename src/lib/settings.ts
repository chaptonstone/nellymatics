import { supabase } from './supabase';

export interface HeroSettings {
  badge: string;
  title: string;
  subtitle: string;
  description: string;
  image_url: string;
  stat_1_val: string;
  stat_1_lbl: string;
  stat_2_val: string;
  stat_2_lbl: string;
  stat_3_val: string;
  stat_3_lbl: string;
}

export interface FooterSettings {
  address: string;
  phone: string;
  email: string;
  hours: string;
  facebook_url: string;
  twitter_url: string;
  instagram_url: string;
}

export const DEFAULT_HERO: HeroSettings = {
  badge: "Nigeria's #1 Premium Gadget Retailer",
  title: "Nelly Gadget Hub - NGH",
  subtitle: "iPhones, MacBooks, Playstation, Airpods & More",
  description: "Discover pristine iPhones, high-powered Android devices, premium MacBooks, PlayStation consoles, wearables, and genuine accessories. Guaranteed 100% genuine quality, instant swaps, and secure nationwide delivery.",
  image_url: "https://images.unsplash.com/photo-1695048133142-1a20484d2569?w=600&auto=format&fit=crop&q=80",
  stat_1_val: "10k+",
  stat_1_lbl: "Happy Customers",
  stat_2_val: "100%",
  stat_2_lbl: "Genuine Devices",
  stat_3_val: "24Hr",
  stat_3_lbl: "Logistics Dispatch"
};

export const DEFAULT_FOOTER: FooterSettings = {
  address: "45 Allen Avenue, Ikeja, Lagos State / 12 Marina Boulevard, Lagos Island",
  phone: "+234 803 123 4567, +234 812 345 6789",
  email: "sales@nellygadget.com",
  hours: "Mon - Sat: 9:00 AM - 6:00 PM",
  facebook_url: "https://facebook.com",
  twitter_url: "https://twitter.com",
  instagram_url: "https://instagram.com/nellygadgethub"
};

export async function fetchHeroSettings(): Promise<HeroSettings> {
  try {
    const { data, error } = await supabase
      .from('site_settings')
      .select('value')
      .eq('key', 'hero')
      .single();
    if (error || !data) {
      const local = localStorage.getItem('ngh_settings_hero');
      return local ? JSON.parse(local) : DEFAULT_HERO;
    }
    return { ...DEFAULT_HERO, ...data.value } as HeroSettings;
  } catch {
    const local = localStorage.getItem('ngh_settings_hero');
    return local ? JSON.parse(local) : DEFAULT_HERO;
  }
}

export async function fetchFooterSettings(): Promise<FooterSettings> {
  try {
    const { data, error } = await supabase
      .from('site_settings')
      .select('value')
      .eq('key', 'footer')
      .single();
    if (error || !data) {
      const local = localStorage.getItem('ngh_settings_footer');
      return local ? JSON.parse(local) : DEFAULT_FOOTER;
    }
    return { ...DEFAULT_FOOTER, ...data.value } as FooterSettings;
  } catch {
    const local = localStorage.getItem('ngh_settings_footer');
    return local ? JSON.parse(local) : DEFAULT_FOOTER;
  }
}

export async function saveSiteSettings(key: 'hero' | 'footer', value: any): Promise<void> {
  // 1. Store locally for absolute real-time reliability and offline/backup access
  localStorage.setItem(`ngh_settings_${key}`, JSON.stringify(value));

  // 2. Persist in Supabase if setup exists
  try {
    const { error } = await supabase
      .from('site_settings')
      .upsert({ key, value }, { onConflict: 'key' });
    if (error) throw error;
  } catch (err) {
    console.warn(`Supabase: site_settings upsert bypassed/saved locally.`, err);
  }

  // 3. Dispatch dynamic page-sync update event
  window.dispatchEvent(new CustomEvent('site_settings_updated', { detail: { key, value } }));
}
