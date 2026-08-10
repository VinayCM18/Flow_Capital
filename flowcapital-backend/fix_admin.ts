import dotenv from 'dotenv';
import path from 'path';
dotenv.config({ path: path.resolve(__dirname, '.env') });

import { supabase } from './src/utils/supabase';
import bcrypt from 'bcrypt';

async function fix() {
  const email = 'Vinay18744@gmail.com';
  const password = 'Vinay866033';
  const hashedPassword = await bcrypt.hash(password, 10);

  console.log('Searching for user...');
  const { data: users, error: searchError } = await supabase
    .from('User')
    .select('*')
    .ilike('email', email);

  if (searchError) {
    console.error('Search error:', searchError);
    return;
  }

  if (users && users.length > 0) {
    const user = users[0];
    console.log(`Found user: ${user.email} (Current Role: ${user.role})`);
    
    // Update to admin and update password
    const { error: updateError } = await supabase
      .from('User')
      .update({
        role: 'ADMIN',
        password: hashedPassword
      })
      .eq('id', user.id);

    if (updateError) {
      console.error('Update error:', updateError);
    } else {
      console.log('Successfully updated user to ADMIN with new password.');
    }
  } else {
    console.log('User not found via ilike. Creating...');
    const { error: insertError } = await supabase
      .from('User')
      .insert({
        email: email.toLowerCase(),
        password: hashedPassword,
        role: 'ADMIN',
        name: 'Root Admin'
      });
    if (insertError) {
       console.error('Insert error:', insertError);
    } else {
       console.log('Created new admin user.');
    }
  }
}

fix();
