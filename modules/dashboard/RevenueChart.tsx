import { useState } from "react";
import { ChevronDown } from "lucide-react";
import { money, total, useApp } from "../shared";

function curve(values: number[], max: number) {
  const step = 600 / (values.length - 1);
  return values
    .map((value, index) => {
      const y = 195 - (185 * value) / max;
      const x = index * step;
      return index
        ? " C" +
            (x - step * 0.56) +
            " " +
            (195 - (185 * values[index - 1]) / max) +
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
  previous,
}: {
  values: number[];
  max: number;
  color: string;
  id: string;
  previous?: number[];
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
      {previous && (
        <path
          d={curve(previous, max)}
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
        strokeWidth={previous ? 3 : 2}
        fill="none"
      />
    </svg>
  );
}

const HISTORICAL = [
  1800, 2210, 1990, 2850, 2640, 3230, 2460, 3810, 3140, 4200, 3960,
];
const PREVIOUS_YEAR = [
  980, 1490, 1220, 1840, 1480, 2110, 1750, 2630, 2130, 2900, 2670, 3230,
];
const MONTHS = "Ene Feb Mar Abr May Jun Jul Ago Sep Oct Nov Dic".split(" ");

export function RevenueChart() {
  const { db } = useApp();
  const [range, setRange] = useState(0);
  const [hover, setHover] = useState<number | null>(null);
  const values = [
    ...HISTORICAL,
    total(db.payments.filter((payment) => payment.paid)) / 1000,
  ];
  const start = range ? 6 : 0;
  const series = values.slice(start);
  const max = Math.ceil(Math.max(...series) / 1000) * 1000;
  const position = hover ?? series.length - 2;
  const x = (position / (series.length - 1)) * 100;

  return (
    <section className="chart">
      <div className="between">
        <h2>Evolución de ingresos</h2>
        <div className="date mini">
          <select
            aria-label="Meses"
            value={range}
            onChange={(event) => {
              setRange(+event.target.value);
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
        onPointerMove={(event) => {
          const rect = event.currentTarget.getBoundingClientRect();
          setHover(
            Math.max(
              0,
              Math.min(
                series.length - 1,
                Math.round(
                  ((event.clientX - rect.left) / rect.width) *
                    (series.length - 1),
                ),
              ),
            ),
          );
        }}
      >
        {[0, 1, 2, 3, 4].map((tick) => (
          <div
            key={tick}
            className="axis"
            style={{ bottom: 2.5 + tick * 23.125 + "%" }}
          >
            <span>
              {tick
                ? "$" +
                  ((max * tick) / 4000).toLocaleString("es-AR") +
                  " M"
                : "$0"}
            </span>
          </div>
        ))}
        <Line
          values={series}
          previous={PREVIOUS_YEAR.slice(start)}
          max={max}
          color="var(--plot)"
          id="area"
        />
        {MONTHS.slice(start).map((month, index) => (
          <span
            className="month"
            key={month}
            style={{
              left: (index / (series.length - 1)) * 100 + "%",
            }}
          >
            {month}
          </span>
        ))}
        <div
          className="marker"
          style={{
            left: x + "%",
            height: 2.5 + (92.5 * series[position]) / max + "%",
          }}
        >
          <b
            style={{
              transform:
                "translateX(" +
                (x > 85 ? -85 : x < 15 ? -15 : -50) +
                "%)",
            }}
          >
            {money(series[position] * 1000)}
          </b>
        </div>
      </div>
    </section>
  );
}
