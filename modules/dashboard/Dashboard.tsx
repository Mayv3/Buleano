import { ArrowUpRight } from "lucide-react";
import { date, money, total, useApp } from "../shared";
import type { PageId } from "../shared";
import { LEAD_STAGE } from "../crm";
import Projects, { PROJECT_STATE } from "../projects";
import { RevenueChart } from "./RevenueChart";
import { Tasks } from "./Tasks";

const METRICS = [
  { label: "Ingresos", target: "payments" as PageId },
  { label: "Proyectos activos", target: "projects" as PageId },
  { label: "Leads abiertos", target: "crm" as PageId },
  { label: "Por cobrar", target: "payments" as PageId },
];

const HISTORICAL = [
  1800, 2210, 1990, 2850, 2640, 3230, 2460, 3810, 3140, 4200, 3960,
];

const PREVIOUS_BY_PERIOD = [
  [3960000, 10, 8, 7900000],
  [2310000, 10, 9, 7710000],
  [26400000, 8, 7, 8120000],
];

const PERIOD = { month: 0, week: 1, year: 2 } as const;

export default function Dashboard({ period }: { period: number }) {
  const { db, go, openDialog } = useApp();
  const paid = total(
    db.payments.filter(
      (payment) =>
        payment.paid >=
        (period === PERIOD.week ? date(9) : "2026-12-01"),
    ),
  );
  const income =
    paid +
    (period === PERIOD.year
      ? HISTORICAL.reduce((sum, value) => sum + value) * 1000
      : 0);
  const values = [
    income,
    db.projects.filter((project) => project.state < PROJECT_STATE.done)
      .length,
    db.leads.filter((lead) => lead.stage < LEAD_STAGE.won).length,
    total(db.payments.filter((payment) => !payment.paid)),
  ];
  const previous = PREVIOUS_BY_PERIOD[period];
  const growth = values.map((value, index) => (value / previous[index] - 1) * 100);
  const numbers = values.map((value, index) =>
    index === 0 || index === 3 ? money(value) : value,
  );

  return (
    <>
      <div className="metrics">
        {METRICS.map((metric, index) => (
          <button
            className="metric"
            key={metric.label}
            onClick={() => go(metric.target)}
          >
            <div className="metric-label">{metric.label}</div>
            <strong
              className={String(numbers[index]).length > 11 ? "compact" : ""}
            >
              {numbers[index]}
            </strong>
            <div className="change">
              <b className={growth[index] < 0 ? "down" : ""}>
                {growth[index] < 0 ? "−" : "+"}
                {Math.abs(growth[index]).toLocaleString("es-AR", {
                  maximumFractionDigits: 1,
                })}
                %
              </b>{" "}
              vs. {["mes anterior", "sem. anterior", "año anterior"][period]}
            </div>
          </button>
        ))}
      </div>
      <div className="split">
        <RevenueChart />
        <section className="tasks">
          <div className="between">
            <h2>Próximos pasos</h2>
            <button
              className="link"
              onClick={() => openDialog("nextSteps")}
            >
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
