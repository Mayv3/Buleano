import type { ReactNode } from "react";
import { useApp, Avatar, Logo } from "./ui";
import { useRecord } from "./RecordContext";
import SectionArt from "./SectionArt";
import { fmt, money, today } from "./data";

export function RecordLayout({
  art,
  title,
  children,
  context,
}: {
  art: string;
  title?: string;
  children: ReactNode;
  context: ReactNode;
}) {
  const { modal } = useRecord();
  return (
    <div className="record-body">
      <div className="record-fields">
        <h1 tabIndex={-1}>{title || modal}</h1>
        {children}
      </div>
      <section className="record-summary">
        <SectionArt page={art} />
        {context}
      </section>
    </div>
  );
}
export function Actions({ children }: { children: ReactNode }) {
  const { close } = useRecord();
  return (
    <footer className="record-actions">
      {children}
      <button className="cancel" type="button" onClick={close}>
        Cancelar
      </button>
    </footer>
  );
}
export function SummaryLine({
  label,
  children,
}: {
  label: string;
  children: ReactNode;
}) {
  return (
    <div className="summary-line">
      <span>{label}</span>
      <strong>{children}</strong>
    </div>
  );
}
export function ClientInfo({ index }: { index: number }) {
  const { db, open } = useApp(),
    c = db.clients[index];
  return (
    <>
      <h2 className="row">
        <Logo i={index} />
        {c.name}
      </h2>
      <p>{c.need}</p>
      <SummaryLine label="Origen">{c.source}</SummaryLine>
      <SummaryLine label="Vendedor">
        <Avatar i={c.seller} />
        {db.users[c.seller].name}
      </SummaryLine>
      {c.notes.length > 0 && (
        <>
          <h3>Último acuerdo</h3>
          <p>{c.notes[0]}</p>
        </>
      )}
      <button
        type="button"
        className="link"
        onClick={() => open("Ficha del cliente", index)}
      >
        Ver ficha y conversaciones →
      </button>
    </>
  );
}
export function PaymentPreview({
  amount,
  due,
}: {
  amount: number;
  due: string;
}) {
  const first = Math.floor(amount / 2);
  return (
    <>
      <h2>Plan de pagos</h2>
      <SummaryLine label={"Anticipo · " + fmt(today)}>
        {amount ? money(first) : "50 %"}
      </SummaryLine>
      <SummaryLine label={"Saldo · " + (due ? fmt(due) : "Entrega")}>
        {amount ? money(amount - first) : "50 %"}
      </SummaryLine>
      <p>
        Podés ajustar las cuotas y sumar abonos mensuales desde la ficha del
        proyecto.
      </p>
    </>
  );
}
