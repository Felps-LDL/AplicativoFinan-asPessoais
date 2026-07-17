"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { CategorySelect } from "@/components/category-select";
import { useCategories } from "@/hooks/use-categories";
import { apiUrl } from "@/lib/api-client";
import { currentMonth, formatCurrency, formatDate } from "@/lib/format";
import type { Expense } from "@/lib/types";

async function fetchExpenses(month: string, categoryId: string): Promise<Expense[]> {
  const params = new URLSearchParams({ month });
  if (categoryId !== "all") params.set("categoryId", categoryId);
  const res = await fetch(apiUrl(`/api/expenses?${params}`));
  return res.json();
}

export default function ExpensesPage() {
  const { categories } = useCategories();
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [loading, setLoading] = useState(true);
  const [month, setMonth] = useState(currentMonth());
  const [categoryFilter, setCategoryFilter] = useState("all");

  const [description, setDescription] = useState("");
  const [amount, setAmount] = useState("");
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [categoryId, setCategoryId] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    let ignore = false;
    fetchExpenses(month, categoryFilter).then((data) => {
      if (!ignore) {
        setExpenses(data);
        setLoading(false);
      }
    });
    return () => {
      ignore = true;
    };
  }, [month, categoryFilter]);

  async function reloadExpenses() {
    setExpenses(await fetchExpenses(month, categoryFilter));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!categoryId) {
      toast.error("Selecione uma categoria");
      return;
    }
    setSubmitting(true);
    try {
      const res = await fetch(apiUrl("/api/expenses"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          description,
          amount: Number(amount),
          date,
          categoryId,
          paymentMethod: paymentMethod || null,
        }),
      });
      if (!res.ok) {
        const data = await res.json();
        toast.error(data.error ?? "Erro ao criar gasto");
        return;
      }
      setDescription("");
      setAmount("");
      setPaymentMethod("");
      toast.success("Gasto adicionado");
      await reloadExpenses();
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDelete(id: string) {
    const res = await fetch(apiUrl(`/api/expenses/${id}`), { method: "DELETE" });
    if (!res.ok) {
      toast.error("Erro ao excluir gasto");
      return;
    }
    toast.success("Gasto excluído");
    await reloadExpenses();
  }

  const total = expenses.reduce((sum, e) => sum + Number(e.amount), 0);

  return (
    <div className="flex flex-col gap-6">
      <Card>
        <CardHeader>
          <CardTitle>Novo gasto</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="flex flex-wrap items-end gap-4">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="description">Descrição</Label>
              <Input
                id="description"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Ex: Almoço"
                required
                className="w-48"
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="amount">Valor</Label>
              <Input
                id="amount"
                type="number"
                step="0.01"
                min="0.01"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="0,00"
                required
                className="w-32"
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="date">Data</Label>
              <Input
                id="date"
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                required
                className="w-40"
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label>Categoria</Label>
              <div className="w-48">
                <CategorySelect categories={categories} value={categoryId} onChange={setCategoryId} />
              </div>
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="paymentMethod">Forma de pagamento</Label>
              <Input
                id="paymentMethod"
                value={paymentMethod}
                onChange={(e) => setPaymentMethod(e.target.value)}
                placeholder="Pix, cartão..."
                className="w-36"
              />
            </div>
            <Button type="submit" disabled={submitting}>
              Adicionar
            </Button>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between gap-4">
          <CardTitle>Gastos</CardTitle>
          <div className="flex items-center gap-3">
            <Input
              type="month"
              value={month}
              onChange={(e) => setMonth(e.target.value)}
              className="w-40"
            />
            <div className="w-48">
              <CategorySelect
                categories={categories}
                value={categoryFilter}
                onChange={setCategoryFilter}
                placeholder="Todas as categorias"
                allowAll
              />
            </div>
            <span className="text-sm font-medium text-muted-foreground whitespace-nowrap">
              Total: {formatCurrency(total)}
            </span>
          </div>
        </CardHeader>
        <CardContent>
          {loading ? (
            <p className="text-sm text-muted-foreground">Carregando...</p>
          ) : expenses.length === 0 ? (
            <p className="text-sm text-muted-foreground">Nenhum gasto neste período.</p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Data</TableHead>
                  <TableHead>Descrição</TableHead>
                  <TableHead>Categoria</TableHead>
                  <TableHead>Pagamento</TableHead>
                  <TableHead className="text-right">Valor</TableHead>
                  <TableHead />
                </TableRow>
              </TableHeader>
              <TableBody>
                {expenses.map((expense) => (
                  <TableRow key={expense.id}>
                    <TableCell>{formatDate(expense.date)}</TableCell>
                    <TableCell>{expense.description}</TableCell>
                    <TableCell>
                      <Badge
                        variant="outline"
                        style={{ borderColor: expense.category.color ?? undefined }}
                      >
                        {expense.category.name}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-muted-foreground">
                      {expense.paymentMethod ?? "—"}
                    </TableCell>
                    <TableCell className="text-right font-medium">
                      {formatCurrency(expense.amount)}
                    </TableCell>
                    <TableCell>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleDelete(expense.id)}
                        className="text-muted-foreground hover:text-destructive"
                      >
                        Excluir
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
