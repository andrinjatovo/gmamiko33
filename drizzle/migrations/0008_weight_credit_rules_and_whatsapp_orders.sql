ALTER TABLE public.student_accounts
  ADD COLUMN weight_estimation_searches integer NOT NULL DEFAULT 0;

ALTER TABLE public.payment_requests
  ADD COLUMN reference text;

UPDATE public.payment_requests
SET reference = 'CMD-' || upper(substr(replace(id::text, '-', ''), 1, 10))
WHERE reference IS NULL;

CREATE UNIQUE INDEX payment_requests_reference_unique
  ON public.payment_requests (reference);

ALTER TABLE public.credit_transactions
  ADD COLUMN operation_key text;

CREATE UNIQUE INDEX credit_transactions_operation_key_unique
  ON public.credit_transactions (operation_key)
  WHERE operation_key IS NOT NULL;

CREATE OR REPLACE FUNCTION public.settle_weight_search(
  p_student text,
  p_user_id uuid,
  p_operation_key text,
  p_has_real boolean,
  p_has_useful boolean
)
RETURNS text
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $function$
DECLARE
  acc public.student_accounts%ROWTYPE;
  next_count integer;
  charged boolean := false;
BEGIN
  IF length(trim(p_operation_key)) < 8 THEN
    RAISE EXCEPTION 'Operation key required';
  END IF;

  INSERT INTO public.student_accounts (student_name)
  VALUES (p_student)
  ON CONFLICT (student_name) DO NOTHING;

  SELECT * INTO acc
  FROM public.student_accounts
  WHERE student_name = p_student
  FOR UPDATE;

  IF EXISTS (
    SELECT 1 FROM public.credit_transactions
    WHERE operation_key = p_operation_key
  ) THEN
    RETURN 'duplicate';
  END IF;

  IF EXISTS (
    SELECT 1 FROM public.student_profiles
    WHERE display_name = p_student AND blocked = true
  ) THEN
    RAISE EXCEPTION 'Voasakana ity kaonty ity (kaonty maromaro amin''ny finday iray).';
  END IF;

  IF NOT p_has_useful THEN
    INSERT INTO public.credit_transactions (student_name, user_id, credits, operation, operation_key)
    VALUES (p_student, p_user_id, 0, 'weight_search', p_operation_key);
    RETURN 'none';
  END IF;

  IF p_has_real THEN
    IF acc.credits_messages <= 0 THEN
      RETURN 'blocked';
    END IF;
    UPDATE public.student_accounts
    SET credits_messages = credits_messages - 1
    WHERE id = acc.id;
    charged := true;
  ELSE
    next_count := acc.weight_estimation_searches + 1;
    IF next_count % 3 = 0 THEN
      IF acc.credits_messages <= 0 THEN
        RETURN 'blocked';
      END IF;
      charged := true;
    END IF;
    UPDATE public.student_accounts
    SET weight_estimation_searches = next_count,
        credits_messages = credits_messages - CASE WHEN charged THEN 1 ELSE 0 END
    WHERE id = acc.id;
  END IF;

  INSERT INTO public.credit_transactions (student_name, user_id, credits, operation, operation_key)
  VALUES (p_student, p_user_id, CASE WHEN charged THEN -1 ELSE 0 END, 'weight_search', p_operation_key);

  RETURN CASE WHEN charged THEN 'credit' ELSE 'free_estimate' END;
END;
$function$;

REVOKE ALL ON FUNCTION public.settle_weight_search(text, uuid, text, boolean, boolean) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.settle_weight_search(text, uuid, text, boolean, boolean) TO service_role;

CREATE OR REPLACE FUNCTION public.review_payment_request_atomic(
  p_id uuid,
  p_decision text,
  p_note text
)
RETURNS text
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $function$
DECLARE
  req public.payment_requests%ROWTYPE;
  acc public.student_accounts%ROWTYPE;
BEGIN
  IF p_decision NOT IN ('approved', 'rejected') THEN
    RAISE EXCEPTION 'Invalid payment decision';
  END IF;

  SELECT * INTO req
  FROM public.payment_requests
  WHERE id = p_id
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Tsy hita ilay fangatahana.';
  END IF;
  IF req.status <> 'pending' THEN
    RAISE EXCEPTION 'Efa voadinika io fangatahana io.';
  END IF;

  UPDATE public.payment_requests
  SET status = p_decision,
      admin_note = p_note,
      reviewed_at = now()
  WHERE id = req.id;

  INSERT INTO public.student_accounts (student_name)
  VALUES (req.student_name)
  ON CONFLICT (student_name) DO NOTHING;

  SELECT * INTO acc
  FROM public.student_accounts
  WHERE student_name = req.student_name
  FOR UPDATE;

  IF p_decision = 'approved' THEN
    UPDATE public.student_accounts
    SET credits_messages = credits_messages + req.messages,
        statut_paiement = 'approved'
    WHERE id = acc.id;

    INSERT INTO public.credit_transactions (
      student_name, user_id, credits, operation, operation_key
    )
    VALUES (
      req.student_name,
      (SELECT user_id FROM public.student_profiles WHERE display_name = req.student_name LIMIT 1),
      req.messages,
      'purchase',
      'payment:' || req.id::text
    );
  ELSE
    UPDATE public.student_accounts
    SET statut_paiement = 'rejected'
    WHERE id = acc.id;
  END IF;

  RETURN p_decision;
END;
$function$;

REVOKE ALL ON FUNCTION public.review_payment_request_atomic(uuid, text, text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.review_payment_request_atomic(uuid, text, text) TO service_role;