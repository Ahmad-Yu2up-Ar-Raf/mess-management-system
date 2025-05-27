CREATE TYPE "public"."gender" AS ENUM('male', 'female');--> statement-breakpoint
CREATE TYPE "public"."mess_type" AS ENUM('male', 'female', 'mixture');--> statement-breakpoint
CREATE TYPE "public"."role" AS ENUM('supervisor', 'operator', 'engineer', 'mechanic', 'technician', 'driver');--> statement-breakpoint
CREATE TYPE "public"."status" AS ENUM('active', 'not-active');--> statement-breakpoint
ALTER TABLE "beds" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE "employes" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE "mess" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE "rooms" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE "profiles" DROP CONSTRAINT "profiles_id_fkey";
--> statement-breakpoint
ALTER TABLE "employes" ALTER COLUMN "id" SET MAXVALUE 9223372036854776000;--> statement-breakpoint
ALTER TABLE "employes" ALTER COLUMN "gender" SET DEFAULT 'male'::"public"."gender";--> statement-breakpoint
ALTER TABLE "employes" ALTER COLUMN "gender" SET DATA TYPE "public"."gender" USING "gender"::"public"."gender";--> statement-breakpoint
ALTER TABLE "employes" ALTER COLUMN "gender" SET NOT NULL;--> statement-breakpoint
ALTER TABLE "employes" ALTER COLUMN "role" SET DEFAULT 'engineer'::"public"."role";--> statement-breakpoint
ALTER TABLE "employes" ALTER COLUMN "role" SET DATA TYPE "public"."role" USING "role"::"public"."role";--> statement-breakpoint
ALTER TABLE "employes" ALTER COLUMN "role" SET NOT NULL;--> statement-breakpoint
ALTER TABLE "employes" ALTER COLUMN "status" SET DEFAULT 'active'::"public"."status";--> statement-breakpoint
ALTER TABLE "employes" ALTER COLUMN "status" SET DATA TYPE "public"."status" USING "status"::"public"."status";--> statement-breakpoint
ALTER TABLE "employes" ALTER COLUMN "status" SET NOT NULL;--> statement-breakpoint
ALTER TABLE "beds" ALTER COLUMN "id" SET MAXVALUE 9223372036854776000;--> statement-breakpoint
ALTER TABLE "beds" ALTER COLUMN "status" SET DEFAULT 'active'::"public"."status";--> statement-breakpoint
ALTER TABLE "beds" ALTER COLUMN "status" SET DATA TYPE "public"."status" USING "status"::"public"."status";--> statement-breakpoint
ALTER TABLE "beds" ALTER COLUMN "status" SET NOT NULL;--> statement-breakpoint
ALTER TABLE "mess" ALTER COLUMN "id" SET MAXVALUE 9223372036854776000;--> statement-breakpoint
ALTER TABLE "mess" ALTER COLUMN "type" SET DEFAULT 'mixture'::"public"."mess_type";--> statement-breakpoint
ALTER TABLE "mess" ALTER COLUMN "type" SET DATA TYPE "public"."mess_type" USING "type"::"public"."mess_type";--> statement-breakpoint
ALTER TABLE "mess" ALTER COLUMN "type" SET NOT NULL;--> statement-breakpoint
ALTER TABLE "mess" ALTER COLUMN "status" SET DEFAULT 'active'::"public"."status";--> statement-breakpoint
ALTER TABLE "mess" ALTER COLUMN "status" SET DATA TYPE "public"."status" USING "status"::"public"."status";--> statement-breakpoint
ALTER TABLE "mess" ALTER COLUMN "status" SET NOT NULL;--> statement-breakpoint
ALTER TABLE "rooms" ALTER COLUMN "id" SET MAXVALUE 9223372036854776000;--> statement-breakpoint
ALTER TABLE "rooms" ALTER COLUMN "status" SET DEFAULT 'active'::"public"."status";--> statement-breakpoint
ALTER TABLE "rooms" ALTER COLUMN "status" SET DATA TYPE "public"."status" USING "status"::"public"."status";--> statement-breakpoint
ALTER TABLE "rooms" ALTER COLUMN "status" SET NOT NULL;--> statement-breakpoint
ALTER TABLE "profiles" ADD COLUMN "created_at" timestamp with time zone DEFAULT (now() AT TIME ZONE 'utc'::text) NOT NULL;--> statement-breakpoint
ALTER TABLE "rooms" DROP COLUMN "type";--> statement-breakpoint
CREATE POLICY "Enable users to view their own data only" ON "employes" AS PERMISSIVE FOR SELECT TO "authenticated" USING (auth.uid() = user_id);--> statement-breakpoint
CREATE POLICY "Enable users to insert their own data" ON "employes" AS PERMISSIVE FOR INSERT TO "authenticated" WITH CHECK (auth.uid() = user_id);--> statement-breakpoint
CREATE POLICY "Enable users to update their own data" ON "employes" AS PERMISSIVE FOR UPDATE TO "authenticated" USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);--> statement-breakpoint
CREATE POLICY "Enable users to delete their own data" ON "employes" AS PERMISSIVE FOR DELETE TO "authenticated" USING (auth.uid() = user_id);--> statement-breakpoint
CREATE POLICY "Enable users to view their own data only" ON "beds" AS PERMISSIVE FOR SELECT TO "authenticated" USING ((( SELECT auth.uid() AS uid) = user_id));--> statement-breakpoint
CREATE POLICY "Enable insert for authenticated users only" ON "beds" AS PERMISSIVE FOR INSERT TO "authenticated";--> statement-breakpoint
CREATE POLICY "Enable delete for users based on user_id" ON "beds" AS PERMISSIVE FOR DELETE TO public;--> statement-breakpoint
CREATE POLICY "Enable insert for users based on user_id" ON "beds" AS PERMISSIVE FOR INSERT TO public;--> statement-breakpoint
CREATE POLICY "Enable update for users based on user_id" ON "beds" AS PERMISSIVE FOR UPDATE TO public;--> statement-breakpoint
CREATE POLICY "Enable insert for authenticated users only" ON "mess" AS PERMISSIVE FOR INSERT TO "authenticated" WITH CHECK (true);--> statement-breakpoint
CREATE POLICY "Enable delete for users based on user_id" ON "mess" AS PERMISSIVE FOR DELETE TO public;--> statement-breakpoint
CREATE POLICY "Enable insert for users based on user_id" ON "mess" AS PERMISSIVE FOR INSERT TO public;--> statement-breakpoint
CREATE POLICY "Enable users to view their own data only" ON "mess" AS PERMISSIVE FOR SELECT TO "authenticated";--> statement-breakpoint
CREATE POLICY "Enable update for users based on email" ON "mess" AS PERMISSIVE FOR UPDATE TO public;--> statement-breakpoint
CREATE POLICY "Enable users to view their own data only" ON "rooms" AS PERMISSIVE FOR SELECT TO "authenticated" USING ((( SELECT auth.uid() AS uid) = user_id));--> statement-breakpoint
CREATE POLICY "Enable insert for users based on user_id" ON "rooms" AS PERMISSIVE FOR INSERT TO public;--> statement-breakpoint
CREATE POLICY "Enable update for users based on email" ON "rooms" AS PERMISSIVE FOR UPDATE TO public;--> statement-breakpoint
CREATE POLICY "Enable insert for authenticated users only" ON "rooms" AS PERMISSIVE FOR INSERT TO "authenticated";--> statement-breakpoint
CREATE POLICY "Enable delete for users based on user_id" ON "rooms" AS PERMISSIVE FOR DELETE TO public;--> statement-breakpoint
ALTER POLICY "Enable users to view their own data only" ON "profiles" TO authenticated USING ((( SELECT auth.uid() AS uid) = id));--> statement-breakpoint
ALTER POLICY "Users can insert their own profile." ON "profiles" TO public WITH CHECK ((auth.uid() = id));