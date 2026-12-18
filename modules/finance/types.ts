export type Payment = {
  project: number;
  amount: number;
  due: string;
  paid: string;
  label: string;
  rate: number;
  monthly: boolean;
};

export type Transfer = {
  id: string;
  name: string;
  amount: number;
};

export const COMMISSION_RATE = 0.3;
export const PARTNER_RATE = 0.7;

export function commissionFor(amount: number) {
  return amount * COMMISSION_RATE;
}
