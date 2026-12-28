# Documentos legais — AzeiteRacing

Checklist de documentos e páginas legais recomendados para o site, considerando o que a plataforma coleta hoje e os recursos planejados (saves, multiplayer, cooperativo e ligas).

> Este documento é um guia interno de planejamento e não substitui revisão jurídica especializada.

## Obrigatórios/recomendados para já (MVP)

### 1. Termos de Uso (`/termos`)

- O que é a plataforma e quem pode usar
- Regras de conta: veracidade dos dados, responsabilidade pela senha, maioridade/idade mínima
- Uso aceitável: proibição de fraude, abuso, tentativa de invasão etc.
- Saves: propriedade, armazenamento, perda de dados, exclusão
- Disponibilidade e manutenção do serviço
- Suspensão/encerramento de conta
- Propriedade intelectual: marca, código, conteúdo
- Limitação de responsabilidade
- Alterações dos termos, lei aplicável e foro

### 2. Política de Privacidade (`/privacidade`) — LGPD

- Quem é o controlador dos dados
- Quais dados são coletados: nome, e-mail, hash da senha, sessão, logs/IP
- Para que são usados e qual a base legal
- Cookies e armazenamento local
- Compartilhamento com terceiros: hospedagem (Vercel), banco de dados, logs
- Transferência internacional de dados, se houver
- Por quanto tempo os dados ficam armazenados
- Direitos do titular: acesso, correção, exclusão, portabilidade etc.
- Como exercer os direitos
- Canal de contato/privacidade (e encarregado/DPO, quando aplicável)
- Medidas de segurança e resposta a incidentes

### 3. Política de Cookies (`/cookies`) — ou seção dentro da Privacidade

Hoje o site usa:

- Cookie essencial `ar_session` — mantém o login, dura 30 dias, `httpOnly`
- `localStorage` — tema claro/escuro e preferência de consentimento de cookies

Como só há cookies essenciais, não é necessário banner de consentimento para eles. Se forem adicionados analytics, anúncios ou pixels, será necessário banner com opção de aceitar/recusar e a política detalhada.

### 4. Página/canal de contato de privacidade

Pode ser uma seção na Política de Privacidade, mas precisa ter um e-mail ou canal claro para o usuário pedir exclusão/correção dos dados.

## Quando forem adicionadas novas funções

### 5. Regras de Conduta / Moderação

Quando tiver multiplayer, cooperativo, ligas, nomes de equipe, chat ou conteúdo de usuário.

### 6. Regulamento de Ligas e Competições

Quando existirem ligas oficiais, rankings ou premiações.

### 7. Termos de Pagamento e Política de Reembolso

Se um dia vender assinatura, moedas ou qualquer produto. No Brasil, compras online precisam observar o direito de arrependimento de 7 dias do CDC.

### 8. Política de Menores / Idade Mínima

Pode estar dentro dos Termos e da Privacidade. Se permitir menores de 12 anos, precisa de tratamento específico de consentimento parental pela LGPD.

### 9. Política de Acessibilidade

Não é obrigatória para um MVP, mas é boa prática.

### 10. Política de Segurança / Plano de Incidentes

Documento interno; não precisa ficar público.

## Resumo do mínimo para lançar

- `/termos` — Termos de Uso
- `/privacidade` — Política de Privacidade
- `/cookies` — Política de Cookies
- Links para os três no rodapé da landing, login e cadastro
- No cadastro: “Ao criar sua conta, você concorda com os Termos de Uso e a Política de Privacidade.”
