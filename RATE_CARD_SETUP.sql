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
