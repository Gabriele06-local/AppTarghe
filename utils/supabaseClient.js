import { createClient } from '@supabase/supabase-js';
import { SUPABASE_URL, SUPABASE_KEY } from '@env';

// Crea un client Supabase con le credenziali
const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);

export { supabase }; 