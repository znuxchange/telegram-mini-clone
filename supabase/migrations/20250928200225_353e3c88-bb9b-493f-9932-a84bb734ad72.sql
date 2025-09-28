-- Update the test user with wallet details for testing
UPDATE users 
SET binance_id = '67899444', 
    email = 'nam@gmail.com',
    wallet_setup_at = now()
WHERE id = '00000000-0000-0000-0000-000000000000';

-- Insert initial daily claims record for testing
INSERT INTO daily_claims (user_id, claim_date, claims_count, last_claim_at)
VALUES ('00000000-0000-0000-0000-000000000000', CURRENT_DATE, 0, null)
ON CONFLICT (user_id, claim_date) DO NOTHING;