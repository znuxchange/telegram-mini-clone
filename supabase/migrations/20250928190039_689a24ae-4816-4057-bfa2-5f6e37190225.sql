-- Add wallet fields to users table for wallet setup functionality
ALTER TABLE public.users 
ADD COLUMN IF NOT EXISTS binance_id TEXT,
ADD COLUMN IF NOT EXISTS email TEXT,
ADD COLUMN IF NOT EXISTS wallet_setup_at TIMESTAMP WITH TIME ZONE;