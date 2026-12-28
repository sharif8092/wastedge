ALTER TABLE public.pickup_requests
ALTER COLUMN customer_id DROP NOT NULL;

ALTER TABLE public.pickup_requests
ADD COLUMN IF NOT EXISTS guest_name TEXT;

ALTER TABLE public.pickup_requests
ADD COLUMN IF NOT EXISTS guest_phone VARCHAR(15);

DROP POLICY IF EXISTS "Allow guest pickup requests" ON public.pickup_requests;

CREATE POLICY "Allow guest pickup requests" ON public.pickup_requests
FOR INSERT
TO anon, authenticated
WITH CHECK (
  customer_id IS NULL
  AND guest_name IS NOT NULL
  AND guest_phone IS NOT NULL
);
