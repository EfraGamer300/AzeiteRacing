import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  serverExternalPackages: ["@node-rs/argon2"],
  async redirects() {
    return [
      // Rotas antigas do app agora ficam todas sob /dashboard.
      { source: "/temporada", destination: "/dashboard/temporada", permanent: true },
      { source: "/calendario", destination: "/dashboard/calendario", permanent: true },
      { source: "/classificacao", destination: "/dashboard/classificacao", permanent: true },
      { source: "/corrida", destination: "/dashboard/corrida", permanent: true },
      { source: "/historico", destination: "/dashboard/historico", permanent: true },
      { source: "/equipes", destination: "/dashboard/equipes", permanent: true },
      { source: "/pilotos", destination: "/dashboard/pilotos", permanent: true },
      { source: "/circuitos", destination: "/dashboard/circuitos", permanent: true },
      { source: "/admin", destination: "/dashboard/admin", permanent: true },
      { source: "/campeonato/pilotos", destination: "/dashboard/campeonato/pilotos", permanent: true },
      { source: "/campeonato/construtores", destination: "/dashboard/campeonato/construtores", permanent: true },
      // Aliases em inglês para o calendário.
      { source: "/calendar", destination: "/dashboard/calendario", permanent: true },
      { source: "/dashboard/calendar", destination: "/dashboard/calendario", permanent: true },
    ];
  },
};

export default nextConfig;
