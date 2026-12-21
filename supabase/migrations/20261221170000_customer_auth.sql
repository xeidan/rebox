-- Link public customer profiles to Supabase Auth.
ALTER TABLE public.users
ADD COLUMN IF NOT EXISTS auth_user_id uuid
REFERENCES auth.users(id) ON DELETE SET NULL;

CREATE UNIQUE INDEX IF NOT EXISTS users_auth_user_id_unique
ON public.users(auth_user_id)
WHERE auth_user_id IS NOT NULL;

CREATE INDEX IF NOT EXISTS users_email_lower_idx
ON public.users (lower(email));

-- Create a customer profile automatically after signup.
CREATE OR REPLACE FUNCTION public.handle_new_customer()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
  INSERT INTO public.users (
    auth_user_id,
    full_name,
    email,
    phone,
    role,
    verified,
    status
  )
  VALUES (
    NEW.id,
    NULLIF(trim(NEW.raw_user_meta_data ->> 'full_name'), ''),
    lower(NEW.email),
    NULLIF(trim(NEW.raw_user_meta_data ->> 'phone'), ''),
    'customer',
    false,
    'active'
  );

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created_customer
ON auth.users;

CREATE TRIGGER on_auth_user_created_customer
AFTER INSERT ON auth.users
FOR EACH ROW
EXECUTE FUNCTION public.handle_new_customer();

-- Customers can only read their own linked profile.
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Customers can read own profile"
ON public.users;

CREATE POLICY "Customers can read own profile"
ON public.users
FOR SELECT
TO authenticated
USING (auth_user_id = (SELECT auth.uid()));

-- Customers can update only permitted profile fields.
DROP POLICY IF EXISTS "Customers can update own profile"
ON public.users;

CREATE POLICY "Customers can update own profile"
ON public.users
FOR UPDATE
TO authenticated
USING (auth_user_id = (SELECT auth.uid()))
WITH CHECK (auth_user_id = (SELECT auth.uid()));

REVOKE ALL ON public.users FROM anon, authenticated;

GRANT SELECT ON public.users TO authenticated;

GRANT UPDATE (full_name, phone, avatar)
ON public.users TO authenticated;

-- The trigger runs as its owner.
REVOKE ALL ON FUNCTION public.handle_new_customer()
FROM PUBLIC, anon, authenticated;
