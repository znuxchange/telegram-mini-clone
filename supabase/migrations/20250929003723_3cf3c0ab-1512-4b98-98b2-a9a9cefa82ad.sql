-- Fix all RLS policies to allow public access
DROP POLICY IF EXISTS "Admins can manage admin users" ON public.admin_users;
CREATE POLICY "Allow public access to admin users" ON public.admin_users FOR ALL USING (true);

DROP POLICY IF EXISTS "Allow public access to ads data" ON public.ads_watching;
DROP POLICY IF EXISTS "Allow public access to manage ads data" ON public.ads_watching;
CREATE POLICY "Allow public access to ads data" ON public.ads_watching FOR ALL USING (true);

DROP POLICY IF EXISTS "Admins can manage broadcast messages" ON public.broadcast_messages;
CREATE POLICY "Allow public access to broadcast messages" ON public.broadcast_messages FOR ALL USING (true);

DROP POLICY IF EXISTS "Allow public access to claims" ON public.daily_claims;
DROP POLICY IF EXISTS "Allow public access to manage claims" ON public.daily_claims;
CREATE POLICY "Allow public access to daily claims" ON public.daily_claims FOR ALL USING (true);

DROP POLICY IF EXISTS "Admins can manage earnings" ON public.earnings;
DROP POLICY IF EXISTS "Allow public access to earnings" ON public.earnings;
CREATE POLICY "Allow public access to earnings" ON public.earnings FOR ALL USING (true);

DROP POLICY IF EXISTS "Admins can manage settings" ON public.settings;
CREATE POLICY "Allow public access to settings" ON public.settings FOR ALL USING (true);

DROP POLICY IF EXISTS "Admins can manage swap rates" ON public.swap_rates;
DROP POLICY IF EXISTS "Everyone can view active swap rates" ON public.swap_rates;
CREATE POLICY "Allow public access to swap rates" ON public.swap_rates FOR ALL USING (true);

DROP POLICY IF EXISTS "Admins can manage tasks" ON public.tasks;
DROP POLICY IF EXISTS "Users can view active tasks" ON public.tasks;
CREATE POLICY "Allow public access to tasks" ON public.tasks FOR ALL USING (true);

DROP POLICY IF EXISTS "Admins can manage user bans" ON public.user_bans;
CREATE POLICY "Allow public access to user bans" ON public.user_bans FOR ALL USING (true);

DROP POLICY IF EXISTS "Admins can manage task completions" ON public.user_task_completions;
DROP POLICY IF EXISTS "Allow public access to task completions" ON public.user_task_completions;
DROP POLICY IF EXISTS "Users can view their own completions" ON public.user_task_completions;
CREATE POLICY "Allow public access to task completions" ON public.user_task_completions FOR ALL USING (true);

DROP POLICY IF EXISTS "Admins can manage all data" ON public.users;
DROP POLICY IF EXISTS "Allow public access to user data" ON public.users;
CREATE POLICY "Allow public access to users" ON public.users FOR ALL USING (true);

DROP POLICY IF EXISTS "Admins can manage withdrawal requests" ON public.withdrawal_requests;
DROP POLICY IF EXISTS "Allow public access to create withdrawal requests" ON public.withdrawal_requests;
DROP POLICY IF EXISTS "Allow public access to withdrawal requests" ON public.withdrawal_requests;
CREATE POLICY "Allow public access to withdrawal requests" ON public.withdrawal_requests FOR ALL USING (true);

DROP POLICY IF EXISTS "Admins can manage withdrawals" ON public.withdrawals;
DROP POLICY IF EXISTS "Allow public access to withdrawals" ON public.withdrawals;
CREATE POLICY "Allow public access to withdrawals" ON public.withdrawals FOR ALL USING (true);

-- Create referrals table
CREATE TABLE IF NOT EXISTS public.referrals (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  referrer_id UUID NOT NULL,
  referred_id UUID NOT NULL,
  reward_amount NUMERIC DEFAULT 100,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(referrer_id, referred_id)
);

-- Enable RLS on referrals table
ALTER TABLE public.referrals ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Allow public access to referrals" ON public.referrals FOR ALL USING (true);

-- Add ad reward amount setting
INSERT INTO public.settings (key, value, description) 
VALUES ('ad_reward_amount', '15', 'Points reward amount for watching ads')
ON CONFLICT (key) DO NOTHING;