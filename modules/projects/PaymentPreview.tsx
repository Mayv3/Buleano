import { SummaryLine, fmt, money, today } from "../shared";

export function PaymentPreview({
  amount,
  due,
}: {
  amount: number;
  due: string;
}) {
  const firstInstallment = Math.floor(amount / 2);
  return (
    <>
      <h2>Plan de pagos</h2>
      <SummaryLine label={"Anticipo · " + fmt(today)}>
        {amount ? money(firstInstallment) : "50 %"}
      </SummaryLine>
      <SummaryLine label={"Saldo · " + (due ? fmt(due) : "Entrega")}>
        {amount ? money(amount - firstInstallment) : "50 %"}
      </SummaryLine>
      <p>
        Podés ajustar las cuotas y sumar abonos mensuales desde la ficha del
        proyecto.
      </p>
    </>
  );
}
