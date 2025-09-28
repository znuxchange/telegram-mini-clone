-- Create function to increment user balance atomically
CREATE OR REPLACE FUNCTION increment_user_balance(user_id UUID, amount NUMERIC)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  UPDATE public.users 
  SET 
    available_balance = COALESCE(available_balance, 0) + amount,
    total_earnings = COALESCE(total_earnings, 0) + amount,
    updated_at = NOW()
  WHERE id = user_id;
END;
$$;