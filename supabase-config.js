// Supabase Configuration
// Replace these with your actual Supabase project credentials
  const SUPABASE_URL = "https://ezajsiqjctxrojguqtne.supabase.co";
  const SUPABASE_ANON_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImV6YWpzaXFqY3R4cm9qZ3VxdG5lIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjExNDg3OTAsImV4cCI6MjA3NjcyNDc5MH0.AN_o1lbhdIEy6L4vvhlS3ww2PadOmwUZNZDV3sG97wA";

// Initialize Supabase client
const supabase = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

// Export for use in other scripts
window.supabaseClient = supabase;


