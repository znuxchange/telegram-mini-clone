-- Insert a mock user for testing
INSERT INTO public.users (
  id, 
  telegram_id, 
  username, 
  first_name, 
  available_balance, 
  total_earnings, 
  referral_code
) VALUES (
  '00000000-0000-0000-0000-000000000000',
  1,
  'devwatkin',
  'Dev Watkins',
  20000,
  0,
  generate_referral_code()
) ON CONFLICT (id) DO UPDATE SET
  available_balance = 20000;