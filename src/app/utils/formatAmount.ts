export function formatAmount(amount: number) {
  if (amount == null || typeof amount !== 'number') {
    return '';
  }

  return amount.toFixed(1);
}
