interface PaidRow {
  amount: number;
  status: string;
}

export function netPaid(transactions: PaidRow[]): number {
  return transactions
    .filter((t) => t.status !== "void")
    .reduce((total, t) => total + t.amount, 0);
}

export function outstanding(totalPrice: number, transactions: PaidRow[]): number {
  return Math.max(totalPrice - netPaid(transactions), 0);
}

export function isFullyPaid(totalPrice: number, transactions: PaidRow[]): boolean {
  return outstanding(totalPrice, transactions) === 0;
}
