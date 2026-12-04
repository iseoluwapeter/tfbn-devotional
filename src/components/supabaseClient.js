import { createClient } from "@supabase/supabase-js";

const supabaseUrl = "https://uqobtounuwbydvowvtbw.supabase.co";
const supabaseAnonKey = "sb_publishable_orce8bwhsz3aaxaDgAxO5w_rufBWLKP";

export const supabase = createClient(supabaseUrl, supabaseAnonKey);
