import { Router } from "express";
import { prisma } from "../lib/prisma";
import { expenseSchema, expenseUpdateSchema } from "../lib/validation";
import { isPrismaErrorCode, notFoundResponse, zodErrorResponse } from "../lib/http";

export const expensesRouter = Router();

expensesRouter.get("/", async (req, res) => {
  const month = typeof req.query.month === "string" ? req.query.month : undefined;
  const categoryId = typeof req.query.categoryId === "string" ? req.query.categoryId : undefined;

  const where: Record<string, unknown> = {};
  if (categoryId) where.categoryId = categoryId;
  if (month) {
    const [year, monthNum] = month.split("-").map(Number);
    const start = new Date(year, monthNum - 1, 1);
    const end = new Date(year, monthNum, 1);
    where.date = { gte: start, lt: end };
  }

  const expenses = await prisma.expense.findMany({
    where,
    include: { category: true },
    orderBy: { date: "desc" },
  });
  res.json(expenses);
});

expensesRouter.post("/", async (req, res) => {
  const parsed = expenseSchema.safeParse(req.body);
  if (!parsed.success) return zodErrorResponse(res, parsed.error);

  const expense = await prisma.expense.create({
    data: parsed.data,
    include: { category: true },
  });
  res.status(201).json(expense);
});

expensesRouter.patch("/:id", async (req, res) => {
  const parsed = expenseUpdateSchema.safeParse(req.body);
  if (!parsed.success) return zodErrorResponse(res, parsed.error);

  try {
    const expense = await prisma.expense.update({
      where: { id: req.params.id },
      data: parsed.data,
      include: { category: true },
    });
    res.json(expense);
  } catch (error) {
    if (isPrismaErrorCode(error, "P2025")) return notFoundResponse(res, "Gasto não encontrado");
    throw error;
  }
});

expensesRouter.delete("/:id", async (req, res) => {
  try {
    await prisma.expense.delete({ where: { id: req.params.id } });
    res.status(204).end();
  } catch (error) {
    if (isPrismaErrorCode(error, "P2025")) return notFoundResponse(res, "Gasto não encontrado");
    throw error;
  }
});
