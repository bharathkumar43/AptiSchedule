// Supabase settings that turn on sign-in and cloud-saved progress.
// Find them in Supabase → Project Settings → API (Project URL, and the "anon public" key).
// These two values are public by design: Row Level Security in supabase/schema.sql protects each user's data.
// NEVER put the "service_role" key here.
// Leave it as null to run without sign-in (progress saved in each browser only).
window.APTI_SUPABASE = null;
/* Example:
window.APTI_SUPABASE = {
  url: 'https://abcdefghijklmnop.supabase.co',
  anonKey: 'eyJhbGciOi...',
  google: false   // set to true after enabling the Google provider in Supabase → Authentication → Providers
};
*/
