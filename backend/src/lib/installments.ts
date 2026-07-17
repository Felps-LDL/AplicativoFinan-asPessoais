function addMonths(date: Date, months: number): Date {
  const result = new Date(date);
  result.setMonth(result.getMonth() + months);
  return result;
}

/**
 * Divide totalAmount em `count` parcelas mensais a partir de firstDueDate.
 * Trabalha em centavos para evitar erros de ponto flutuante; a última parcela
 * absorve o resto da divisão para que a soma feche exatamente com totalAmount.
 */
export function buildInstallments(
  totalAmount: number,
  count: number,
  firstDueDate: Date
): { number: number; amount: number; dueDate: Date }[] {
  const totalCents = Math.round(totalAmount * 100);
  const baseCents = Math.floor(totalCents / count);
  const lastCents = totalCents - baseCents * (count - 1);

  return Array.from({ length: count }, (_, i) => {
    const cents = i === count - 1 ? lastCents : baseCents;
    return {
      number: i + 1,
      amount: cents / 100,
      dueDate: addMonths(firstDueDate, i),
    };
  });
}
