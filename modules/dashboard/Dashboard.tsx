import { useState } from "react";
import { ArrowUpRight, ChevronDown } from "lucide-react";
import { DB, date, fmt, today, money, total } from "../shared/data";
import { useApp, Empty } from "../shared/ui";
import Projects from "../projects/Projects";
export function tasks(d: DB, uid: number) {
  const admin = d.users[uid].role === 0;
  const list = d.payments.flatMap((p, i) =>
    !p.paid && admin
      ? [
          {
            title: "Cobrar " + p.label.toLowerCase(),
            sub:
              d.clients[d.projects[p.project].client].name +
              " · " +
              money(p.amount),
            due: p.due,
            modal: "Detalle del cobro",
            i,
            c: p.due < today ? 4 : 3,
          },
        ]
      : [],
  );
  d.leads.forEach((l, i) => {
    if (l.stage === 5 || (!admin && d.clients[l.client].seller !== uid)) return;
    const approve = l.stage === 4 && admin;
    if (l.next || approve)
      list.push({
        title: approve ? "Aprobar presupuesto" : "Seguimiento comercial",
        sub: d.clients[l.client].name,
        due: approve ? today : l.next,
        modal: "Editar oportunidad",
        i,
        c: approve ? 0 : 1,
      });
  });
  if (admin && !d.done.includes("domain"))
    list.unshift({
      title: "Renovar dominio",
      sub: "estudionorte.com",
      due: date(16),
      modal: "Detalle del proyecto",
      i: 0,
      c: 2,
    });
  return list.sort((a, b) => a.due.localeCompare(b.due));
}
export function Tasks({ short = false }) {
  const { db, uid, open } = useApp(),
    list = tasks(db, uid);
  const shown = short
    ? list
        .filter((a, i) => list.findIndex((b) => b.c === a.c) === i)
        .concat(list.filter((a, i) => list.findIndex((b) => b.c === a.c) !== i))
        .slice(0, 5)
        .sort((a, b) => a.due.localeCompare(b.due))
    : list;
  return (
    <>
      {!list.length && <Empty />}
      {shown.map(({ title, sub, due, modal, i }) => (
        <button className="task" key={modal + i} onClick={() => open(modal, i)}>
          <span className="grow">
            {title}
            <small>{sub}</small>
          </span>
          <span className={"due d" + Math.sign(due.localeCompare(today))}>
            {due < today
              ? "Vencido"
              : due === today
                ? "Hoy"
                : due === date(16)
                  ? "Mañana"
                  : fmt(due)}
          </span>
        </button>
      ))}
    </>
  );
}
function curve(values: number[], max: number) {
  const step = 600 / (values.length - 1);
  return values
    .map((v, i) => {
      const y = 195 - (185 * v) / max,
        x = i * step;
      return i
        ? " C" +
            (x - step * 0.56) +
            " " +
            (195 - (185 * values[i - 1]) / max) +
            " " +
            (x - step * 0.44) +
            " " +
            y +
            " " +
            x +
            " " +
            y
        : "M0 " + y;
    })
    .join("");
}
function Line({
  values,
  max,
  color,
  id,
  prev,
}: {
  values: number[];
  max: number;
  color: string;
  id: string;
  prev?: number[];
}) {
  const path = curve(values, max);
  return (
    <svg
      className="plot"
      viewBox="0 0 600 200"
      preserveAspectRatio="none"
      aria-hidden
    >
      <defs>
        <linearGradient id={id} x2="0" y2="1">
          <stop stopColor={color} stopOpacity=".24" />
          <stop offset="1" stopColor={color} stopOpacity=".01" />
        </linearGradient>
      </defs>
      <path d={path + " L600 205 L0 205Z"} fill={"url(#" + id + ")"} />
      {prev && (
        <path
          d={curve(prev, max)}
          vectorEffect="non-scaling-stroke"
          stroke="var(--comparison)"
          strokeDasharray="5 6"
          strokeWidth="2"
          fill="none"
        />
      )}
      <path
        d={path}
        stroke={color}
        vectorEffect="non-scaling-stroke"
        strokeWidth={prev ? 3 : 2}
        fill="none"
      />
    </svg>
  );
}

export default function Dashboard({ period }: { period: number }) {
  const { db, go, open } = useApp(),
    [range, setRange] = useState(0),
    [hover, setHover] = useState<number | null>(null);
  const paid = total(
    db.payments.filter(
      (p) => p.paid >= (period === 1 ? date(9) : "2026-12-01"),
    ),
  );
  const historical = [
    1800, 2210, 1990, 2850, 2640, 3230, 2460, 3810, 3140, 4200, 3960,
  ];
  const income =
    paid + (period === 2 ? historical.reduce((a, b) => a + b) * 1000 : 0);
  const values = [
    income,
    db.projects.filter((p) => p.state < 2).length,
    db.leads.filter((l) => l.stage < 5).length,
    total(db.payments.filter((p) => !p.paid)),
  ];
  const previous = [
    [3960000, 10, 8, 7900000],
    [2310000, 10, 9, 7710000],
    [26400000, 8, 7, 8120000],
  ][period];
  const growth = values.map((n, i) => (n / previous[i] - 1) * 100);
  const numbers = values.map((value, i) =>
    i === 0 || i === 3 ? money(value) : value,
  );
  const vals = [...historical, total(db.payments.filter((p) => p.paid)) / 1000];
  const months = "Ene Feb Mar Abr May Jun Jul Ago Sep Oct Nov Dic".split(" ");
  const start = range ? 6 : 0;
  const series = vals.slice(start),
    max = Math.ceil(Math.max(...series) / 1000) * 1000;
  const pos = hover ?? series.length - 2,
    x = (pos / (series.length - 1)) * 100;
  return (
    <>
      <div className="metrics">
        {["Ingresos", "Proyectos activos", "Leads abiertos", "Por cobrar"].map(
          (label, i) => (
            <button
              className="metric"
              key={i}
              onClick={() => go(["Cobros", "Proyectos", "CRM", "Cobros"][i])}
            >
              <div className="metric-label">{label}</div>
              <strong
                className={String(numbers[i]).length > 11 ? "compact" : ""}
              >
                {numbers[i]}
              </strong>
              <div className="change">
                <b className={growth[i] < 0 ? "down" : ""}>
                  {growth[i] < 0 ? "−" : "+"}
                  {Math.abs(growth[i]).toLocaleString("es-AR", {
                    maximumFractionDigits: 1,
                  })}
                  %
                </b>{" "}
                vs. {["mes anterior", "sem. anterior", "año anterior"][period]}
              </div>
            </button>
          ),
        )}
      </div>
      <div className="split">
        <section className="chart">
          <div className="between">
            <h2>Evolución de ingresos</h2>
            <div className="date mini">
              <select
                aria-label="Meses"
                value={range}
                onChange={(e) => {
                  setRange(+e.target.value);
                  setHover(null);
                }}
              >
                <option value="0">Últimos 12 meses</option>
                <option value="1">Últimos 6 meses</option>
              </select>
              <ChevronDown />
            </div>
          </div>
          <div className="legend">
            <i />
            2026
            <i />
            2025
          </div>
          <div
            className="graph"
            onPointerLeave={() => setHover(null)}
            onPointerMove={(e) => {
              const r = e.currentTarget.getBoundingClientRect();
              setHover(
                Math.max(
                  0,
                  Math.min(
                    series.length - 1,
                    Math.round(
                      ((e.clientX - r.left) / r.width) * (series.length - 1),
                    ),
                  ),
                ),
              );
            }}
          >
            {[0, 1, 2, 3, 4].map((j) => (
              <div
                key={j}
                className="axis"
                style={{ bottom: 2.5 + j * 23.125 + "%" }}
              >
                <span>
                  {j
                    ? "$" + ((max * j) / 4000).toLocaleString("es-AR") + " M"
                    : "$0"}
                </span>
              </div>
            ))}
            <Line
              values={series}
              prev={[
                980, 1490, 1220, 1840, 1480, 2110, 1750, 2630, 2130, 2900, 2670,
                3230,
              ].slice(start)}
              max={max}
              color="var(--plot)"
              id="area"
            />
            {months.slice(start).map((m, i) => (
              <span
                className="month"
                key={m}
                style={{ left: (i / (series.length - 1)) * 100 + "%" }}
              >
                {m}
              </span>
            ))}
            <div
              className="marker"
              style={{
                left: x + "%",
                height: 2.5 + (92.5 * series[pos]) / max + "%",
              }}
            >
              <b
                style={{
                  transform:
                    "translateX(" + (x > 85 ? -85 : x < 15 ? -15 : -50) + "%)",
                }}
              >
                {money(series[pos] * 1000)}
              </b>
            </div>
          </div>
        </section>
        <section className="tasks">
          <div className="between">
            <h2>Próximos pasos</h2>
            <button className="link" onClick={() => open("Próximos pasos")}>
              Ver todos <ArrowUpRight size={16} />
            </button>
          </div>
          <Tasks short />
        </section>
      </div>
      <Projects short />
    </>
  );
}
