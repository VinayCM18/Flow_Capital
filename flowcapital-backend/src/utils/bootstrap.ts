import bcrypt from 'bcrypt';
import { supabase } from './supabase';

export const bootstrapAdmin = async () => {
  try {
    const email = process.env.INITIAL_ADMIN_EMAIL;
    const password = process.env.INITIAL_ADMIN_PASSWORD;

    if (!email || !password) {
      console.log('No initial admin credentials provided in .env. Skipping bootstrap.');
      return;
    }

    // Check if THIS specific admin exists
    const { data: adminExists, error: countError } = await supabase
      .from('User')
      .select('id')
      .eq('email', email)
      .single();

    if (countError && countError.code !== 'PGRST116') { // PGRST116 is 'not found'
      console.error('Error checking for existing admin:', countError);
      return;
    }

    if (adminExists) {
      console.log(`Admin account ${email} already exists. Skipping bootstrap.`);
      return;
    }

    // Create the root admin
    console.log(`Bootstrapping root admin account for ${email}...`);
    const hashedPassword = await bcrypt.hash(password, 10);
    const newId = crypto.randomUUID();

    const { error: insertError } = await supabase
      .from('User')
      .insert({
        id: newId,
        email,
        password: hashedPassword,
        role: 'ADMIN',
        name: 'Root Admin',
        companyName: 'FlowCapital System',
        kycStatus: true, // Root admin doesn't need KYC
        fraudScore: 0,
        emailNotifications: true,
        riskNotifications: true,
        twoFactorEnabled: false,
      });

    if (insertError) {
      console.error('Failed to bootstrap root admin:', insertError);
      return;
    }

    console.log('Successfully bootstrapped root admin account!');
  } catch (err) {
    console.error('Bootstrap error:', err);
  }
};
