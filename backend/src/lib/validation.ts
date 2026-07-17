import { z } from "zod";

export const categorySchema = z.object({
  name: z.string().trim().min(1, "Nome é obrigatório").max(60),
  color: z.string().max(20).optional().nullable(),
  icon: z.string().max(40).optional().nullable(),
});

export const categoryUpdateSchema = categorySchema.partial();

export const expenseSchema = z.object({
  description: z.string().trim().min(1, "Descrição é obrigatória").max(200),
  amount: z.number().positive("Valor deve ser maior que zero"),
  date: z.coerce.date(),
  categoryId: z.string().min(1, "Categoria é obrigatória"),
  paymentMethod: z.string().max(40).optional().nullable(),
});

export const expenseUpdateSchema = expenseSchema.partial();

export const incomeSchema = z.object({
  description: z.string().trim().min(1, "Descrição é obrigatória").max(200),
  amount: z.number().positive("Valor deve ser maior que zero"),
  date: z.coerce.date(),
  source: z.string().max(100).optional().nullable(),
});

export const incomeUpdateSchema = incomeSchema.partial();

export const installmentPurchaseSchema = z.object({
  description: z.string().trim().min(1, "Descrição é obrigatória").max(200),
  totalAmount: z.number().positive("Valor deve ser maior que zero"),
  installmentsCount: z.number().int().min(1, "Mínimo de 1 parcela").max(120, "Máximo de 120 parcelas"),
  firstDueDate: z.coerce.date(),
  categoryId: z.string().min(1, "Categoria é obrigatória"),
});

export const installmentUpdateSchema = z.object({
  paid: z.boolean(),
});
