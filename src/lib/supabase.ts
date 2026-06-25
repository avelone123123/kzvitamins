import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || 'https://bsbhbhjbrbrbalteanwb.supabase.co';
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImJzYmhiaGpicmJyYmFsdGVhbndiIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODIzOTYyODksImV4cCI6MjA5Nzk3MjI4OX0.PDlxA-l7E37Gm7ykEc-3tKYmHc8ZuSrjQNBjbnpv_qU';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);