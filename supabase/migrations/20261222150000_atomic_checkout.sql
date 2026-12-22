BEGIN;

CREATE OR REPLACE FUNCTION public.create_checkout_order(
  p_auth_user_id uuid,
  p_idempotency_key uuid,
  p_items jsonb,
  p_recipient_name text,
  p_recipient_phone text,
  p_delivery_address text,
  p_delivery_city text,
  p_delivery_state text,
  p_delivery_notes text DEFAULT NULL
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_user_id bigint;
  v_order_id bigint;
  v_order_number text;
  v_subtotal numeric(14,2) := 0;
  v_variant record;
  v_item jsonb;
  v_quantity integer;
  v_item_count integer := 0;
  v_existing_order record;
BEGIN
  -- Validate request.
  IF p_auth_user_id IS NULL OR p_idempotency_key IS NULL THEN
    RAISE EXCEPTION 'Invalid checkout request';
  END IF;

  IF jsonb_typeof(p_items) IS DISTINCT FROM 'array'
     OR jsonb_array_length(p_items) < 1
     OR jsonb_array_length(p_items) > 20 THEN
    RAISE EXCEPTION 'Cart must contain between 1 and 20 items';
  END IF;

  IF NULLIF(btrim(p_recipient_name), '') IS NULL
     OR NULLIF(btrim(p_recipient_phone), '') IS NULL
     OR NULLIF(btrim(p_delivery_address), '') IS NULL
     OR NULLIF(btrim(p_delivery_city), '') IS NULL
     OR NULLIF(btrim(p_delivery_state), '') IS NULL THEN
    RAISE EXCEPTION 'Complete all required delivery details';
  END IF;

  -- Resolve the authenticated customer profile.
  SELECT u.id
  INTO v_user_id
  FROM public.users AS u
  WHERE u.auth_user_id = p_auth_user_id
    AND u.role = 'customer'
    AND u.status = 'active';

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Active customer profile not found';
  END IF;

  -- Return an existing order for a repeated request.
  SELECT o.id, o.order_number, o.total_amount, o.payment_status
  INTO v_existing_order
  FROM public.orders AS o
  WHERE o.user_id = v_user_id
    AND o.idempotency_key = p_idempotency_key;

  IF FOUND THEN
    RETURN jsonb_build_object(
      'order_id', v_existing_order.id,
      'order_number', v_existing_order.order_number,
      'total_amount', v_existing_order.total_amount,
      'payment_status', v_existing_order.payment_status,
      'duplicate', true
    );
  END IF;

  -- Reject duplicate variant IDs in one cart.
  IF EXISTS (
    SELECT 1
    FROM jsonb_array_elements(p_items) AS item
    GROUP BY (item->>'variant_id')
    HAVING count(*) > 1
  ) THEN
    RAISE EXCEPTION 'Duplicate cart items are not allowed';
  END IF;

  -- Validate item structure and quantities.
  FOR v_item IN
    SELECT value
    FROM jsonb_array_elements(p_items)
  LOOP
    IF NOT (v_item ? 'variant_id')
       OR NOT (v_item ? 'quantity')
       OR (v_item->>'variant_id') !~ '^[1-9][0-9]*$'
       OR (v_item->>'quantity') !~ '^[1-9][0-9]*$' THEN
      RAISE EXCEPTION 'Invalid cart item';
    END IF;

    v_quantity := (v_item->>'quantity')::integer;

    IF v_quantity > 10 THEN
      RAISE EXCEPTION 'Maximum quantity per item is 10';
    END IF;

    v_item_count := v_item_count + 1;
  END LOOP;

  -- Create the order first. The unique index protects concurrent retries.
  v_order_number :=
    'RBX-' ||
    to_char(clock_timestamp(), 'YYMMDDHH24MISS') ||
    '-' ||
    upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 6));

  INSERT INTO public.orders (
    user_id,
    order_number,
    total_amount,
    subtotal,
    delivery_fee,
    currency,
    payment_status,
    order_status,
    payment_method,
    idempotency_key,
    recipient_name,
    recipient_phone,
    delivery_address,
    delivery_city,
    delivery_state,
    delivery_notes,
    reservation_expires_at,
    created_at,
    updated_at
  )
  VALUES (
    v_user_id,
    v_order_number,
    0,
    0,
    0,
    'NGN',
    'pending',
    'pending_payment',
    'paystack',
    p_idempotency_key,
    btrim(p_recipient_name),
    btrim(p_recipient_phone),
    btrim(p_delivery_address),
    btrim(p_delivery_city),
    btrim(p_delivery_state),
    NULLIF(btrim(COALESCE(p_delivery_notes, '')), ''),
    now() + interval '30 minutes',
    now(),
    now()
  )
  ON CONFLICT (user_id, idempotency_key)
    WHERE idempotency_key IS NOT NULL
  DO NOTHING
  RETURNING id INTO v_order_id;

  -- Another request may have created the same order concurrently.
  IF v_order_id IS NULL THEN
    SELECT o.id, o.order_number, o.total_amount, o.payment_status
    INTO v_existing_order
    FROM public.orders AS o
    WHERE o.user_id = v_user_id
      AND o.idempotency_key = p_idempotency_key;

    IF NOT FOUND THEN
      RAISE EXCEPTION 'Could not resolve duplicate checkout request';
    END IF;

    RETURN jsonb_build_object(
      'order_id', v_existing_order.id,
      'order_number', v_existing_order.order_number,
      'total_amount', v_existing_order.total_amount,
      'payment_status', v_existing_order.payment_status,
      'duplicate', true
    );
  END IF;

  -- Process variants in a stable order to reduce deadlock risk.
  FOR v_variant IN
    SELECT
      pv.id AS variant_id,
      pv.product_id,
      pv.price,
      pv.stock,
      pv.storage,
      pv.colour,
      pv.condition,
      pv.image,
      pv.sku,
      p.title,
      p.brand,
      p.slug,
      (item.value->>'quantity')::integer AS quantity
    FROM jsonb_array_elements(p_items) AS item
    JOIN public.product_variants AS pv
      ON pv.id = (item.value->>'variant_id')::bigint
    JOIN public.products AS p
      ON p.id = pv.product_id
    ORDER BY pv.id
    FOR UPDATE OF pv
  LOOP
    IF v_variant.title IS NULL
       OR v_variant.slug IS NULL
       OR v_variant.price IS NULL
       OR v_variant.price <= 0 THEN
      RAISE EXCEPTION 'Product is not available for purchase';
    END IF;

    IF NOT EXISTS (
      SELECT 1
      FROM public.products AS p
      WHERE p.id = v_variant.product_id
        AND p.status = 'active'
    ) THEN
      RAISE EXCEPTION 'A product in your cart is no longer available';
    END IF;

    IF v_variant.stock < v_variant.quantity THEN
      RAISE EXCEPTION 'Insufficient stock for %', v_variant.title;
    END IF;

    -- Reserve stock atomically.
    UPDATE public.product_variants
    SET stock = stock - v_variant.quantity
    WHERE id = v_variant.variant_id
      AND stock >= v_variant.quantity;

    IF NOT FOUND THEN
      RAISE EXCEPTION 'Stock changed. Please refresh your cart';
    END IF;

    INSERT INTO public.order_items (
      order_id,
      product_variant_id,
      quantity,
      unit_price,
      subtotal,
      product_title,
      product_brand,
      product_slug,
      product_image,
      variant_storage,
      variant_colour,
      variant_condition,
      sku
    )
    VALUES (
      v_order_id,
      v_variant.variant_id,
      v_variant.quantity,
      v_variant.price,
      v_variant.price * v_variant.quantity,
      v_variant.title,
      v_variant.brand,
      v_variant.slug,
      v_variant.image,
      v_variant.storage,
      v_variant.colour,
      v_variant.condition,
      v_variant.sku
    );

    v_subtotal := v_subtotal +
      (v_variant.price * v_variant.quantity);
  END LOOP;

  -- Every requested item must have matched an active catalogue entry.
  IF (
    SELECT count(*)
    FROM public.order_items
    WHERE order_id = v_order_id
  ) <> v_item_count THEN
    RAISE EXCEPTION 'One or more products are no longer available';
  END IF;

  UPDATE public.orders
  SET subtotal = v_subtotal,
      total_amount = v_subtotal,
      updated_at = now()
  WHERE id = v_order_id;

  RETURN jsonb_build_object(
    'order_id', v_order_id,
    'order_number', v_order_number,
    'subtotal', v_subtotal,
    'delivery_fee', 0,
    'total_amount', v_subtotal,
    'currency', 'NGN',
    'payment_status', 'pending',
    'reservation_expires_at', now() + interval '30 minutes',
    'duplicate', false
  );
END;
$$;

REVOKE ALL ON FUNCTION public.create_checkout_order(
  uuid, uuid, jsonb, text, text, text, text, text, text
) FROM PUBLIC, anon, authenticated;

GRANT EXECUTE ON FUNCTION public.create_checkout_order(
  uuid, uuid, jsonb, text, text, text, text, text, text
) TO service_role;

COMMIT;
