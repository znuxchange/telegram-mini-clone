-- Update RLS policies to allow bot users to access their data
-- Create a function to set telegram user context
CREATE OR REPLACE FUNCTION public.set_telegram_user_context(telegram_id_param bigint)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  PERFORM set_config('app.current_user_telegram_id', telegram_id_param::text, true);
END;
$$;

-- Update users table policy to allow public access for bot users
DROP POLICY IF EXISTS "Users can view their own data" ON public.users;
CREATE POLICY "Allow public access to user data" 
ON public.users 
FOR SELECT 
USING (true);

-- Update other tables to allow public read access for bot functionality
DROP POLICY IF EXISTS "Users can view their own earnings" ON public.earnings;
CREATE POLICY "Allow public access to earnings" 
ON public.earnings 
FOR SELECT 
USING (true);

DROP POLICY IF EXISTS "Users can view their own claims" ON public.daily_claims;
CREATE POLICY "Allow public access to claims" 
ON public.daily_claims 
FOR SELECT 
USING (true);

DROP POLICY IF EXISTS "Users can view their own ads data" ON public.ads_watching;
CREATE POLICY "Allow public access to ads data" 
ON public.ads_watching 
FOR SELECT 
USING (true);

DROP POLICY IF EXISTS "Users can view their own withdrawals" ON public.withdrawals;
CREATE POLICY "Allow public access to withdrawals" 
ON public.withdrawals 
FOR SELECT 
USING (true);

DROP POLICY IF EXISTS "Users can view their own withdrawal requests" ON public.withdrawal_requests;
CREATE POLICY "Allow public access to withdrawal requests" 
ON public.withdrawal_requests 
FOR SELECT 
USING (true);

-- Allow public insert/update for bot functionality
DROP POLICY IF EXISTS "Users can manage their own claims" ON public.daily_claims;
CREATE POLICY "Allow public access to manage claims" 
ON public.daily_claims 
FOR ALL 
USING (true);

DROP POLICY IF EXISTS "Users can manage their own ads data" ON public.ads_watching;
CREATE POLICY "Allow public access to manage ads data" 
ON public.ads_watching 
FOR ALL 
USING (true);

DROP POLICY IF EXISTS "Users can create withdrawal requests" ON public.withdrawal_requests;
CREATE POLICY "Allow public access to create withdrawal requests" 
ON public.withdrawal_requests 
FOR INSERT 
WITH CHECK (true);

DROP POLICY IF EXISTS "Users can insert their own completions" ON public.user_task_completions;
CREATE POLICY "Allow public access to task completions" 
ON public.user_task_completions 
FOR ALL 
USING (true);