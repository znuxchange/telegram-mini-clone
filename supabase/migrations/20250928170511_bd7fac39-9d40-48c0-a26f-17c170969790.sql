-- Create tasks table for admin-created tasks
CREATE TABLE public.tasks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  description TEXT,
  task_type TEXT NOT NULL CHECK (task_type IN ('TG', 'FB', 'WEB', 'TT')),
  channel_link TEXT,
  channel_username TEXT,
  channel_id TEXT,
  facebook_link TEXT,
  website_link TEXT,
  other_link TEXT,
  reward_amount NUMERIC NOT NULL DEFAULT 0,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Create user_task_completions table
CREATE TABLE public.user_task_completions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES public.users(id) ON DELETE CASCADE,
  task_id UUID REFERENCES public.tasks(id) ON DELETE CASCADE,
  completed_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  verified BOOLEAN DEFAULT false,
  UNIQUE(user_id, task_id)
);

-- Create daily_claims table for tracking daily claim limits
CREATE TABLE public.daily_claims (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES public.users(id) ON DELETE CASCADE,
  claim_date DATE DEFAULT CURRENT_DATE,
  claims_count INTEGER DEFAULT 0,
  last_claim_at TIMESTAMP WITH TIME ZONE,
  UNIQUE(user_id, claim_date)
);

-- Create ads_watching table for tracking ad views
CREATE TABLE public.ads_watching (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES public.users(id) ON DELETE CASCADE,
  watch_date DATE DEFAULT CURRENT_DATE,
  hourly_count INTEGER DEFAULT 0,
  daily_count INTEGER DEFAULT 0,
  total_earnings NUMERIC DEFAULT 0,
  last_watch_at TIMESTAMP WITH TIME ZONE,
  UNIQUE(user_id, watch_date)
);

-- Create withdrawal_requests table
CREATE TABLE public.withdrawal_requests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES public.users(id) ON DELETE CASCADE,
  amount NUMERIC NOT NULL,
  wallet_address TEXT NOT NULL,
  payment_method TEXT NOT NULL,
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
  admin_notes TEXT,
  processed_by UUID REFERENCES public.admin_users(id),
  processed_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Create swap_rates table for conversion rates
CREATE TABLE public.swap_rates (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  from_currency TEXT NOT NULL,
  to_currency TEXT NOT NULL,
  rate NUMERIC NOT NULL,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Create user_bans table
CREATE TABLE public.user_bans (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES public.users(id) ON DELETE CASCADE,
  banned_by UUID REFERENCES public.admin_users(id),
  reason TEXT,
  is_banned BOOLEAN DEFAULT true,
  banned_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  unbanned_at TIMESTAMP WITH TIME ZONE
);

-- Create broadcast_messages table
CREATE TABLE public.broadcast_messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  message TEXT NOT NULL,
  sent_by UUID REFERENCES public.admin_users(id),
  sent_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  total_sent INTEGER DEFAULT 0
);

-- Enable RLS on all new tables
ALTER TABLE public.tasks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_task_completions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.daily_claims ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ads_watching ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.withdrawal_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.swap_rates ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_bans ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.broadcast_messages ENABLE ROW LEVEL SECURITY;

-- RLS Policies for tasks (users can view active tasks)
CREATE POLICY "Users can view active tasks" ON public.tasks
FOR SELECT USING (is_active = true);

CREATE POLICY "Admins can manage tasks" ON public.tasks
FOR ALL USING (true);

-- RLS Policies for user_task_completions
CREATE POLICY "Users can view their own completions" ON public.user_task_completions
FOR SELECT USING (user_id IN (
  SELECT id FROM public.users WHERE telegram_id = (current_setting('app.current_user_telegram_id', true))::bigint
));

CREATE POLICY "Users can insert their own completions" ON public.user_task_completions
FOR INSERT WITH CHECK (user_id IN (
  SELECT id FROM public.users WHERE telegram_id = (current_setting('app.current_user_telegram_id', true))::bigint
));

CREATE POLICY "Admins can manage task completions" ON public.user_task_completions
FOR ALL USING (true);

-- RLS Policies for daily_claims
CREATE POLICY "Users can view their own claims" ON public.daily_claims
FOR SELECT USING (user_id IN (
  SELECT id FROM public.users WHERE telegram_id = (current_setting('app.current_user_telegram_id', true))::bigint
));

CREATE POLICY "Users can manage their own claims" ON public.daily_claims
FOR ALL USING (user_id IN (
  SELECT id FROM public.users WHERE telegram_id = (current_setting('app.current_user_telegram_id', true))::bigint
));

-- RLS Policies for ads_watching
CREATE POLICY "Users can view their own ads data" ON public.ads_watching
FOR SELECT USING (user_id IN (
  SELECT id FROM public.users WHERE telegram_id = (current_setting('app.current_user_telegram_id', true))::bigint
));

CREATE POLICY "Users can manage their own ads data" ON public.ads_watching
FOR ALL USING (user_id IN (
  SELECT id FROM public.users WHERE telegram_id = (current_setting('app.current_user_telegram_id', true))::bigint
));

-- RLS Policies for withdrawal_requests
CREATE POLICY "Users can view their own withdrawal requests" ON public.withdrawal_requests
FOR SELECT USING (user_id IN (
  SELECT id FROM public.users WHERE telegram_id = (current_setting('app.current_user_telegram_id', true))::bigint
));

CREATE POLICY "Users can create withdrawal requests" ON public.withdrawal_requests
FOR INSERT WITH CHECK (user_id IN (
  SELECT id FROM public.users WHERE telegram_id = (current_setting('app.current_user_telegram_id', true))::bigint
));

CREATE POLICY "Admins can manage withdrawal requests" ON public.withdrawal_requests
FOR ALL USING (true);

-- RLS Policies for swap_rates (public read, admin write)
CREATE POLICY "Everyone can view active swap rates" ON public.swap_rates
FOR SELECT USING (is_active = true);

CREATE POLICY "Admins can manage swap rates" ON public.swap_rates
FOR ALL USING (true);

-- RLS Policies for user_bans
CREATE POLICY "Admins can manage user bans" ON public.user_bans
FOR ALL USING (true);

-- RLS Policies for broadcast_messages
CREATE POLICY "Admins can manage broadcast messages" ON public.broadcast_messages
FOR ALL USING (true);

-- Create triggers for updated_at columns
CREATE TRIGGER update_tasks_updated_at
  BEFORE UPDATE ON public.tasks
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_swap_rates_updated_at
  BEFORE UPDATE ON public.swap_rates
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- Insert default swap rate
INSERT INTO public.swap_rates (from_currency, to_currency, rate) 
VALUES ('points', 'ton', 20);

-- Add test balance to users (10,000 points)
UPDATE public.users SET available_balance = 10000 WHERE available_balance IS NULL OR available_balance = 0;