const MS_PER_DAY = 24 * 60 * 60 * 1000;

export function calculateFine(dueDate, returnDate, finePerDay) {
  const due = new Date(dueDate);
  const returned = returnDate ? new Date(returnDate) : new Date();

  if (returned <= due) {
    return 0;
  }

  const overdueDays = Math.ceil((returned - due) / MS_PER_DAY);
  return Number((overdueDays * finePerDay).toFixed(2));
}

export function addDays(date, days) {
  const result = new Date(date);
  result.setDate(result.getDate() + days);
  return result;
}

export function isOverdue(dueDate, returnDate) {
  if (returnDate) {
    return false;
  }
  return new Date() > new Date(dueDate);
}
