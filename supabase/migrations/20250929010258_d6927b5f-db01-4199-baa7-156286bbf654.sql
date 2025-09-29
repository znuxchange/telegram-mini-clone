-- Remove foreign key constraints that are causing issues with mock admin IDs
ALTER TABLE public.broadcast_messages DROP CONSTRAINT IF EXISTS broadcast_messages_sent_by_fkey;
ALTER TABLE public.withdrawal_requests DROP CONSTRAINT IF EXISTS withdrawal_requests_processed_by_fkey;

-- Make sent_by and processed_by nullable and remove foreign key requirements
ALTER TABLE public.broadcast_messages ALTER COLUMN sent_by DROP NOT NULL;
ALTER TABLE public.withdrawal_requests ALTER COLUMN processed_by DROP NOT NULL;