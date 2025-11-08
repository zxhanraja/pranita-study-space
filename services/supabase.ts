import { createClient } from '@supabase/supabase-js';

// IMPORTANT: Replace these with your actual Supabase project URL and Anon Key.
// You can find these in your Supabase project's API settings.
// Storing keys directly in the code is not recommended for production apps,
// but is done here for simplicity in this environment.
const SUPABASE_URL = "https://dbnybvphklnyjaavurzb.supabase.co"; // <--- REPLACE THIS
const SUPABASE_ANON_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImRibnlidnBoa2xueWphYXZ1cnpiIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjAxMTA1OTQsImV4cCI6MjA3NTY4NjU5NH0.LVoQ95-WfpJLS-28xYE43_o4i2sBV6xjS7G09D-_Kzk"; // <--- REPLACE THIS

if (SUPABASE_URL === "YOUR_SUPABASE_URL" || SUPABASE_ANON_KEY === "YOUR_SUPABASE_ANON_KEY") {
  // We throw an error here to remind the developer to replace the placeholder keys.
  // The new error handler in index.html will display this message on the screen.
  throw new Error("Supabase URL and Anon Key are placeholders. Please replace them in 'services/supabase.ts'.");
}

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);