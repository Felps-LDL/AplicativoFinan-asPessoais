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
import { formatCurrency, formatDate } from "@/lib/format";
import type { InstallmentPurchase } from "@/lib/types";

async function fetchPurchases(): Promise<InstallmentPurchase[]> {
  const res = await fetch(apiUrl("/api/installment-purchases"));
  return res.json();
}

export default function InstallmentsPage() {
  const { categories } = useCategories();
  const [purchases, setPurchases] = useState<InstallmentPurchase[]>([]);
  const [loading, setLoading] = useState(true);

  const [description, setDescription] = useState("");
  const [totalAmount, setTotalAmount] = useState("");
  const [installmentsCount, setInstallmentsCount] = useState("2");
  const [firstDueDate, setFirstDueDate] = useState(new Date().toISOString().slice(0, 10));
  const [categoryId, setCategoryId] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    let ignore = false;
    fetchPurchases().then((data) => {
      if (!ignore) {
        setPurchases(data);
        setLoading(false);
      }
    });
    return () => {
      ignore = true;
    };
  }, []);

  async function reloadPurchases() {
    setPurchases(await fetchPurchases());
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!categoryId) {
      toast.error("Selecione uma categoria");
      return;
    }
    setSubmitting(true);
    try {
      const res = await fetch(apiUrl("/api/installment-purchases"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          description,
          totalAmount: Number(totalAmount),
          installmentsCount: Number(installmentsCount),
          firstDueDate,
          categoryId,
        }),
      });
      if (!res.ok) {
        const data = await res.json();
        toast.error(data.error ?? "Erro ao criar compra parcelada");
        return;
      }
      setDescription("");
      setTotalAmount("");
      setInstallmentsCount("2");
      toast.success("Compra parcelada criada");
      await reloadPurchases();
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDeletePurchase(id: string) {
    const res = await fetch(apiUrl(`/api/installment-purchases/${id}`), { method: "DELETE" });
    if (!res.ok) {
      toast.error("Erro ao excluir compra parcelada");
      return;
    }
    toast.success("Compra parcelada excluída");
    await reloadPurchases();
  }

  async function handleTogglePaid(installmentId: string, paid: boolean) {
    const res = await fetch(apiUrl(`/api/installments/${installmentId}`), {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ paid }),
    });
    if (!res.ok) {
      toast.error("Erro ao atualizar parcela");
      return;
    }
    await reloadPurchases();
  }

  return (
    <div className="flex flex-col gap-6">
      <Card>
        <CardHeader>
          <CardTitle>Nova compra parcelada</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="flex flex-wrap items-end gap-4">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="description">Descrição</Label>
              <Input
                id="description"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Ex: Geladeira"
                required
                className="w-48"
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="totalAmount">Valor total</Label>
              <Input
                id="totalAmount"
                type="number"
                step="0.01"
                min="0.01"
                value={totalAmount}
                onChange={(e) => setTotalAmount(e.target.value)}
                placeholder="0,00"
                required
                className="w-32"
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="installmentsCount">Parcelas</Label>
              <Input
                id="installmentsCount"
                type="number"
                min="1"
                max="120"
                value={installmentsCount}
                onChange={(e) => setInstallmentsCount(e.target.value)}
                required
                className="w-24"
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="firstDueDate">1º vencimento</Label>
              <Input
                id="firstDueDate"
                type="date"
                value={firstDueDate}
                onChange={(e) => setFirstDueDate(e.target.value)}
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
            <Button type="submit" disabled={submitting}>
              Adicionar
            </Button>
          </form>
        </CardContent>
      </Card>

      {loading ? (
        <p className="text-sm text-muted-foreground">Carregando...</p>
      ) : purchases.length === 0 ? (
        <p className="text-sm text-muted-foreground">Nenhuma compra parcelada cadastrada.</p>
      ) : (
        purchases.map((purchase) => {
          const paidCount = purchase.installments.filter((i) => i.paid).length;
          return (
            <Card key={purchase.id}>
              <CardHeader className="flex flex-row items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <CardTitle>{purchase.description}</CardTitle>
                  <Badge
                    variant="outline"
                    style={{ borderColor: purchase.category.color ?? undefined }}
                  >
                    {purchase.category.name}
                  </Badge>
                </div>
                <div className="flex items-center gap-4">
                  <span className="text-sm text-muted-foreground">
                    {formatCurrency(purchase.totalAmount)} em {purchase.installmentsCount}x ·{" "}
                    {paidCount}/{purchase.installmentsCount} pagas
                  </span>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleDeletePurchase(purchase.id)}
                    className="text-muted-foreground hover:text-destructive"
                  >
                    Excluir
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Parcela</TableHead>
                      <TableHead>Vencimento</TableHead>
                      <TableHead className="text-right">Valor</TableHead>
                      <TableHead>Paga</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {purchase.installments.map((installment) => (
                      <TableRow key={installment.id}>
                        <TableCell>
                          {installment.number}/{purchase.installmentsCount}
                        </TableCell>
                        <TableCell>{formatDate(installment.dueDate)}</TableCell>
                        <TableCell className="text-right">
                          {formatCurrency(installment.amount)}
                        </TableCell>
                        <TableCell>
                          <input
                            type="checkbox"
                            checked={installment.paid}
                            onChange={(e) => handleTogglePaid(installment.id, e.target.checked)}
                            className="h-4 w-4"
                          />
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          );
        })
      )}
    </div>
  );
}
