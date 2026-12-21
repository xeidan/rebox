-- New customers only: create profiles from first and last name metadata.
-- Existing users, admin accounts and order history remain untouched.

CREATE OR REPLACE FUNCTION public.handle_new_customer()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  customer_name text;
BEGIN
  customer_name := trim(
    concat_ws(
      ' ',
      NULLIF(trim(NEW.raw_user_meta_data ->> 'first_name'), ''),
      NULLIF(trim(NEW.raw_user_meta_data ->> 'last_name'), '')
    )
  );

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
    NULLIF(customer_name, ''),
    lower(NEW.email),
    NULL,
    'customer',
    false,
    'active'
  );

  RETURN NEW;
END;
$$;
