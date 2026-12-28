DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_type WHERE typname = 'service_account_type'
  ) THEN
    CREATE TYPE service_account_type AS ENUM ('vendor', 'collector');
  END IF;
END
$$;

ALTER TABLE public.vendors
ADD COLUMN IF NOT EXISTS account_type service_account_type
DEFAULT 'vendor'::service_account_type NOT NULL;

-- Existing collector account created before account_type was introduced.
UPDATE public.vendors
SET account_type = 'collector'::service_account_type
WHERE id = '5c6840b8-018b-47a9-b35f-6108bd26a93b';

UPDATE public.vendors
SET verification_status = 'approved'::verification_status
WHERE id IN (
  '5c6840b8-018b-47a9-b35f-6108bd26a93b',
  '66db6f9b-8bfc-47fc-b783-e2e09a26b9e6'
);

UPDATE public.vendors
SET account_type = 'collector'::service_account_type
WHERE id = '66db6f9b-8bfc-47fc-b783-e2e09a26b9e6';

