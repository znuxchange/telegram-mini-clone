-- Fix RLS policies to allow public insert on earnings table
DROP POLICY IF EXISTS "Allow public access to earnings" ON public.earnings;
CREATE POLICY "Allow public access to earnings" 
ON public.earnings 
FOR ALL 
USING (true);