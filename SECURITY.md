# Shift-Sure / PlantaHoje — Security baseline

## Dados e risco
O produto pode armazenar nome, telefone, localização, hospital e informações sobre plantões e candidaturas. Esses dados podem ser sensíveis no contexto profissional; limite a exposição ao necessário para uma candidatura válida.

## Controles adicionados ao repositório
- Perfil privado mantém payment_confirmed, payment_date e telefone_verificado acessíveis somente ao dono.
- View public_profiles expõe apenas nome, telefone, localização e hospital para o fluxo de marketplace.
- Perfil é criado pelo trigger de auth.users, eliminando o INSERT duplicado do cliente.
- Candidaturas exigem aceite explícito dos termos, plantão futuro e estado disponível.
- Função aceitar_candidatura usa lock transacional para aceitar uma pessoa, rejeitar as demais e reservar o plantão numa operação.
- O cliente não pode mais alterar diretamente pagamento/verificação ou marcar uma candidatura como aceita.

## Rollout pendente
- Aplicar as migrações 20261225120000_harden_profiles_and_applications.sql e 20261225130000_restrict_shift_state_updates.sql em staging, testar concorrência e somente depois promover para produção.
- O estado de pagamento ainda exige integração confiável com provedor/operador server-side; o frontend não deve confirmar pagamento.
- Definir políticas de retenção, suporte para exclusão/exportação de dados e validação de identidade profissional adequada ao escopo real do produto.
- Não anuncie o produto como serviço clínico ou como verificador de credenciais médicas sem implementar e validar esses processos.

Não se afirma conformidade legal nem ausência de vulnerabilidades.
