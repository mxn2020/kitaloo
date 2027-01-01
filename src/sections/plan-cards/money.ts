/** Cents as people write money: "€ 9", "€ 9,50". Whole sums have no zeros behind them. */
export function sayMoney(cents: number, currency: string, language: string): string {
  const isWhole = cents % 100 === 0;
  return new Intl.NumberFormat(language, {
    style: "currency",
    currency,
    minimumFractionDigits: isWhole ? 0 : 2,
    maximumFractionDigits: isWhole ? 0 : 2,
  }).format(cents / 100);
}
