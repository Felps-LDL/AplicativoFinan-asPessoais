"use client";

import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { apiUrl } from "@/lib/api-client";
import { currentMonth, formatCurrency, formatDate } from "@/lib/format";
import type { Expense, Income, InstallmentPurchase } from "@/lib/types";

type Transaction = {
  id: string;
  date: string;
  description: string;
  amount: number;
  kind: "expense" | "income" | "installment";
  categoryName?: string;
};

export default function DashboardPage() {
  const [loading, setLoading] = useState(true);
  const [totalIncome, setTotalIncome] = useState(0);
  const [totalExpense, setTotalExpense] = useState(0);
  const [recent, setRecent] = useState<Transaction[]>([]);

  useEffect(() => {
    const month = currentMonth();

    async function load() {
      const [expensesRes, incomesRes, purchasesRes] = await Promise.all([
        fetch(apiUrl(`/api/expenses?month=${month}`)),
        fetch(apiUrl(`/api/incomes?month=${month}`)),
        fetch(apiUrl("/api/installment-purchases")),
      ]);
      const expenses: Expense[] = await expensesRes.json();
      const incomes: Income[] = await incomesRes.json();
      const purchases: InstallmentPurchase[] = await purchasesRes.json();

      const installmentsDueThisMonth = purchases.flatMap((purchase) =>
        purchase.installments
          .filter((i) => i.dueDate.slice(0, 7) === month)
          .map((i) => ({
            ...i,
            purchaseDescription: purchase.description,
            installmentsCount: purchase.installmentsCount,
            categoryName: purchase.category.name,
          }))
      );

      const incomeTotal = incomes.reduce((sum, i) => sum + Number(i.amount), 0);
      const expenseTotal =
        expenses.reduce((sum, e) => sum + Number(e.amount), 0) +
        installmentsDueThisMonth.reduce((sum, i) => sum + Number(i.amount), 0);

      setTotalIncome(incomeTotal);
      setTotalExpense(expenseTotal);

      const transactions: Transaction[] = [
        ...expenses.map((e) => ({
          id: e.id,
          date: e.date,
          description: e.description,
          amount: Number(e.amount),
          kind: "expense" as const,
          categoryName: e.category.name,
        })),
        ...incomes.map((i) => ({
          id: i.id,
          date: i.date,
          description: i.description,
          amount: Number(i.amount),
          kind: "income" as const,
        })),
        ...installmentsDueThisMonth.map((i) => ({
          id: i.id,
          date: i.dueDate,
          description: `${i.purchaseDescription} (parcela ${i.number}/${i.installmentsCount})`,
          amount: Number(i.amount),
          kind: "installment" as const,
          categoryName: i.categoryName,
        })),
      ].sort((a, b) => b.date.localeCompare(a.date));

      setRecent(transactions.slice(0, 10));
    }

    load().finally(() => setLoading(false));
  }, []);

  const balance = totalIncome - totalExpense;

  return (
    <div className="flex flex-col gap-6">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Receitas do mês
            </CardTitle>
          </CardHeader>
          <CardContent>
            <span className="text-2xl font-semibold text-emerald-600">
              {formatCurrency(totalIncome)}
            </span>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Gastos do mês
            </CardTitle>
          </CardHeader>
          <CardContent>
            <span className="text-2xl font-semibold text-red-600">
              {formatCurrency(totalExpense)}
            </span>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium text-muted-foreground">Saldo</CardTitle>
          </CardHeader>
          <CardContent>
            <span className={`text-2xl font-semibold ${balance >= 0 ? "text-emerald-600" : "text-red-600"}`}>
              {formatCurrency(balance)}
            </span>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Lançamentos recentes</CardTitle>
        </CardHeader>
        <CardContent>
          {loading ? (
            <p className="text-sm text-muted-foreground">Carregando...</p>
          ) : recent.length === 0 ? (
            <p className="text-sm text-muted-foreground">Nenhum lançamento neste mês ainda.</p>
          ) : (
            <ul className="flex flex-col divide-y">
              {recent.map((t) => (
                <li key={`${t.kind}-${t.id}`} className="flex items-center justify-between py-2.5">
                  <div className="flex items-center gap-3">
                    <span className="text-sm text-muted-foreground w-20">{formatDate(t.date)}</span>
                    <span className="text-sm">{t.description}</span>
                    {t.categoryName && (
                      <Badge variant="outline" className="text-xs">
                        {t.categoryName}
                      </Badge>
                    )}
                    {t.kind === "installment" && (
                      <Badge variant="secondary" className="text-xs">
                        parcela
                      </Badge>
                    )}
                  </div>
                  <span
                    className={`text-sm font-medium ${
                      t.kind === "income" ? "text-emerald-600" : "text-red-600"
                    }`}
                  >
                    {t.kind === "income" ? "+" : "-"}
                    {formatCurrency(t.amount)}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
