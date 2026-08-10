import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.SUPABASE_URL || 'https://pcdpplubblvtlnnmpqeb.supabase.co';
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || process.env.SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InBjZHBwbHViYmx2dGxubm1wcWViIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzYyNTAxMzQsImV4cCI6MjA5MTgyNjEzNH0.vL0fcR-4nwvuy67e55MopgGq5ZHbgRafcadSVZnEMwU';

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    persistSession: false
  }
});
