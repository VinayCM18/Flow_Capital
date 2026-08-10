const { createClient } = require('@supabase/supabase-js');
require('dotenv').config();

const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_ANON_KEY);

async function main() {
  console.log("Attempting to connect to Supabase REST API...");
  console.log("Supabase URL:", process.env.SUPABASE_URL);
  
  try {
    // Attempting a simple query using the JS client
    // Since we're using the anon key, let's see if we can fetch from any public table, or just check the server.
    const { data, error } = await supabase.auth.getSession();
    
    if (error) {
      throw error;
    }
    
    console.log("✅ Successfully connected to Supabase API!");
    console.log("Session Data:", data);
  } catch (error) {
    console.error("❌ Failed to connect to Supabase API:");
    console.error(error);
  }
}

main();
