-- ====================================================================
-- WASTEAGE SOLUTION - DATABASE SCHEMA (PostgreSQL via Supabase)
-- ====================================================================

-- 1. EXTENSIONS
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 2. ENUMS & CONSTANTS
CREATE TYPE user_role AS ENUM ('customer', 'vendor', 'admin');
CREATE TYPE verification_status AS ENUM ('pending', 'approved', 'rejected');
CREATE TYPE service_account_type AS ENUM ('vendor', 'collector');
CREATE TYPE pickup_status AS ENUM ('pending', 'assigned', 'accepted', 'in_progress', 'completed', 'cancelled');

-- 3. PROFILES TABLE (Linked with Supabase Auth auth.users)
CREATE TABLE public.profiles (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    email VARCHAR(255) UNIQUE NOT NULL,
    full_name VARCHAR(255) NOT NULL,
    phone VARCHAR(15) NOT NULL,
    role user_role DEFAULT 'customer'::user_role NOT NULL,
    avatar_url TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL
);

-- 4. VENDORS TABLE
CREATE TABLE public.vendors (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE UNIQUE NOT NULL,
    business_name VARCHAR(255) NOT NULL,
    service_areas TEXT[] NOT NULL, -- List of target operational pincodes
    account_type service_account_type DEFAULT 'vendor'::service_account_type NOT NULL,
    verification_status verification_status DEFAULT 'pending'::verification_status NOT NULL,
    rejection_reason TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL
);

-- 5. CATEGORIES TABLE (Lookup)
CREATE TABLE public.categories (
    id VARCHAR(50) PRIMARY KEY,
    category_name VARCHAR(100) NOT NULL,
    price_range VARCHAR(100) NOT NULL, -- Estimated cost per kg in INR
    icon VARCHAR(100) NOT NULL,
    description TEXT NOT NULL
);

-- 6. PICKUP REQUESTS TABLE
CREATE TABLE public.pickup_requests (
    id VARCHAR(50) PRIMARY KEY, -- Visual short ID
    customer_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
    guest_name TEXT,
    guest_phone VARCHAR(15),
    category_id VARCHAR(50) REFERENCES public.categories(id) NOT NULL,
    pincode VARCHAR(10) NOT NULL,
    latitude DOUBLE PRECISION,
    longitude DOUBLE PRECISION,
    city VARCHAR(100) NOT NULL,
    state VARCHAR(100) NOT NULL,
    address TEXT NOT NULL,
    description TEXT,
    image_urls TEXT[] DEFAULT '{}'::TEXT[] NOT NULL,
    status pickup_status DEFAULT 'pending'::pickup_status NOT NULL,
    vendor_id UUID REFERENCES public.profiles(id), -- Linked to assigned vendor's profile identifier
    notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL
);

-- 7. NOTIFICATIONS TABLE
CREATE TABLE public.notifications (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
    title VARCHAR(150) NOT NULL,
    message TEXT NOT NULL,
    type VARCHAR(50) NOT NULL,
    is_read BOOLEAN DEFAULT FALSE NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL
);

-- ====================================================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- ====================================================================

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.vendors ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.pickup_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;

-- Categories: Read for anyone, write for admins only
CREATE POLICY "Allow anyone to read categories" ON public.categories
    FOR SELECT USING (true);

-- BEGIN ADMIN ACCESS
BEGIN;
CREATE SCHEMA IF NOT EXISTS wastedge_private;
REVOKE CREATE ON SCHEMA wastedge_private FROM PUBLIC, anon, authenticated;
GRANT USAGE ON SCHEMA wastedge_private TO authenticated;

-- Read the caller's role without re-entering the profiles SELECT policy.
CREATE OR REPLACE FUNCTION wastedge_private.is_admin() RETURNS boolean
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = ''
AS $$
  SELECT EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin');
$$;
REVOKE ALL ON FUNCTION wastedge_private.is_admin() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION wastedge_private.is_admin() TO authenticated;

DROP POLICY IF EXISTS "Allow users to read their own profile or admin to read all" ON public.profiles;
DROP POLICY IF EXISTS "Allow users to modify their own profile" ON public.profiles;
DROP POLICY IF EXISTS "Profile registration" ON public.profiles;
DROP POLICY IF EXISTS "Admin profile deletion" ON public.profiles;
CREATE POLICY "Allow users to read their own profile or admin to read all" ON public.profiles
  FOR SELECT TO authenticated USING (auth.uid() = id OR wastedge_private.is_admin());
CREATE POLICY "Profile registration" ON public.profiles FOR INSERT TO authenticated
  WITH CHECK ((id = auth.uid() AND role IN ('customer','vendor'))
    OR (wastedge_private.is_admin() AND role = 'vendor'));
REVOKE UPDATE ON public.profiles FROM PUBLIC, anon, authenticated;
GRANT UPDATE (full_name, phone, avatar_url) ON public.profiles TO authenticated;
GRANT SELECT, INSERT, DELETE ON public.profiles TO authenticated;
CREATE POLICY "Allow users to modify their own profile" ON public.profiles
  FOR UPDATE TO authenticated USING (auth.uid() = id) WITH CHECK (auth.uid() = id);
CREATE POLICY "Admin profile deletion" ON public.profiles FOR DELETE TO authenticated
  USING (wastedge_private.is_admin() AND role <> 'admin');

DROP POLICY IF EXISTS "Allow vendor to modify their own record" ON public.vendors;
DROP POLICY IF EXISTS "Admin vendor review" ON public.vendors;
DROP POLICY IF EXISTS "Allow vendor registration" ON public.vendors;
GRANT SELECT, INSERT, UPDATE ON public.vendors TO authenticated;
CREATE POLICY "Admin vendor review" ON public.vendors FOR UPDATE TO authenticated
  USING (wastedge_private.is_admin()) WITH CHECK (wastedge_private.is_admin());
CREATE POLICY "Allow vendor registration" ON public.vendors FOR INSERT TO authenticated
  WITH CHECK (wastedge_private.is_admin() OR
    (auth.uid() = user_id AND verification_status = 'pending' AND account_type = 'vendor'));

DROP POLICY IF EXISTS "Admin pickup deletion" ON public.pickup_requests;
GRANT SELECT, UPDATE, DELETE ON public.pickup_requests TO authenticated;
CREATE POLICY "Admin pickup deletion" ON public.pickup_requests FOR DELETE TO authenticated
  USING (wastedge_private.is_admin());

-- Insert both records in one transaction under the caller's RLS policies.
CREATE OR REPLACE FUNCTION public.register_service_profile(
  profile_id uuid, contact_email text, contact_name text, contact_phone text,
  business text, areas text[], kind public.service_account_type
) RETURNS public.vendors LANGUAGE plpgsql SECURITY INVOKER SET search_path = ''
AS $$
DECLARE created public.vendors;
BEGIN
  IF NOT wastedge_private.is_admin() THEN
    RAISE EXCEPTION 'Admin access required';
  END IF;
  INSERT INTO public.profiles(id,email,full_name,phone,role)
    VALUES(profile_id,contact_email,contact_name,contact_phone,'vendor');
  INSERT INTO public.vendors(user_id,business_name,service_areas,account_type,verification_status)
    VALUES(profile_id,business,areas,kind,'approved') RETURNING * INTO created;
  RETURN created;
END;
$$;
REVOKE EXECUTE ON FUNCTION public.register_service_profile FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.register_service_profile TO authenticated;
COMMIT;
-- END ADMIN ACCESS

CREATE POLICY "Allow anyone to query active approved vendors list" ON public.vendors
    FOR SELECT USING (verification_status = 'approved' OR auth.uid() = user_id OR (SELECT role FROM public.profiles WHERE id = auth.uid()) = 'admin');

CREATE POLICY "Allow guest pickup requests" ON public.pickup_requests
    FOR INSERT TO anon, authenticated
    WITH CHECK (
        customer_id IS NULL
        AND guest_name IS NOT NULL
        AND guest_phone IS NOT NULL
    );

-- Pickup Requests Policies
CREATE POLICY "Customers read/modify their own requests" ON public.pickup_requests
    FOR SELECT USING (customer_id = auth.uid() OR vendor_id = auth.uid() OR (SELECT role FROM public.profiles WHERE id = auth.uid()) = 'admin');

CREATE POLICY "Customers create pickup requests" ON public.pickup_requests
    FOR INSERT WITH CHECK (customer_id = auth.uid());

CREATE POLICY "Allowed entities modifier" ON public.pickup_requests
    FOR UPDATE USING (customer_id = auth.uid() OR vendor_id = auth.uid() OR (SELECT role FROM public.profiles WHERE id = auth.uid()) = 'admin');

-- Notifications Policies
CREATE POLICY "Users read/update own notifications" ON public.notifications
    FOR ALL USING (user_id = auth.uid());

-- ====================================================================
-- INITIAL LOOKUP SEED DATA
-- ====================================================================

INSERT INTO public.categories (id, category_name, price_range, icon, description) VALUES
('paper', 'Paper & Cardboard', '₹8 - ₹15 / kg', 'FileText', 'Newspapers, Raddi journals, notebooks, packaging cardboard carton boxes.'),
('plastic', 'Plastic Waste', '₹10 - ₹22 / kg', 'Wine', 'PET containers, bottles, dry household containers, toys, PVC tubes.'),
('metal', 'Metal Scrap', '₹35 - ₹340 / kg', 'Wrench', 'Copper lines, brass ornaments, aluminum utensils, iron rods, tin canisters.'),
('e-waste', 'Electronic Scrap', '₹20 - ₹120 / kg font-bold', 'Laptop', 'Discarded chargers, computers, mobile motherboards, keyboards, printers.'),
('lead-acid-batteries', 'Lead-Acid Batteries', '₹60 - ₹85 / kg', 'BatteryCharging', 'Dead vehicle batteries, home helper IPS UPS inverter electric cells.');

-- BEGIN WHATSAPP
BEGIN;
-- The app uses cat-1 through cat-8 as pickup foreign keys.
INSERT INTO public.categories(id,category_name,price_range,icon,description)
SELECT 'cat-' || n, label, 'See rates', 'Package', label
FROM unnest(ARRAY['Plastic Waste','Paper Waste','Metal Scrap','AC, Fridge & E-Waste',
  'Small Appliances','Office Scrap','Industrial Scrap','Construction Waste'])
  WITH ORDINALITY AS c(label,n) ON CONFLICT (id) DO NOTHING;

CREATE SCHEMA IF NOT EXISTS wa;
REVOKE ALL ON SCHEMA wa FROM PUBLIC, anon, authenticated;
CREATE TABLE IF NOT EXISTS wa.contacts (
  phone text PRIMARY KEY, opted boolean NOT NULL, changed_at timestamptz NOT NULL,
  source_id text NOT NULL
);
CREATE TABLE IF NOT EXISTS wa.inbound (
  id text PRIMARY KEY, received_at timestamptz DEFAULT now()
);
CREATE TABLE IF NOT EXISTS wa.jobs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  pickup text NOT NULL REFERENCES public.pickup_requests(id) ON DELETE CASCADE,
  kind text NOT NULL, phone text NOT NULL, assignee uuid,
  state text NOT NULL DEFAULT 'queued', wamid text UNIQUE, error text,
  created_at timestamptz NOT NULL DEFAULT clock_timestamp(),
  touched timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS wa_pending ON wa.jobs(state,created_at);
CREATE INDEX IF NOT EXISTS wa_pickup ON wa.jobs(pickup,created_at);
CREATE TABLE IF NOT EXISTS wa.receipts (
  pickup text PRIMARY KEY REFERENCES public.pickup_requests(id) ON DELETE CASCADE,
  quantity numeric(10,3) NOT NULL CHECK(quantity>0), unit text NOT NULL CHECK(unit IN ('kg','pcs')),
  rate numeric(10,2) NOT NULL CHECK(rate>0), method text NOT NULL CHECK(method IN ('Cash','UPI','Bank')),
  issued_by uuid NOT NULL, issued_at timestamptz NOT NULL DEFAULT now()
);

CREATE OR REPLACE FUNCTION wa.mobile(raw text) RETURNS text LANGUAGE sql IMMUTABLE
SET search_path='' AS $$
  SELECT '91' || substring(regexp_replace(raw,'[^0-9]','','g') FROM '^(?:91|0)?([6-9][0-9]{9})$')
$$;

-- Browser writes cannot initiate arbitrary assignments, change recipients or forge completion.
CREATE OR REPLACE FUNCTION wa.guard_pickup() RETURNS trigger LANGUAGE plpgsql
SET search_path='' AS $$
BEGIN
  IF current_user IN ('anon','authenticated') THEN
    IF TG_OP='INSERT' THEN
      IF NEW.status <> 'pending' OR NEW.vendor_id IS NOT NULL OR NEW.id !~ '^REQ-[A-Za-z0-9-]{1,46}$' THEN
        RAISE EXCEPTION 'Invalid initial pickup';
      END IF;
    ELSIF current_user='anon' OR NOT wastedge_private.is_admin() THEN
      IF OLD.customer_id IS DISTINCT FROM auth.uid() OR OLD.status <> 'pending' OR NEW.status <> 'cancelled'
         OR (to_jsonb(NEW)-'status'-'updated_at') IS DISTINCT FROM (to_jsonb(OLD)-'status'-'updated_at') THEN
        RAISE EXCEPTION 'Only pending pickups can be cancelled';
      END IF;
    END IF;
  END IF;
  IF TG_OP='UPDATE' THEN NEW.updated_at := now(); END IF;
  RETURN NEW;
END $$;
DROP TRIGGER IF EXISTS wa_guard ON public.pickup_requests;
CREATE TRIGGER wa_guard BEFORE INSERT OR UPDATE ON public.pickup_requests
FOR EACH ROW EXECUTE FUNCTION wa.guard_pickup();

CREATE OR REPLACE FUNCTION wa.enqueue() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER
SET search_path='' AS $$
DECLARE customer text; driver text; event text;
BEGIN
  customer := wa.mobile(CASE WHEN NEW.customer_id IS NULL THEN NEW.guest_phone
    ELSE (SELECT phone FROM public.profiles WHERE id=NEW.customer_id) END);
  SELECT wa.mobile(p.phone) INTO driver FROM public.profiles p JOIN public.vendors v ON v.user_id=p.id
    WHERE p.id=NEW.vendor_id AND v.account_type='collector' AND v.verification_status='approved';
  IF TG_OP='INSERT' THEN event := 'booked';
  ELSIF OLD.status IS DISTINCT FROM NEW.status OR OLD.vendor_id IS DISTINCT FROM NEW.vendor_id THEN
    event := NEW.status::text;
    -- Superseded offers must never be actionable, even after reassignment to the same person.
    UPDATE wa.jobs SET error='closed' WHERE pickup=NEW.id AND kind='offer' AND error IS NULL;
    IF NEW.status='assigned' AND driver IS NOT NULL THEN
      INSERT INTO wa.jobs(pickup,kind,phone,assignee) VALUES (NEW.id,'offer',driver,NEW.vendor_id);
    END IF;
    IF OLD.vendor_id IS NOT NULL AND (NEW.status='cancelled' OR OLD.vendor_id IS DISTINCT FROM NEW.vendor_id) THEN
      INSERT INTO wa.jobs(pickup,kind,phone,assignee)
      SELECT NEW.id,'withdrawn',phone,OLD.vendor_id FROM wa.jobs
        WHERE pickup=NEW.id AND kind='offer' AND assignee=OLD.vendor_id AND wamid IS NOT NULL
        ORDER BY created_at DESC LIMIT 1;
    END IF;
  ELSIF (NEW.latitude,NEW.longitude) IS DISTINCT FROM (OLD.latitude,OLD.longitude) THEN
    event := 'pin_saved';
    IF driver IS NOT NULL AND NEW.status IN ('assigned','accepted','in_progress') THEN
      INSERT INTO wa.jobs(pickup,kind,phone,assignee) VALUES (NEW.id,'new_pin',driver,NEW.vendor_id);
    END IF;
  ELSE RETURN NEW;
  END IF;
  IF customer IS NOT NULL THEN
    INSERT INTO wa.jobs(pickup,kind,phone) VALUES (NEW.id,event,customer);
  END IF;
  RETURN NEW;
END $$;
REVOKE ALL ON ALL FUNCTIONS IN SCHEMA wa FROM PUBLIC, anon, authenticated;
REVOKE ALL ON ALL TABLES IN SCHEMA wa FROM PUBLIC, anon, authenticated;
DROP TRIGGER IF EXISTS wa_enqueue ON public.pickup_requests;
CREATE TRIGGER wa_enqueue AFTER INSERT OR UPDATE OF status,vendor_id,latitude,longitude
ON public.pickup_requests FOR EACH ROW EXECUTE FUNCTION wa.enqueue();
COMMIT;
-- END WHATSAPP

-- BEGIN RATE CARD
-- For an existing project run only this block, after installing the protected
-- profiles.role policies in the account setup. Does not replace existing prices.
BEGIN;
CREATE TABLE IF NOT EXISTS public.scrap_rates (
  id text PRIMARY KEY,
  name text NOT NULL,
  category text NOT NULL,
  unit text NOT NULL CHECK (unit IN ('piece', 'kg')),
  rate_per_unit numeric(9,2) NOT NULL CHECK (rate_per_unit > 0),
  icon text DEFAULT 'recycling',
  eco_tip text DEFAULT '',
  is_hot boolean DEFAULT false,
  updated_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.scrap_rates ADD COLUMN IF NOT EXISTS card_details jsonb;
ALTER TABLE public.scrap_rates ENABLE ROW LEVEL SECURITY;
-- The client compares the previous timestamp on every edit.
CREATE OR REPLACE FUNCTION public.stamp_scrap_rate() RETURNS trigger
LANGUAGE plpgsql SET search_path = '' AS $$
BEGIN
  NEW.updated_at := clock_timestamp();
  RETURN NEW;
END $$;
REVOKE ALL ON FUNCTION public.stamp_scrap_rate() FROM PUBLIC, anon, authenticated;
DROP TRIGGER IF EXISTS stamp_scrap_rate ON public.scrap_rates;
CREATE TRIGGER stamp_scrap_rate BEFORE INSERT OR UPDATE ON public.scrap_rates
  FOR EACH ROW EXECUTE FUNCTION public.stamp_scrap_rate();
ALTER TABLE public.scrap_rates DROP CONSTRAINT IF EXISTS rate_card_details_valid;
ALTER TABLE public.scrap_rates ADD CONSTRAINT rate_card_details_valid CHECK (
  card_details IS NULL OR COALESCE((
    length(trim(name)) BETWEEN 1 AND 100 AND unit IN ('piece','kg')
    AND jsonb_typeof(card_details)='object'
    AND jsonb_typeof(card_details->'active')='boolean'
    AND card_details->>'category' IN ('appliances_large','appliances_small','it_ewaste','normal','metals','vehicles')
    AND card_details->>'bookingCategory' ~ '^cat-[1-8]$'
    AND length(card_details->>'note') <= 180
    AND length(card_details->>'image') <= 1000
    AND card_details->>'image' ~ '^(/logo-icon[.]png|/(rates|illustrations)/|https://)'
  ),false)
);
REVOKE ALL ON public.scrap_rates FROM PUBLIC, anon, authenticated;
GRANT SELECT ON public.scrap_rates TO anon, authenticated;
GRANT INSERT (id,name,category,unit,rate_per_unit,is_hot,card_details),
      UPDATE (rate_per_unit,name,unit,is_hot,card_details) ON public.scrap_rates TO authenticated;

DROP POLICY IF EXISTS rate_card_read ON public.scrap_rates;
CREATE POLICY rate_card_read ON public.scrap_rates FOR SELECT TO anon, authenticated USING (true);
-- Restrictive guards also cover older permissive write policies.
DROP POLICY IF EXISTS rate_card_update_guard ON public.scrap_rates;
CREATE POLICY rate_card_update_guard ON public.scrap_rates AS RESTRICTIVE FOR UPDATE TO authenticated
  USING (EXISTS (SELECT 1 FROM public.profiles WHERE id = (SELECT auth.uid()) AND role = 'admin'))
  WITH CHECK (EXISTS (SELECT 1 FROM public.profiles WHERE id = (SELECT auth.uid()) AND role = 'admin')
    AND rate_per_unit > 0 AND rate_per_unit <= 9999999 AND rate_per_unit = round(rate_per_unit::numeric, 2));
DROP POLICY IF EXISTS rate_card_insert_guard ON public.scrap_rates;
CREATE POLICY rate_card_insert_guard ON public.scrap_rates AS RESTRICTIVE FOR INSERT TO authenticated
  WITH CHECK (EXISTS (SELECT 1 FROM public.profiles WHERE id = (SELECT auth.uid()) AND role = 'admin')
    AND rate_per_unit > 0 AND rate_per_unit <= 9999999 AND rate_per_unit = round(rate_per_unit::numeric, 2));
DROP POLICY IF EXISTS rate_card_update ON public.scrap_rates;
CREATE POLICY rate_card_update ON public.scrap_rates FOR UPDATE TO authenticated USING (EXISTS (SELECT 1 FROM public.profiles WHERE id = (SELECT auth.uid()) AND role = 'admin'));
DROP POLICY IF EXISTS rate_card_insert ON public.scrap_rates;
CREATE POLICY rate_card_insert ON public.scrap_rates FOR INSERT TO authenticated WITH CHECK (EXISTS (SELECT 1 FROM public.profiles WHERE id = (SELECT auth.uid()) AND role = 'admin'));

INSERT INTO public.scrap_rates (id,name,category,unit,rate_per_unit) VALUES
  ('wc_split_ac_1_5ton','Split AC (1.5 Ton)','APPLIANCES','piece',6500),
  ('wc_split_ac_2ton','Split AC (2 Ton)','APPLIANCES','piece',7500),
  ('wc_split_ac_1ton','Split AC (1 Ton)','APPLIANCES','piece',5500),
  ('wc_window_ac_1_5ton','Window AC (1.5 Ton)','APPLIANCES','piece',5500),
  ('wc_window_ac_2ton','Window AC (2 Ton)','APPLIANCES','piece',6500),
  ('wc_window_ac_1ton','Window AC (1 Ton)','APPLIANCES','piece',4500),
  ('wc_fridge_sidebyside','Side by Side Fridge','APPLIANCES','piece',3000),
  ('a2','Double Door Fridge','APPLIANCES','piece',1600),
  ('wc_fridge_single','Single Door Fridge','APPLIANCES','piece',1100),
  ('wc_washing_front','Fully Automatic Washing Machine (Front Load)','APPLIANCES','piece',1700),
  ('wc_washing_top','Fully Automatic Washing Machine (Top Load)','APPLIANCES','piece',1100),
  ('wc_washing_semi','Semi Automatic Washing Machine','APPLIANCES','piece',900),
  ('a4','Microwave Oven','APPLIANCES','piece',500),
  ('wc_laptop','Laptop','EWASTE','piece',700),
  ('wc_computer_cpu','Computer CPU','EWASTE','piece',700),
  ('wc_printer','Printer/Scanner/LCD TV/LED TV','EWASTE','kg',20),
  ('wc_crt_tv','CRT TV','EWASTE','piece',200),
  ('wc_crt_monitor','CRT Monitor','EWASTE','piece',150),
  ('wc_tablet','Tablet','EWASTE','piece',40),
  ('e4','Battery (Used with Inverters)','EWASTE','kg',81),
  ('wc_stabiliser','Metal Appliances Heavy (Stabiliser/Inverter)','APPLIANCES','kg',40),
  ('wc_ups','UPS','APPLIANCES','piece',180),
  ('wc_ceiling_fan','Ceiling Fan','APPLIANCES','piece',100),
  ('wc_motor_fan','Metal Appliances Medium (Motor)','APPLIANCES','kg',35),
  ('wc_metal_light','Metal Appliances Light (DVD/VCR/Iron/Chimney)','APPLIANCES','kg',20),
  ('wc_iron_cooler','Iron Cooler with Motor','APPLIANCES','kg',24),
  ('wc_plastic_appliances','Plastic Appliances (Cooler/Mixer/Induction)','APPLIANCES','kg',15),
  ('wc_geyser','Geyser','APPLIANCES','kg',20),
  ('wc_gym','Gym Equipment','APPLIANCES','kg',20),
  ('p1','Newspaper','PAPER','kg',15),
  ('p3','Office Paper (A3/A4)','PAPER','kg',14),
  ('p4','Books','PAPER','kg',12),
  ('p2','Cardboard','PAPER','kg',8),
  ('pl1','Plastic','PLASTIC','kg',8),
  ('m2','Copper','METAL','kg',505),
  ('m4','Brass','METAL','kg',325),
  ('m3','Aluminium','METAL','kg',112),
  ('wc_aluminium_can','Aluminium Can','METAL','kg',40),
  ('m5','Steel','METAL','kg',42),
  ('m1','Iron','METAL','kg',25),
  ('wc_glass','Glass','PAPER','kg',2),
  ('wc_clothes','Clothes','PAPER','kg',5),
  ('wc_scooty','Scooty / Scooter','VEHICLES','piece',1800),
  ('wc_bike','Bike','VEHICLES','piece',2500),
  ('wc_car','Car','VEHICLES','piece',20000),
  ('e2','Dead Smartphones','EWASTE','piece',90),
  ('pl2','Heavy Plastic Crates/Tubs','PLASTIC','kg',15)
ON CONFLICT (id) DO NOTHING;
COMMIT;
-- END RATE CARD

-- BEGIN ADMIN PROMOTION
-- Run this block once in the Wastedge Supabase SQL Editor.
-- Installation does not promote any accounts.
BEGIN;
CREATE SCHEMA IF NOT EXISTS wastedge_private;
REVOKE CREATE ON SCHEMA wastedge_private FROM PUBLIC, anon, authenticated;
GRANT USAGE ON SCHEMA wastedge_private TO authenticated;

-- A normal profile edit or signup must never grant administrator access.
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
REVOKE UPDATE ON public.profiles FROM PUBLIC, anon, authenticated;
REVOKE UPDATE (role, id, email) ON public.profiles FROM PUBLIC, anon, authenticated;
GRANT UPDATE (full_name, phone, avatar_url) ON public.profiles TO authenticated;
DROP POLICY IF EXISTS no_admin_signup ON public.profiles;
CREATE POLICY no_admin_signup ON public.profiles AS RESTRICTIVE FOR INSERT
  TO anon, authenticated WITH CHECK (role <> 'admin');

CREATE TABLE IF NOT EXISTS wastedge_private.admin_promotions (
  promoted_id uuid NOT NULL,
  granted_by uuid NOT NULL,
  granted_at timestamptz NOT NULL DEFAULT now()
);
REVOKE ALL ON wastedge_private.admin_promotions FROM PUBLIC, anon, authenticated;

CREATE OR REPLACE FUNCTION wastedge_private.promote_customer(target_id uuid, expected_email text)
RETURNS uuid LANGUAGE plpgsql SECURITY DEFINER SET search_path = ''
AS $grant_admin$
DECLARE
  actor uuid := auth.uid();
  promoted uuid;
BEGIN
  IF actor IS NULL OR actor = target_id OR NOT EXISTS (
    SELECT 1 FROM public.profiles WHERE id = actor AND role = 'admin'
  ) THEN
    RAISE EXCEPTION 'Admin access required' USING ERRCODE = '42501';
  END IF;

  UPDATE public.profiles AS p SET role = 'admin'
  WHERE p.id = target_id AND p.role = 'customer'
    AND pg_catalog.lower(p.email) = pg_catalog.lower(expected_email)
    AND NOT EXISTS (SELECT 1 FROM public.vendors v WHERE v.user_id = p.id)
    AND EXISTS (
      SELECT 1 FROM auth.users u WHERE u.id = p.id
        AND pg_catalog.lower(u.email) = pg_catalog.lower(p.email)
        AND u.email_confirmed_at IS NOT NULL
    )
  RETURNING p.id INTO promoted;
  IF promoted IS NULL THEN
    RAISE EXCEPTION 'A confirmed customer account with matching email is required' USING ERRCODE = 'P0001';
  END IF;
  INSERT INTO wastedge_private.admin_promotions (promoted_id, granted_by) VALUES (promoted, actor);
  RETURN promoted;
END;
$grant_admin$;
REVOKE ALL ON FUNCTION wastedge_private.promote_customer(uuid,text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION wastedge_private.promote_customer(uuid,text) TO authenticated;

CREATE OR REPLACE FUNCTION public.promote_customer_to_admin(target_id uuid, expected_email text)
RETURNS uuid LANGUAGE sql SECURITY INVOKER SET search_path = ''
AS $rpc$
  SELECT wastedge_private.promote_customer(target_id, expected_email);
$rpc$;
REVOKE ALL ON FUNCTION public.promote_customer_to_admin(uuid,text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.promote_customer_to_admin(uuid,text) TO authenticated;
COMMIT;
-- END ADMIN PROMOTION
