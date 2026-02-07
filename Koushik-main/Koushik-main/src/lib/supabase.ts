import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export interface Curriculum {
  id: string;
  skill: string;
  education_level: string;
  num_semesters: number;
  weekly_hours: number;
  industry_focus: string;
  generated_curriculum: {
    success: boolean;
    curriculum: string;
    metadata?: {
      model?: string;
      skill: string;
      educationLevel: string;
      numSemesters: number;
      weeklyHours: number;
      industryFocus: string;
    };
  };
  is_saved: boolean;
  is_recent_activity: boolean;
  created_at: string;
  updated_at: string;
  saved_at: string | null;
  user_id?: string | null;
}

