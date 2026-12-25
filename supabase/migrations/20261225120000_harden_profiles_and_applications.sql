-- Protect private doctor account/payment fields while exposing only a minimal marketplace profile.
DROP POLICY IF EXISTS "Usuários podem ver todos os perfis" ON public.profiles;
DROP POLICY IF EXISTS "Usuários podem criar seu próprio perfil" ON public.profiles;
DROP POLICY IF EXISTS "Usuários podem atualizar seu próprio perfil" ON public.profiles;

CREATE POLICY "Users can view own private profile"
ON public.profiles
FOR SELECT
TO authenticated
USING (auth.uid() = user_id);

CREATE POLICY "Users can update own editable profile fields"
ON public.profiles
FOR UPDATE
TO authenticated
USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id);

-- Auth trigger owns profile creation. Clients must not insert profiles or change
-- phone-verification/payment columns.
REVOKE INSERT, UPDATE, DELETE ON public.profiles FROM authenticated, anon;
GRANT UPDATE (nome, telefone, localizacao, hospital)
ON public.profiles TO authenticated;

-- Public marketplace data is intentionally limited to contact/profile fields.
CREATE OR REPLACE VIEW public.public_profiles
WITH (security_barrier = true)
AS
SELECT user_id, nome, telefone, localizacao, hospital
FROM public.profiles;

REVOKE ALL ON public.public_profiles FROM PUBLIC, anon;
GRANT SELECT ON public.public_profiles TO authenticated;

-- Populate profiles from signup metadata in the trusted auth trigger. This also
-- prevents the client from trying to INSERT a second row after the trigger.
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (user_id, nome, telefone, localizacao, hospital)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data ->> 'nome', ''),
    COALESCE(NEW.raw_user_meta_data ->> 'telefone', ''),
    COALESCE(NEW.raw_user_meta_data ->> 'localizacao', ''),
    COALESCE(NEW.raw_user_meta_data ->> 'hospital', '')
  )
  ON CONFLICT (user_id) DO NOTHING;
  RETURN NEW;
END;
$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_new_user();

-- Explicit column privileges preserve the private/payment boundary.
GRANT SELECT ON public.profiles TO authenticated;
GRANT SELECT ON public.plantoes, public.candidaturas TO authenticated;

-- A user may apply only to an available future shift they do not own and must
-- explicitly accept the terms. The foreign key alone does not enforce tenant ownership.
DROP POLICY IF EXISTS "Usuários podem criar candidaturas" ON public.candidaturas;
CREATE POLICY "Users can apply to available shifts"
ON public.candidaturas
FOR INSERT
TO authenticated
WITH CHECK (
  auth.uid() = candidato_id
  AND candidato_id <> (
    SELECT p.user_id FROM public.plantoes p WHERE p.id = plantao_id
  )
  AND termos_aceitos = true
  AND status = 'pendente'
  AND EXISTS (
    SELECT 1
    FROM public.plantoes p
    WHERE p.id = plantao_id
      AND p.status = 'disponivel'
      AND p.data_plantao >= CURRENT_DATE
      AND p.user_id <> auth.uid()
  )
);

-- Owners may only update the status column through the policies; identity,
-- ownership and terms fields cannot be rewritten from the client.
DROP POLICY IF EXISTS "Donos do plantão podem atualizar candidaturas" ON public.candidaturas;
CREATE POLICY "Shift owners can update application status"
ON public.candidaturas
FOR UPDATE
TO authenticated
USING (
  plantao_id IN (SELECT id FROM public.plantoes WHERE user_id = auth.uid())
)
WITH CHECK (
  plantao_id IN (SELECT id FROM public.plantoes WHERE user_id = auth.uid())
);

REVOKE UPDATE ON public.candidaturas FROM authenticated, anon;
GRANT UPDATE (status) ON public.candidaturas TO authenticated;

-- Accepting an application, rejecting the remaining ones and reserving the
-- shift is one transaction and locks the shift row to prevent double booking.
CREATE OR REPLACE FUNCTION public.aceitar_candidatura(
  p_candidatura_id UUID,
  p_plantao_id UUID,
  p_candidato_id UUID
)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_plantao public.plantoes%ROWTYPE;
  v_candidatura public.candidaturas%ROWTYPE;
BEGIN
  IF auth.uid() IS NULL THEN
    RAISE EXCEPTION 'Autenticação obrigatória.';
  END IF;

  SELECT * INTO v_plantao
  FROM public.plantoes
  WHERE id = p_plantao_id
  FOR UPDATE;

  IF NOT FOUND OR v_plantao.user_id <> auth.uid() THEN
    RAISE EXCEPTION 'Plantão não encontrado ou sem permissão.';
  END IF;
  IF v_plantao.status <> 'disponivel' OR v_plantao.data_plantao < CURRENT_DATE THEN
    RAISE EXCEPTION 'Este plantão não está mais disponível.';
  END IF;
  IF p_candidato_id = auth.uid() THEN
    RAISE EXCEPTION 'Você não pode aceitar sua própria candidatura.';
  END IF;

  SELECT * INTO v_candidatura
  FROM public.candidaturas
  WHERE id = p_candidatura_id
    AND plantao_id = p_plantao_id
    AND candidato_id = p_candidato_id
    AND termos_aceitos = true
    AND status = 'pendente';

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Candidatura não encontrada ou inválida.';
  END IF;

  UPDATE public.candidaturas
  SET status = CASE WHEN id = p_candidatura_id THEN 'aceito' ELSE 'rejeitado' END
  WHERE plantao_id = p_plantao_id
    AND status = 'pendente';

  UPDATE public.plantoes
  SET status = 'reservado',
      substituto_id = p_candidato_id,
      updated_at = now()
  WHERE id = p_plantao_id;
END;
$$;

REVOKE ALL ON FUNCTION public.aceitar_candidatura(UUID, UUID, UUID) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.aceitar_candidatura(UUID, UUID, UUID) TO authenticated;
