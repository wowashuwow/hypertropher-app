-- TEST ONLY: bootstrap an empty, isolated Supabase project. No production rows.

-- Mirrors the current schema and policies; existing broad write policies are not hardened here.

BEGIN;

-- Future tables require explicit grants; keep automatic RLS enabled.
ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA public REVOKE ALL ON TABLES FROM anon, authenticated;

DO $$ BEGIN IF to_regclass('public.users') IS NOT NULL OR to_regclass('public.restaurants') IS NOT NULL THEN RAISE EXCEPTION 'Refusing bootstrap: application tables already exist'; END IF; END $$;

CREATE TYPE public."availability_type" AS ENUM ('Online', 'In-Store');

CREATE TYPE public."protein_rating_type" AS ENUM ('Overloaded', 'Great', 'Assured');

CREATE TYPE public."taste_rating_type" AS ENUM ('Amazing', 'Great', 'Exceptional', 'Assured');

CREATE TYPE public."satisfaction_rating_type" AS ENUM ('Daily Fuel', 'Great', 'Assured');

CREATE TABLE public."wishlist_items" (
  "user_id" uuid NOT NULL,
  "dish_id" uuid NOT NULL,
  "created_at" timestamp with time zone DEFAULT now()
);

ALTER TABLE public."wishlist_items" ENABLE ROW LEVEL SECURITY;

CREATE TABLE public."invite_codes" (
  "code" text NOT NULL,
  "generated_by_user_id" uuid NOT NULL,
  "is_used" boolean DEFAULT false,
  "used_by_user_id" uuid,
  "created_at" timestamp with time zone DEFAULT now()
);

ALTER TABLE public."invite_codes" ENABLE ROW LEVEL SECURITY;

CREATE TABLE public."users" (
  "id" uuid NOT NULL,
  "phone" text,
  "name" text,
  "city" text NOT NULL,
  "created_at" timestamp with time zone DEFAULT now(),
  "profile_picture_url" text,
  "profile_picture_updated_at" timestamp with time zone DEFAULT now(),
  "email" text
);

ALTER TABLE public."users" ENABLE ROW LEVEL SECURITY;

CREATE TABLE public."dishes" (
  "id" uuid DEFAULT gen_random_uuid() NOT NULL,
  "user_id" uuid NOT NULL,
  "dish_name" text NOT NULL,
  "image_url" text,
  "price" numeric NOT NULL,
  "protein_source" text NOT NULL,
  "comment" text,
  "created_at" timestamp with time zone DEFAULT now(),
  "protein_content" protein_rating_type,
  "taste" taste_rating_type,
  "satisfaction" satisfaction_rating_type,
  "restaurant_id" uuid
);

ALTER TABLE public."dishes" ENABLE ROW LEVEL SECURITY;

CREATE TABLE public."feedback" (
  "id" uuid DEFAULT gen_random_uuid() NOT NULL,
  "user_id" uuid,
  "message" text NOT NULL,
  "type" text DEFAULT 'general'::text,
  "created_at" timestamp with time zone DEFAULT now()
);

ALTER TABLE public."feedback" ENABLE ROW LEVEL SECURITY;

CREATE TABLE public."restaurant_delivery_app_reports" (
  "id" uuid DEFAULT gen_random_uuid() NOT NULL,
  "restaurant_id" uuid,
  "delivery_app" text NOT NULL,
  "reported_by_user_id" uuid,
  "created_at" timestamp with time zone DEFAULT now()
);

ALTER TABLE public."restaurant_delivery_app_reports" ENABLE ROW LEVEL SECURITY;

CREATE TABLE public."restaurants" (
  "id" uuid DEFAULT gen_random_uuid() NOT NULL,
  "name" text NOT NULL,
  "city" text NOT NULL,
  "place_id" text,
  "google_maps_address" text,
  "latitude" numeric,
  "longitude" numeric,
  "manual_address" text,
  "is_cloud_kitchen" boolean DEFAULT false,
  "source_type" text NOT NULL,
  "verified" boolean DEFAULT false,
  "created_at" timestamp with time zone DEFAULT now(),
  "updated_at" timestamp with time zone DEFAULT now()
);

ALTER TABLE public."restaurants" ENABLE ROW LEVEL SECURITY;

CREATE TABLE public."dish_availability_channels" (
  "id" uuid DEFAULT gen_random_uuid() NOT NULL,
  "dish_id" uuid NOT NULL,
  "channel" text NOT NULL,
  "created_at" timestamp with time zone DEFAULT now()
);

ALTER TABLE public."dish_availability_channels" ENABLE ROW LEVEL SECURITY;

CREATE TABLE public."dish_delivery_apps" (
  "id" uuid DEFAULT gen_random_uuid() NOT NULL,
  "dish_id" uuid NOT NULL,
  "availability_channel_id" uuid NOT NULL,
  "delivery_app" text NOT NULL,
  "created_at" timestamp with time zone DEFAULT now()
);

ALTER TABLE public."dish_delivery_apps" ENABLE ROW LEVEL SECURITY;

ALTER TABLE public."users" ADD CONSTRAINT "users_pkey" PRIMARY KEY (id);

ALTER TABLE public."users" ADD CONSTRAINT "users_phone_key" UNIQUE (phone);

ALTER TABLE public."dishes" ADD CONSTRAINT "dishes_pkey" PRIMARY KEY (id);

ALTER TABLE public."invite_codes" ADD CONSTRAINT "invite_codes_pkey" PRIMARY KEY (code);

ALTER TABLE public."wishlist_items" ADD CONSTRAINT "wishlist_items_pkey" PRIMARY KEY (user_id, dish_id);

ALTER TABLE public."restaurants" ADD CONSTRAINT "restaurants_source_type_check" CHECK ((source_type = ANY (ARRAY['google_maps'::text, 'manual'::text])));

ALTER TABLE public."restaurants" ADD CONSTRAINT "restaurants_pkey" PRIMARY KEY (id);

ALTER TABLE public."restaurants" ADD CONSTRAINT "restaurants_place_id_key" UNIQUE (place_id);

ALTER TABLE public."dish_availability_channels" ADD CONSTRAINT "dish_availability_channels_channel_check" CHECK ((channel = ANY (ARRAY['In-Store'::text, 'Online'::text])));

ALTER TABLE public."dish_availability_channels" ADD CONSTRAINT "dish_availability_channels_pkey" PRIMARY KEY (id);

ALTER TABLE public."dish_availability_channels" ADD CONSTRAINT "dish_availability_channels_dish_id_channel_key" UNIQUE (dish_id, channel);

ALTER TABLE public."dish_delivery_apps" ADD CONSTRAINT "dish_delivery_apps_pkey" PRIMARY KEY (id);

ALTER TABLE public."dish_delivery_apps" ADD CONSTRAINT "dish_delivery_apps_dish_id_availability_channel_id_delivery_key" UNIQUE (dish_id, availability_channel_id, delivery_app);

ALTER TABLE public."restaurant_delivery_app_reports" ADD CONSTRAINT "restaurant_delivery_app_reports_pkey" PRIMARY KEY (id);

ALTER TABLE public."restaurant_delivery_app_reports" ADD CONSTRAINT "restaurant_delivery_app_repor_restaurant_id_delivery_app_re_key" UNIQUE (restaurant_id, delivery_app, reported_by_user_id);

ALTER TABLE public."feedback" ADD CONSTRAINT "feedback_pkey" PRIMARY KEY (id);

ALTER TABLE public."users" ADD CONSTRAINT "users_id_fkey" FOREIGN KEY (id) REFERENCES auth.users(id);

ALTER TABLE public."dishes" ADD CONSTRAINT "dishes_user_id_fkey" FOREIGN KEY (user_id) REFERENCES users(id);

ALTER TABLE public."invite_codes" ADD CONSTRAINT "invite_codes_used_by_user_id_fkey" FOREIGN KEY (used_by_user_id) REFERENCES users(id);

ALTER TABLE public."wishlist_items" ADD CONSTRAINT "wishlist_items_user_id_fkey" FOREIGN KEY (user_id) REFERENCES users(id);

ALTER TABLE public."dish_availability_channels" ADD CONSTRAINT "dish_availability_channels_dish_id_fkey" FOREIGN KEY (dish_id) REFERENCES dishes(id) ON DELETE CASCADE;

ALTER TABLE public."dish_delivery_apps" ADD CONSTRAINT "dish_delivery_apps_dish_id_fkey" FOREIGN KEY (dish_id) REFERENCES dishes(id) ON DELETE CASCADE;

ALTER TABLE public."dish_delivery_apps" ADD CONSTRAINT "dish_delivery_apps_availability_channel_id_fkey" FOREIGN KEY (availability_channel_id) REFERENCES dish_availability_channels(id) ON DELETE CASCADE;

ALTER TABLE public."dishes" ADD CONSTRAINT "dishes_restaurant_id_fkey" FOREIGN KEY (restaurant_id) REFERENCES restaurants(id);

ALTER TABLE public."wishlist_items" ADD CONSTRAINT "wishlist_items_dish_id_fkey" FOREIGN KEY (dish_id) REFERENCES dishes(id) ON DELETE CASCADE;

ALTER TABLE public."restaurant_delivery_app_reports" ADD CONSTRAINT "restaurant_delivery_app_reports_restaurant_id_fkey" FOREIGN KEY (restaurant_id) REFERENCES restaurants(id) ON DELETE CASCADE;

ALTER TABLE public."restaurant_delivery_app_reports" ADD CONSTRAINT "restaurant_delivery_app_reports_reported_by_user_id_fkey" FOREIGN KEY (reported_by_user_id) REFERENCES users(id) ON DELETE CASCADE;

ALTER TABLE public."invite_codes" ADD CONSTRAINT "invite_codes_generated_by_user_id_fkey" FOREIGN KEY (generated_by_user_id) REFERENCES users(id);

ALTER TABLE public."feedback" ADD CONSTRAINT "feedback_user_id_fkey" FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE;

CREATE OR REPLACE FUNCTION public.update_updated_at_column()
 RETURNS trigger
 LANGUAGE plpgsql
AS $function$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$function$;

CREATE OR REPLACE FUNCTION public.get_user_profile_by_id(user_id_input uuid)
 RETURNS json
 LANGUAGE plpgsql
 SECURITY DEFINER
AS $function$
BEGIN
  RETURN (
    SELECT json_build_object(
      'name', name,
      'profile_picture_url', profile_picture_url
    )
    FROM users
    WHERE id = user_id_input
  );
END;
$function$;

CREATE TRIGGER update_restaurants_updated_at BEFORE UPDATE ON public.restaurants FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE INDEX idx_users_profile_picture ON public.users USING btree (profile_picture_url) WHERE (profile_picture_url IS NOT NULL);

CREATE UNIQUE INDEX users_email_unique ON public.users USING btree (lower(email));

CREATE INDEX idx_dishes_restaurant_id ON public.dishes USING btree (restaurant_id);

CREATE INDEX idx_reports_restaurant_app ON public.restaurant_delivery_app_reports USING btree (restaurant_id, delivery_app);

CREATE INDEX idx_reports_user ON public.restaurant_delivery_app_reports USING btree (reported_by_user_id);

CREATE INDEX idx_restaurants_city ON public.restaurants USING btree (city);

CREATE INDEX idx_restaurants_place_id ON public.restaurants USING btree (place_id);

CREATE INDEX idx_restaurants_name_city ON public.restaurants USING btree (name, city);

CREATE POLICY "Users can add to their own wishlist" ON public."wishlist_items" AS PERMISSIVE FOR INSERT TO "public" WITH CHECK ((auth.uid() = user_id));

CREATE POLICY "Users can remove from their own wishlist" ON public."wishlist_items" AS PERMISSIVE FOR DELETE TO "public" USING ((auth.uid() = user_id));

CREATE POLICY "Users can view their own wishlist items" ON public."wishlist_items" AS PERMISSIVE FOR SELECT TO "public" USING ((auth.uid() = user_id));

CREATE POLICY "System can create invite codes for users" ON public."invite_codes" AS PERMISSIVE FOR INSERT TO "public" WITH CHECK ((auth.uid() = generated_by_user_id));

CREATE POLICY "System can update invite codes" ON public."invite_codes" AS PERMISSIVE FOR UPDATE TO "public" USING ((auth.uid() = generated_by_user_id));

CREATE POLICY "Users can view their own invite codes" ON public."invite_codes" AS PERMISSIVE FOR SELECT TO "public" USING ((auth.uid() = generated_by_user_id));

CREATE POLICY "Allow users to insert their own profile" ON public."users" AS PERMISSIVE FOR INSERT TO "public" WITH CHECK ((auth.uid() = id));

CREATE POLICY "Allow users to read their own profile details" ON public."users" AS PERMISSIVE FOR SELECT TO "public" USING ((auth.uid() = id));

CREATE POLICY "Allow users to update their own profile" ON public."users" AS PERMISSIVE FOR UPDATE TO "public" USING ((auth.uid() = id)) WITH CHECK ((auth.uid() = id));

CREATE POLICY "Allow authenticated users to add dishes" ON public."dishes" AS PERMISSIVE FOR INSERT TO "public" WITH CHECK ((auth.role() = 'authenticated'::text));

CREATE POLICY "Allow public read access" ON public."dishes" AS PERMISSIVE FOR SELECT TO "public" USING (true);

CREATE POLICY "Users can delete their own dishes" ON public."dishes" AS PERMISSIVE FOR DELETE TO "public" USING ((auth.uid() = user_id));

CREATE POLICY "Users can update their own dishes" ON public."dishes" AS PERMISSIVE FOR UPDATE TO "public" USING ((auth.uid() = user_id));

CREATE POLICY "Service role can view all feedback" ON public."feedback" AS PERMISSIVE FOR SELECT TO "service_role" USING (true);

CREATE POLICY "Users can insert their own feedback" ON public."feedback" AS PERMISSIVE FOR INSERT TO "authenticated" WITH CHECK ((auth.uid() = user_id));

CREATE POLICY "Users can view their own feedback" ON public."feedback" AS PERMISSIVE FOR SELECT TO "authenticated" USING ((auth.uid() = user_id));

CREATE POLICY "Allow authenticated users to report" ON public."restaurant_delivery_app_reports" AS PERMISSIVE FOR INSERT TO "public" WITH CHECK (((auth.role() = 'authenticated'::text) AND (auth.uid() = reported_by_user_id)));

CREATE POLICY "Allow users to read their own reports" ON public."restaurant_delivery_app_reports" AS PERMISSIVE FOR SELECT TO "public" USING ((auth.uid() = reported_by_user_id));

CREATE POLICY "Allow authenticated users to insert restaurants" ON public."restaurants" AS PERMISSIVE FOR INSERT TO "public" WITH CHECK ((auth.role() = 'authenticated'::text));

CREATE POLICY "Allow authenticated users to update restaurants" ON public."restaurants" AS PERMISSIVE FOR UPDATE TO "public" USING ((auth.role() = 'authenticated'::text));

CREATE POLICY "Allow public read access to restaurants" ON public."restaurants" AS PERMISSIVE FOR SELECT TO "public" USING (true);

CREATE POLICY "Allow authenticated users to insert dish availability channels" ON public."dish_availability_channels" AS PERMISSIVE FOR INSERT TO "public" WITH CHECK ((auth.role() = 'authenticated'::text));

CREATE POLICY "Allow dish owners to delete availability channels" ON public."dish_availability_channels" AS PERMISSIVE FOR DELETE TO "public" USING ((EXISTS ( SELECT 1
   FROM dishes
  WHERE ((dishes.id = dish_availability_channels.dish_id) AND (dishes.user_id = auth.uid())))));

CREATE POLICY "Allow dish owners to update availability channels" ON public."dish_availability_channels" AS PERMISSIVE FOR UPDATE TO "public" USING ((EXISTS ( SELECT 1
   FROM dishes
  WHERE ((dishes.id = dish_availability_channels.dish_id) AND (dishes.user_id = auth.uid())))));

CREATE POLICY "Allow public read access to dish availability channels" ON public."dish_availability_channels" AS PERMISSIVE FOR SELECT TO "public" USING (true);

CREATE POLICY "Allow authenticated users to insert dish delivery apps" ON public."dish_delivery_apps" AS PERMISSIVE FOR INSERT TO "public" WITH CHECK ((auth.role() = 'authenticated'::text));

CREATE POLICY "Allow dish owners to delete delivery apps" ON public."dish_delivery_apps" AS PERMISSIVE FOR DELETE TO "public" USING ((EXISTS ( SELECT 1
   FROM dishes
  WHERE ((dishes.id = dish_delivery_apps.dish_id) AND (dishes.user_id = auth.uid())))));

CREATE POLICY "Allow dish owners to update delivery apps" ON public."dish_delivery_apps" AS PERMISSIVE FOR UPDATE TO "public" USING ((EXISTS ( SELECT 1
   FROM dishes
  WHERE ((dishes.id = dish_delivery_apps.dish_id) AND (dishes.user_id = auth.uid())))));

CREATE POLICY "Allow public read access to dish delivery apps" ON public."dish_delivery_apps" AS PERMISSIVE FOR SELECT TO "public" USING (true);

REVOKE EXECUTE ON FUNCTION public.get_user_profile_by_id(uuid) FROM PUBLIC;

ALTER FUNCTION public.get_user_profile_by_id(uuid) SET search_path = public, pg_temp;

GRANT EXECUTE ON FUNCTION public.get_user_profile_by_id(uuid) TO anon, authenticated, service_role;

GRANT INSERT, DELETE, SELECT ON public."wishlist_items" TO anon;

GRANT INSERT, DELETE, SELECT ON public."wishlist_items" TO authenticated;

GRANT ALL ON public."wishlist_items" TO service_role;

GRANT INSERT, UPDATE, SELECT ON public."invite_codes" TO anon;

GRANT INSERT, UPDATE, SELECT ON public."invite_codes" TO authenticated;

GRANT ALL ON public."invite_codes" TO service_role;

GRANT INSERT, SELECT, UPDATE ON public."users" TO anon;

GRANT INSERT, SELECT, UPDATE ON public."users" TO authenticated;

GRANT ALL ON public."users" TO service_role;

GRANT INSERT, SELECT, DELETE, UPDATE ON public."dishes" TO anon;

GRANT INSERT, SELECT, DELETE, UPDATE ON public."dishes" TO authenticated;

GRANT ALL ON public."dishes" TO service_role;

GRANT INSERT, SELECT ON public."feedback" TO authenticated;

GRANT ALL ON public."feedback" TO service_role;

GRANT INSERT, SELECT ON public."restaurant_delivery_app_reports" TO anon;

GRANT INSERT, SELECT ON public."restaurant_delivery_app_reports" TO authenticated;

GRANT ALL ON public."restaurant_delivery_app_reports" TO service_role;

GRANT INSERT, UPDATE, SELECT ON public."restaurants" TO anon;

GRANT INSERT, UPDATE, SELECT ON public."restaurants" TO authenticated;

GRANT ALL ON public."restaurants" TO service_role;

GRANT INSERT, DELETE, UPDATE, SELECT ON public."dish_availability_channels" TO anon;

GRANT INSERT, DELETE, UPDATE, SELECT ON public."dish_availability_channels" TO authenticated;

GRANT ALL ON public."dish_availability_channels" TO service_role;

GRANT INSERT, DELETE, UPDATE, SELECT ON public."dish_delivery_apps" TO anon;

GRANT INSERT, DELETE, UPDATE, SELECT ON public."dish_delivery_apps" TO authenticated;

GRANT ALL ON public."dish_delivery_apps" TO service_role;

NOTIFY pgrst, 'reload schema';

COMMIT;
