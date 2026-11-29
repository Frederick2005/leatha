-- Already applied to production.
ALTER FUNCTION public.is_username_blocked(text) SET search_path = public;
ALTER FUNCTION public.rating_param(text) SET search_path = public;
ALTER FUNCTION public.rating_lis_weight(text) SET search_path = public;
ALTER FUNCTION public.rating_dqi_weight(text) SET search_path = public;
