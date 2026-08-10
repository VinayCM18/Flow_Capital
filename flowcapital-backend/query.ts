import dotenv from 'dotenv';
import path from 'path';
dotenv.config({ path: path.resolve(__dirname, '.env') });
import { supabase } from './src/utils/supabase';

async function run() {
  const { data, error } = await supabase.from('User').select('*').eq('email', 'vvce23cseaiml0021@vvce.ac.in');
  if (error) console.error(error);
  console.log(JSON.stringify(data, null, 2));
}

run();
