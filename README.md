# 🏁 AzeiteRacing — F1 Manager Simulator

Simulador de gerenciamento de Fórmula 1 feito em **Next.js 16**, **React 19**, **Tailwind CSS 4** e **PostgreSQL (Drizzle ORM)**.

Gerencie equipes e pilotos, monte o calendário, treine, classifique e acompanhe corridas simuladas em tempo real — com narração, mapa da pista, safety car, bandeira vermelha, estratégia de pneus, clima e campeonato.

## ✨ Funcionalidades

- **Dashboard** — próximo evento, últimas corridas, leaderboard e próximas etapas.
- **Simulação de fim de semana** — FP1/FP2/FP3, classificação, corrida e formato sprint (FP1, SQ, SPRINT, Q, RACE).
- **Motor de corrida** (`src/engine/`) — simulação em tempo real com:
  - Habilidades dos pilotos (classificação, corrida, consistência, chuva, pneus, ultrapassagem, experiência, controle)
  - Desempenho do carro (potência, aerodinâmica, chassi, confiabilidade) e eficiência de pit stop
  - Pneus (SOFT, MEDIUM, HARD, INTER, WET), desgaste, temperatura e regra de dois compostos
  - Clima dinâmico, safety car, VSC, bandeira vermelha, incidentes, colisões, punições e quebras
  - Narração dos eventos em tempo real
- **Calendário e temporada** — criação de temporadas, 23 circuitos reais com traçados, voltas e recordes.
- **Campeonatos** — classificação de pilotos e construtores, histórico, vitórias, pódios, poles, voltas rápidas e DNFs.
- **Admin** — CRUD de equipes, pilotos, circuitos, etapas e ajustes finos da simulação.
- **Recursos extras** — gráficos, mapa interativo da pista (`RaceCanvas`, `TrackMap`), salvamento automático de sessões ao vivo no banco.

## 🧱 Stack

| Camada | Tecnologia |
|---|---|
| Framework | Next.js 16 (App Router) |
| UI | React 19 + Tailwind CSS 4 |
| Banco | PostgreSQL + Drizzle ORM |
| Linguagem | TypeScript 5 |
| Lint | ESLint 9 (`eslint-config-next`) |

## 🚀 Rodando o projeto

### Pré-requisitos

- Node.js 20+
- PostgreSQL acessível (local ou remoto)

### Passo a passo

```bash
# 1. Instalar dependências
npm install

# 2. Configurar o ambiente
cat > .env.local <<'EOF'
DATABASE_URL=postgresql://postgres:postgres@127.0.0.1:5432/app_db
EOF

# 3. Criar as tabelas no banco
npx drizzle-kit push

# 4. Iniciar o servidor de desenvolvimento
npm run dev
```

Acesse http://localhost:3000.

> No primeiro acesso à API `/api/data`, o banco é populado automaticamente (`ensureSeeded`) com 10 equipes fictícias, 24 pilotos, 23 circuitos e uma temporada inicial. Tudo pode ser editado ou apagado pela área **Admin**.

### Configuração do banco

- `DATABASE_URL` é obrigatória (lida em `src/db/index.ts`).
- O `drizzle.config.json` aponta por padrão para `postgresql://postgres:postgres@127.0.0.1:5432/app_db` — ajuste se necessário.

## 📜 Scripts

| Comando | Descrição |
|---|---|
| `npm run dev` | Servidor de desenvolvimento |
| `npm run build` | Build de produção |
| `npm run start` | Servidor de produção |
| `npm run lint` | ESLint |
| `npm run typecheck` | Verificação de tipos (`tsc --noEmit`) |

### Teste headless do motor

Executa 46 corridas simuladas + testes de classificação e imprime estatísticas (safety cars, VSCs, bandeiras vermelhas, ultrapassagens, DNFs, pit stops):

```bash
npx tsx scripts/sim.test.ts
```

## 📁 Estrutura

```
src/
├── app/                  # Rotas (App Router)
│   ├── page.tsx          # Landing pública
│   ├── login/            # Login
│   ├── register/         # Cadastro
│   ├── (app)/            # Área autenticada
│   │   ├── layout.tsx    # Shell + proteção de sessão
│   │   └── dashboard/    # Base de todas as telas do painel
│   │       ├── page.tsx  # Dashboard
│   │       ├── corrida/  # Corrida ao vivo
│   │       ├── classificacao/ # Classificação (treinos/Q)
│   │       ├── calendario/    # Calendário da temporada
│   │       ├── campeonato/    # Campeonato de pilotos e construtores
│   │       ├── circuitos/     # Circuitos
│   │       ├── equipes/       # Equipes
│   │       ├── pilotos/       # Pilotos
│   │       ├── temporada/     # Temporada
│   │       ├── historico/     # Histórico
│   │       └── admin/         # Administração
│   └── api/              # data, session, action, health, auth
├── components/           # RaceCanvas, TrackMap, LiveSession, Narration,
│                         # RacePanels, Chart, Championship, Shell, ui...
├── engine/               # Motor: core, race, qualifying, narration, types
├── data/circuits.ts      # 23 circuitos reais (traçados e características)
├── db/                   # Conexão e schema Drizzle
└── lib/                  # game.ts (regras/classificação) e seed.ts
scripts/
└── sim.test.ts           # Teste headless do motor
```

## 🌐 API

| Rota | Métodos | Uso |
|---|---|---|
| `/api/data` | `GET` | Carrega todos os dados do jogo (e faz o seed inicial) |
| `/api/session` | `GET`, `PUT` | Busca/salva sessão (roundId + type), com validação de ordem das sessões |
| `/api/action` | `POST` | Ações administrativas (CRUD de equipes/pilotos/circuitos/etapas, temporada, settings) |
| `/api/health` | `GET` | Verifica conexão com o banco |

## 🤝 Contribuindo

1. Crie uma branch: `git checkout -b feature/minha-feature`
2. Faça suas alterações e rode `npm run lint` e `npm run typecheck`
3. Commit e abra um Pull Request

---

Feito com ❤️ para os fãs de F1 e simulação.
