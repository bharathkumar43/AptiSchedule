// Supabase settings that turn on sign-in and cloud-saved progress.
// Find them in Supabase → Project Settings → API Keys (Project URL, and the "anon public" key).
// These two values are public by design: Row Level Security in supabase/schema.sql protects each user's data.
// NEVER put the "service_role" / secret key here.
// Set to null to run without sign-in (progress saved in each browser only).
window.APTI_SUPABASE = {
  url: 'https://ktxbvjhkriwboolpvacs.supabase.co',
  anonKey: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imt0eGJ2amhrcml3Ym9vbHB2YWNzIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTY2NTUwMzUsImV4cCI6MjExMjIzMTAzNX0.ZGCTiqyyoWUat6e6vzApkq99FInZfoUqSeVgJMIQPQc',
  google: false   // set to true after enabling the Google provider in Supabase → Authentication → Providers
};
