import type { GameEvent } from "./types";
import { rnd } from "./core";

type Spec = { p: 0 | 1 | 2 | 3; icon: string; title: string; lines: string[] };

// {a} = piloto principal, {b} = segundo piloto, {ta} = equipe, {x} = informação extra
const S: Record<string, Spec> = {
  start: { p: 2, icon: "🚦", title: "LARGADA", lines: ["LUZES APAGADAS! Começa a prova!", "E LARGARAM! O pelotão dispara rumo à curva 1!"] },
  lead: { p: 2, icon: "👑", title: "NOVO LÍDER", lines: ["QUE ULTRAPASSAGEM! {a} passa {b} e assume a liderança!", "Temos um novo líder! {a} deixa {b} para trás!", "{a} mergulha por dentro e toma a ponta de {b}!"] },
  overtake: { p: 1, icon: "⚔️", title: "ULTRAPASSAGEM", lines: ["{a} encontrou espaço e passou {b}! É o {x}º!", "QUE MANOBRA! {a} supera {b} e assume o {x}º lugar!", "Disputa intensa: {a} leva a melhor sobre {b} pelo {x}º posto!", "{a} não perdoa e deixa {b} para trás. {x}ª posição!"] },
  overtakeTop: { p: 2, icon: "⚔️", title: "DISPUTA NO PÓDIO", lines: ["{a} passa {b} e sobe para {x}º! Que briga pelo pódio!", "Manobra decisiva! {a} toma o {x}º lugar de {b}!"] },
  lockup: { p: 1, icon: "💨", title: "ERRO", lines: ["{a} trava as rodas e perde tempo!", "Erro de {a}! Escapou na freada.", "{a} passa do ponto e vai à área de escape."] },
  spin: { p: 2, icon: "🌀", title: "RODADA", lines: ["{a} perdeu o controle e rodou!", "RODADA de {a}! Ele tenta voltar à pista."] },
  wing: { p: 2, icon: "🔧", title: "DANO", lines: ["Danos na asa dianteira de {a}! Ele precisará visitar os boxes.", "{a} tocou o muro e quebrou a asa dianteira!"] },
  susp: { p: 2, icon: "🔩", title: "SUSPENSÃO", lines: ["{a} reporta danos na suspensão. O carro está instável!", "Pancada na zebra! A suspensão de {a} foi afetada."] },
  crash: { p: 3, icon: "💥", title: "ACIDENTE", lines: ["BATIDA NA PISTA! {a} está no muro e abandona!", "ACIDENTE! {a} perdeu o controle e bateu forte. Fim de prova.", "Que pancada de {a}! O carro está destruído."] },
  contact: { p: 2, icon: "💥", title: "TOQUE", lines: ["Toque entre {a} e {b}! Ambos perdem tempo.", "{a} e {b} se tocam na disputa por posição!"] },
  contactWing: { p: 3, icon: "💥", title: "COLISÃO", lines: ["COLISÃO! {a} acerta {b} e quebra a asa dianteira!", "{a} e {b} batem roda! Asa danificada para {a}."] },
  contactPunct: { p: 3, icon: "💥", title: "COLISÃO", lines: ["Incidente entre {a} e {b}! {b} está com o pneu furado!"] },
  contactOut: { p: 3, icon: "💥", title: "COLISÃO", lines: ["BATIDA NA PISTA! {a} e {b} colidem e {b} está fora!", "Que incidente! {a} toca em {b}, que abandona a prova!"] },
  contactBoth: { p: 3, icon: "💥", title: "ACIDENTE DUPLO", lines: ["ACIDENTE GRAVE! {a} e {b} colidem e os dois estão fora!"] },
  puncture: { p: 2, icon: "🛞", title: "PNEU FURADO", lines: ["Furo de pneu para {a}! Ele se arrasta até os boxes.", "{a} está com um pneu furado!"] },
  pitIn: { p: 0, icon: "🅿️", title: "BOXES", lines: ["{a} entra nos boxes.", "Chamada da equipe: {a} vem para os pits."] },
  pit: { p: 1, icon: "🛞", title: "PITSTOP", lines: ["Parada de {a}: {x}. De volta à pista!", "{ta} troca os pneus de {a} ({x}).", "Trabalho feito nos boxes para {a}: {x}."] },
  pitFast: { p: 2, icon: "⚡", title: "PITSTOP RÁPIDO", lines: ["Excelente trabalho da {ta}! {a} parado por apenas {x}!", "Parada relâmpago para {a}: {x}!"] },
  pitSlow: { p: 2, icon: "🐢", title: "PITSTOP LENTO", lines: ["Pitstop lento! {a} ficou {x} parado e perde posições.", "Problema nos boxes da {ta}! {a} perde tempo precioso: {x}."] },
  scOut: { p: 3, icon: "🚨", title: "SAFETY CAR", lines: ["SAFETY CAR NA PISTA! A corrida está neutralizada!", "SAFETY CAR! Os pilotos começam a se organizar atrás dele."] },
  scIn: { p: 2, icon: "🚨", title: "SAFETY CAR", lines: ["Safety Car entra nos boxes nesta volta! Preparem-se para a relargada!"] },
  scEnd: { p: 3, icon: "🟢", title: "BANDEIRA VERDE", lines: ["Safety Car recolhido! A corrida está retomada!", "BANDEIRA VERDE! Relargada em andamento!"] },
  vsc: { p: 3, icon: "⚠️", title: "VIRTUAL SAFETY CAR", lines: ["VIRTUAL SAFETY CAR! Os pilotos precisam reduzir o ritmo.", "VSC acionado! Todos devem respeitar o delta."] },
  vscEnd: { p: 2, icon: "🟢", title: "BANDEIRA VERDE", lines: ["O período de VSC terminou. Bandeira verde!"] },
  yellow: { p: 1, icon: "🟨", title: "BANDEIRA AMARELA", lines: ["Bandeira amarela no setor! Sem ultrapassagens ali."] },
  clear: { p: 1, icon: "🟩", title: "PISTA LIVRE", lines: ["Pista liberada pela direção de prova."] },
  red: { p: 3, icon: "🟥", title: "BANDEIRA VERMELHA", lines: ["BANDEIRA VERMELHA! A corrida está interrompida!", "A direção de prova suspende a corrida. Todos para os boxes!"] },
  restart: { p: 3, icon: "🟢", title: "RETOMADA", lines: ["A corrida será retomada: {x}!"] },
  rainStart: { p: 2, icon: "🌦️", title: "CLIMA", lines: ["Começam a cair os primeiros pingos de chuva!", "CHUVA no circuito! Os estrategistas estão em alerta."] },
  rainUp: { p: 2, icon: "🌧️", title: "CLIMA", lines: ["A chuva está aumentando! As equipes precisam decidir.", "O temporal aperta! A aderência despenca."] },
  rainDown: { p: 1, icon: "🌤️", title: "CLIMA", lines: ["A chuva está diminuindo."] },
  rainStop: { p: 2, icon: "🌤️", title: "CLIMA", lines: ["A chuva parou! A pista começa a secar."] },
  drying: { p: 2, icon: "☀️", title: "PISTA SECANDO", lines: ["Pista secando! Os pneus slick podem voltar a ser uma opção."] },
  failMinor: { p: 2, icon: "⚙️", title: "PROBLEMA MECÂNICO", lines: ["Problemas de {x} no carro de {a}! Ele está perdendo desempenho.", "{a} avisa pelo rádio: falha de {x}!"] },
  failPit: { p: 2, icon: "⚙️", title: "PROBLEMA MECÂNICO", lines: ["Falha de {x}! A equipe pede que {a} retorne aos boxes."] },
  failOut: { p: 3, icon: "🔥", title: "ABANDONO", lines: ["Abandono! Falha de {x} encerra a prova de {a}.", "Fim de linha para {a}: problema terminal de {x}."] },
  retirePit: { p: 3, icon: "🏳️", title: "ABANDONO", lines: ["{a} recolhe o carro. Abandono para a {ta}."] },
  fastest: { p: 0, icon: "🟣", title: "VOLTA MAIS RÁPIDA", lines: ["Volta mais rápida de {a}: {x}!", "{a} voa na pista: {x}, a melhor da prova!"] },
  lastLap: { p: 3, icon: "🏁", title: "ÚLTIMA VOLTA", lines: ["ÚLTIMA VOLTA! A decisão está próxima! {a} lidera."] },
  win: { p: 3, icon: "🏆", title: "VITÓRIA", lines: ["BANDEIRA QUADRICULADA! {a} vence para a {ta}!", "TEMOS UM VENCEDOR! Vitória espetacular de {a}!", "{a} cruza a linha e vence! Que corrida!"] },
  podium: { p: 1, icon: "🥈", title: "CHEGADA", lines: ["{a} recebe a quadriculada em {x}º lugar."] },
  penalty: { p: 2, icon: "⚖️", title: "PENALIDADE", lines: ["Os comissários punem {a}: {x}."] },
  qStart: { p: 2, icon: "🚦", title: "SESSÃO", lines: ["Semáforo verde! {x} está aberto.", "Começa o {x}! Os carros já podem ir à pista."] },
  qTop: { p: 1, icon: "⏱️", title: "MELHOR TEMPO", lines: ["{a} salta para a ponta: {x}!", "Que volta de {a}! {x}, o melhor tempo até aqui.", "{a} crava {x} e assume o topo da tabela!"] },
  qImprove: { p: 0, icon: "⏱️", title: "TEMPO", lines: ["{a} melhora: {x}."] },
  qElim: { p: 2, icon: "✂️", title: "ELIMINADOS", lines: ["Fim do {x}! Há pilotos fora da disputa."] },
  qOut: { p: 1, icon: "❌", title: "ELIMINADO", lines: ["{a} está eliminado em {x}º.", "Fim da linha para {a}: larga de {x}º."] },
  qPole: { p: 3, icon: "🥇", title: "POLE POSITION", lines: ["POLE POSITION para {a}! Volta de {x}!", "{a} é o pole! Um espetacular {x}!"] },
  qEnd: { p: 2, icon: "🏁", title: "FIM DA SESSÃO", lines: ["Bandeira quadriculada! {a} termina em 1º com {x}."] },
  qSpin: { p: 1, icon: "🌀", title: "VOLTA PERDIDA", lines: ["{a} roda e perde a volta!", "Erro de {a}, que aborta a volta rápida."] },
  qCrash: { p: 3, icon: "💥", title: "BANDEIRA VERMELHA", lines: ["BATIDA de {a}! Sessão interrompida com bandeira vermelha.", "BANDEIRA VERMELHA! {a} está na barreira."] },
  qResume: { p: 2, icon: "🟢", title: "BANDEIRA VERDE", lines: ["A sessão é retomada!"] },
  info: { p: 0, icon: "ℹ️", title: "DIREÇÃO DE PROVA", lines: ["{x}"] },
};

export interface Narrator { seed: number; t: number; totalLaps: number; leaderLap: number; events: GameEvent[]; nextEventId: number; variants: Record<string, number> }
export interface Subject { name: string; teamName: string; color: string }

export function emit(s: Narrator, key: string, a?: Subject, b?: Subject, x = "", priority?: 0 | 1 | 2 | 3): GameEvent {
  const spec = S[key] ?? S.info;
  // nunca repete a mesma frase em sequência
  let i = Math.floor(rnd(s) * spec.lines.length);
  if (spec.lines.length > 1 && i === s.variants[key]) i = (i + 1) % spec.lines.length;
  s.variants[key] = i;
  const text = spec.lines[i].replaceAll("{a}", a?.name ?? "").replaceAll("{b}", b?.name ?? "").replaceAll("{ta}", a?.teamName ?? "").replaceAll("{x}", x);
  const ev: GameEvent = {
    id: s.nextEventId++, t: s.t, lap: Math.min(s.totalLaps, s.leaderLap + 1), priority: priority ?? spec.p, type: key, icon: spec.icon, title: spec.title, text,
    drivers: [a?.name, b?.name].filter((n): n is string => !!n), team: a?.teamName ?? "", color: a?.color ?? (spec.p === 3 ? "#facc15" : "#9ca3af"),
  };
  s.events.push(ev);
  if (s.events.length > 600) {
    const idx = s.events.findIndex((e) => e.priority === 0);
    s.events.splice(idx >= 0 ? idx : 0, 1);
  }
  return ev;
}
