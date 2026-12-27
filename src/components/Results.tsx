"use client";
import { fmtTime, fmtClock } from "@/engine/core";
import type { SessionRow } from "@/lib/game";
import { isRace, pointsFor } from "@/lib/game";
import type { SimSettings } from "@/engine/types";
import { Bar, Tyre } from "./ui";

export default function Results({ row, settings }: { row: SessionRow; settings: SimSettings }) {
  const rows = row.results ?? [];
  const race = isRace(row.type);
  const quali = row.type === "Q" || row.type === "SQ";
  const fl = row.stats?.fastestLap;
  return (
    <div className="overflow-x-auto">
      <table>
        <thead>
          <tr><th>Pos</th><th>Piloto</th><th>Equipe</th>
            {quali ? <><th>{row.type === "SQ" ? "SQ1" : "Q1"}</th><th>{row.type === "SQ" ? "SQ2" : "Q2"}</th><th>{row.type === "SQ" ? "SQ3" : "Q3"}</th></> : <th>{race ? "Tempo / Gap" : "Melhor volta"}</th>}
            <th>{race ? "Melhor volta" : "Gap"}</th><th>Voltas</th>
            {race && <><th>Grid</th><th>Pneus</th><th>Paradas</th><th>Pts</th></>}
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.driverId} className={r.status !== "FIN" ? "text-gray-500" : ""}>
              <td className="font-black">{r.pos}</td>
              <td className="font-bold"><Bar color={r.color} />{r.number} {r.driverName}{r.penalty > 0 && <span className="ml-1 text-amber-400">(+{r.penalty}s)</span>}</td>
              <td className="text-gray-400">{r.teamName}</td>
              {quali ? <><td>{fmtTime(r.q1)}</td><td>{fmtTime(r.q2)}</td><td>{fmtTime(r.q3)}</td></> : (
                <td>{race ? (r.status !== "FIN" ? `${r.status}${r.reason ? ` · ${r.reason}` : ""}` : r.pos === 1 && r.time ? fmtClock(r.time) : r.gap) : fmtTime(r.bestLap)}</td>
              )}
              <td className={fl?.driverId === r.driverId ? "font-bold text-purple-400" : ""}>{race ? fmtTime(r.bestLap) : r.gap}</td>
              <td>{r.laps}</td>
              {race && <>
                <td>{r.grid}{r.status === "FIN" && r.grid !== r.pos && <span className={r.grid > r.pos ? "ml-1 text-emerald-400" : "ml-1 text-red-400"}>{r.grid > r.pos ? "▲" : "▼"}{Math.abs(r.grid - r.pos)}</span>}</td>
                <td><span className="flex gap-0.5">{r.stints.map((c, i) => <Tyre key={i} c={c} />)}</span></td>
                <td>{r.pits}</td>
                <td className="font-black">{pointsFor(settings, row.type, r, fl?.driverId) || ""}</td>
              </>}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
