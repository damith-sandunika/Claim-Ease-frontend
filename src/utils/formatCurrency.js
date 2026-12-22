export function formatRs(amount) {
  if (amount === null || amount === undefined || amount === '') return 'Rs. 0.00';
  const num = Number(amount);
  if (Number.isNaN(num)) return 'Rs. 0.00';
  return `Rs. ${num.toLocaleString('en-LK', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}
