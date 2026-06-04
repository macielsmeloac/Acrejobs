
REVOKE EXECUTE ON FUNCTION public.tg_notify_nova_mensagem() FROM anon, authenticated, public;
REVOKE EXECUTE ON FUNCTION public.tg_notify_nova_candidatura() FROM anon, authenticated, public;
REVOKE EXECUTE ON FUNCTION public.tg_notify_candidatura_status() FROM anon, authenticated, public;
REVOKE EXECUTE ON FUNCTION public.tg_set_updated_at() FROM anon, authenticated, public;
REVOKE EXECUTE ON FUNCTION public.handle_new_user() FROM anon, authenticated, public;
