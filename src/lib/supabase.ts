import { createClient } from '@supabase/supabase-js';
export const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL || 'https://ajfdeuqwuwrrtclmkdlj.supabase.co';
export const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImFqZmRldXF3dXdycnRjbG1rZGxqIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTcyNjA1OTIsImV4cCI6MjExMjgzNjU5Mn0.14vvj4blp5Yi7syGZHEl4pV9nIIugRaPrPBF51EES_o';
export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
export const getEdgeFunctionUrl = (name: string) => `${SUPABASE_URL}/functions/v1/${name}`;
