// Mirrors supabase/migrations. Hand-written to match the first migration;
// once the project is linked, regenerate it instead of editing by hand:
//   npx supabase gen types typescript --linked > src/types/database.ts

export type FrequencyKind = 'daily' | 'weekdays' | 'weekends' | 'flexible';
export type CompletionSource = 'tap' | 'photo' | 'photo_skipped';
export type ScanConfidence = 'low' | 'medium' | 'high';

type Table<Row, Insert, Update = Partial<Insert>> = {
  Row: Row;
  Insert: Insert;
  Update: Update;
  Relationships: [];
};

export type ProfileRow = {
  id: string;
  display_name: string | null;
  timezone: string;
  week_starts_on: number;
  notifications_enabled: boolean;
  onboarded_at: string | null;
  created_at: string;
  updated_at: string;
};

export type HabitRow = {
  id: string;
  user_id: string;
  name: string;
  icon: string;
  color: string;
  category: string | null;
  goal: string | null;
  notes: string | null;
  frequency_kind: FrequencyKind;
  days_of_week: number[] | null;
  reminder_time: string | null;
  photo_check: boolean;
  sort_order: number;
  archived_at: string | null;
  created_at: string;
  updated_at: string;
};

export type HabitCompletionRow = {
  id: string;
  habit_id: string;
  user_id: string;
  local_date: string;
  completed_at: string;
  verified: boolean;
  source: CompletionSource;
};

export type ScanResultRow = {
  id: string;
  user_id: string;
  habit_id: string | null;
  completed: boolean;
  confidence: ScanConfidence;
  reason: string | null;
  created_at: string;
};

export type RestDayRow = {
  user_id: string;
  local_date: string;
  created_at: string;
};

export type Database = {
  public: {
    Tables: {
      profiles: Table<
        ProfileRow,
        Pick<ProfileRow, 'id'> & Partial<Omit<ProfileRow, 'id'>>,
        Partial<Omit<ProfileRow, 'id' | 'created_at'>>
      >;
      habits: Table<
        HabitRow,
        Pick<HabitRow, 'name' | 'icon' | 'color'> &
          Partial<Omit<HabitRow, 'name' | 'icon' | 'color'>>
      >;
      habit_completions: Table<
        HabitCompletionRow,
        Pick<HabitCompletionRow, 'habit_id' | 'local_date'> &
          Partial<Omit<HabitCompletionRow, 'habit_id' | 'local_date'>>
      >;
      scan_results: Table<
        ScanResultRow,
        Pick<ScanResultRow, 'completed' | 'confidence'> &
          Partial<Omit<ScanResultRow, 'completed' | 'confidence'>>
      >;
      rest_days: Table<
        RestDayRow,
        Pick<RestDayRow, 'local_date'> & Partial<Omit<RestDayRow, 'local_date'>>
      >;
    };
    Views: { [_ in never]: never };
    Functions: { [_ in never]: never };
    Enums: { [_ in never]: never };
    CompositeTypes: { [_ in never]: never };
  };
};
