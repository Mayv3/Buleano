import { today } from "../shared";
import type { Payment } from "./types";

export function credit(db: { payments: Payment[] }, index: number) {
  const payment = db.payments[index];
  if (payment.paid) return;
  payment.paid = today;
  payment.rate = 1475;
  if (payment.monthly) {
    const dueDate = new Date(payment.due + "T12:00");
    const lastDay = new Date(
      dueDate.getFullYear(),
      dueDate.getMonth() + 2,
      0,
    ).getDate();
    dueDate.setMonth(
      dueDate.getMonth() + 1,
      Math.min(dueDate.getDate(), lastDay),
    );
    db.payments.push({
      ...payment,
      due: dueDate.toISOString().slice(0, 10),
      paid: "",
      rate: 0,
    });
  }
}
