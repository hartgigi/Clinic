// Initialize Firebase and seed data
// Run this once to set up the database

import { seedData } from './seedData';

export const initFirebase = async () => {
  try {
    console.log('🚀 Initializing Firebase...');
    await seedData();
    console.log('✅ Firebase initialization complete!');
  } catch (error) {
    console.error('❌ Firebase initialization failed:', error);
    throw error;
  }
};

// For development: you can call this from browser console
// Or create a page to run it
if (import.meta.env.DEV) {
  (window as any).initFirebase = initFirebase;
  console.log('💡 Run initFirebase() in browser console to seed data');
}


