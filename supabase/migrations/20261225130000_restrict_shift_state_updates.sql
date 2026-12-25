-- Remove direct application status updates: all selection changes go through the locked RPC.
DROP POLICY IF EXISTS "Shift owners can update application status" ON public.candidaturas;
REVOKE UPDATE ON public.candidaturas FROM authenticated, anon;

-- Owners may cancel/update the state of their own shift, but only the status field
-- is directly writable by browser clients. The acceptance RPC runs as SECURITY DEFINER.
REVOKE UPDATE ON public.plantoes FROM authenticated, anon;
GRANT UPDATE (status) ON public.plantoes TO authenticated;

DROP POLICY IF EXISTS "Usuários podem criar seus plantões" ON public.plantoes;
CREATE POLICY "Users can create an available own shift"
ON public.plantoes
FOR INSERT
TO authenticated
WITH CHECK (
  auth.uid() = user_id
  AND status = 'disponivel'
  AND substituto_id IS NULL
);

DROP POLICY IF EXISTS "Donos podem atualizar seus plantões" ON public.plantoes;
CREATE POLICY "Owners can cancel own shifts"
ON public.plantoes
FOR UPDATE
TO authenticated
USING (auth.uid() = user_id)
WITH CHECK (
  auth.uid() = user_id
  AND status = 'cancelado'
);
