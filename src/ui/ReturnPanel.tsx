import { useState } from "react";
import type { Resolutions } from "../App";
import { RETURN_YEAR, boxDef } from "../pipeline/forms";
import { money } from "../pipeline/checks";
import type { Amount, PairMode, SlipDoc } from "../pipeline/types";

interface Line {
  line: string;
  label: string;
  total: number;
  pageTotal: number; // the same line if every amount were paired by position
  asks: number;
}

function lines(docs: SlipDoc[], mode: PairMode, res: Resolutions): Line[] {
  const map = new Map<string, Line>();
  for (const d of docs) {
    if (d.year !== RETURN_YEAR) continue;
    const r = res[d.id] ?? {};
    const pagewise: Amount[] = mode === "name" && d.alt ? d.alt : d.amounts;
    const add = (a: Amount, key: "total" | "pageTotal") => {
      const def = boxDef(d.form, a.code);
      if (!def?.line || a.value === null) return;
      const v = typeof r[a.code] === "number" ? (r[a.code] as number) : a.value;
      const l = map.get(def.line) ?? { line: def.line, label: def.lineLabel ?? def.label, total: 0, pageTotal: 0, asks: 0 };
      l[key] += v;
      if (key === "total" && d.flags.some((f) => f.code === a.code || f.also?.includes(a.code)) && r[a.code] === undefined) l.asks++;
      map.set(def.line, l);
    };
    d.amounts.forEach((a) => add(a, "total"));
    pagewise.forEach((a) => add(a, "pageTotal"));
  }
  return [...map.values()].sort((a, b) => a.line.localeCompare(b.line));
}

export function ReturnPanel({ docs, mode, resolutions }: { docs: SlipDoc[]; mode: PairMode; resolutions: Resolutions }) {
  const [open, setOpen] = useState(true);
  const ls = lines(docs, mode, resolutions);
  const off = ls.filter((l) => Math.abs(l.total - l.pageTotal) > 0.005);
  return (
    <div className={`ret ${off.length ? "has-off" : ""}`}>
      <button className="ret-head" onClick={() => setOpen((o) => !o)} aria-expanded={open}>
        <span>Goes on your {RETURN_YEAR} return</span>
        <span className="ret-count">{ls.length ? `${ls.length} lines` : "nothing yet"}</span>
      </button>
      {open && ls.length > 0 && (
        <ul>
          {ls.map((l) => {
            const bad = Math.abs(l.total - l.pageTotal) > 0.005;
            return (
              <li key={l.line} className={bad ? "bad" : l.asks ? "ask" : ""}>
                <span>
                  {l.label} <small>line {l.line}</small>
                </span>
                <b>
                  {money(l.total)}
                  {bad && <small> should be {money(l.pageTotal)}</small>}
                  {!bad && l.asks > 0 && <small> once you confirm</small>}
                </b>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
