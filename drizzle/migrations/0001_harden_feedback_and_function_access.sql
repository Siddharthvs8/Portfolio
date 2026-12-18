REVOKE EXECUTE ON FUNCTION public.has_role(uuid,public.app_role) FROM anon; REVOKE ALL ON FUNCTION public.portfolio_user_setup() FROM PUBLIC,anon,authenticated;
REVOKE ALL ON public.public_feedback FROM anon,authenticated;
CREATE FUNCTION public.list_public_feedback() RETURNS TABLE(id uuid,name text,organization text,message text) LANGUAGE sql STABLE SECURITY DEFINER SET search_path=public AS $$ SELECT id,name,organization,message FROM public.submissions WHERE kind='feedback' AND consent=true AND status='approved' ORDER BY created_at DESC LIMIT 30; $$;
REVOKE ALL ON FUNCTION public.list_public_feedback() FROM PUBLIC; GRANT EXECUTE ON FUNCTION public.list_public_feedback() TO anon,authenticated;
ALTER VIEW public.public_feedback SET (security_invoker=true);