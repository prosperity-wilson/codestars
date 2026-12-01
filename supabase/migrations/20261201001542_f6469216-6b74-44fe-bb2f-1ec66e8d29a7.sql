ALTER TABLE public.financial_aid_applications
 ADD COLUMN phone text,
 ADD COLUMN county text,
 ADD COLUMN selected_course_slugs text[],
 ADD COLUMN requested_assistance_percent integer,
 ADD COLUMN total_course_fees_lrd numeric,
 ADD COLUMN estimated_payment_lrd numeric;

CREATE FUNCTION public.validate_school_aid_request() RETURNS trigger LANGUAGE plpgsql SET search_path=public AS $$
DECLARE allowed text[] := ARRAY['graphic-design','web-development','python-introduction','python-oop','git-github','bash-terminal','wifi-auditing','ai-prompting']; course_count integer;
BEGIN
 IF TG_OP='UPDATE' THEN
  IF ROW(NEW.selected_course_slugs,NEW.requested_assistance_percent,NEW.total_course_fees_lrd,NEW.estimated_payment_lrd,NEW.amount_requested_lrd) IS DISTINCT FROM ROW(OLD.selected_course_slugs,OLD.requested_assistance_percent,OLD.total_course_fees_lrd,OLD.estimated_payment_lrd,OLD.amount_requested_lrd) THEN
   RAISE EXCEPTION 'Original assistance request values cannot be changed; adjust the final award instead';
  END IF;
  RETURN NEW;
 END IF;
 course_count := cardinality(NEW.selected_course_slugs);
 IF NEW.selected_course_slugs IS NULL OR course_count < 1 OR course_count > 8 OR array_ndims(NEW.selected_course_slugs) <> 1 OR array_position(NEW.selected_course_slugs,NULL) IS NOT NULL OR NOT NEW.selected_course_slugs <@ allowed OR course_count <> (SELECT count(DISTINCT s) FROM unnest(NEW.selected_course_slugs) s) THEN
  RAISE EXCEPTION 'Select one or more distinct official courses';
 END IF;
 IF NEW.requested_assistance_percent IS NULL OR NEW.requested_assistance_percent NOT IN (20,50,80,100) THEN RAISE EXCEPTION 'Choose 20, 50, 80 or 100 percent assistance'; END IF;
 IF NEW.full_name IS NULL OR length(trim(NEW.full_name)) NOT BETWEEN 1 AND 200 OR NEW.email IS NULL OR length(NEW.email)>200 OR NEW.email !~ '^[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]+$' OR NEW.phone IS NULL OR length(trim(NEW.phone)) NOT BETWEEN 1 AND 200 OR NEW.household_situation IS NULL OR length(trim(NEW.household_situation)) NOT BETWEEN 1 AND 5000 OR length(trim(NEW.essay)) NOT BETWEEN 1 AND 5000 THEN RAISE EXCEPTION 'Complete the required personal and financial information'; END IF;
 IF cardinality(NEW.document_paths)>5 OR EXISTS(SELECT 1 FROM unnest(NEW.document_paths) p WHERE p IS NULL OR p !~ '^incoming/[a-f0-9-]{36}/[^/]+\.(pdf|jpg|jpeg|png)$' OR p LIKE '%..%') THEN RAISE EXCEPTION 'Invalid supporting document paths'; END IF;
 -- Authoritative approved participation fee: LRD 500 per official course.
 NEW.total_course_fees_lrd := course_count * 500;
 NEW.amount_requested_lrd := NEW.total_course_fees_lrd * NEW.requested_assistance_percent / 100;
 NEW.estimated_payment_lrd := NEW.total_course_fees_lrd - NEW.amount_requested_lrd;
 RETURN NEW;
END $$;
REVOKE ALL ON FUNCTION public.validate_school_aid_request() FROM PUBLIC,anon,authenticated;
CREATE TRIGGER validate_school_aid_request BEFORE INSERT OR UPDATE ON public.financial_aid_applications FOR EACH ROW EXECUTE FUNCTION public.validate_school_aid_request();