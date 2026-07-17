import { Router } from "express";
import { prisma } from "../lib/prisma";
import { incomeSchema, incomeUpdateSchema } from "../lib/validation";
import { isPrismaErrorCode, notFoundResponse, zodErrorResponse } from "../lib/http";

export const incomesRouter = Router();

incomesRouter.get("/", async (req, res) => {
  const month = typeof req.query.month === "string" ? req.query.month : undefined;

  const where: Record<string, unknown> = {};
  if (month) {
    const [year, monthNum] = month.split("-").map(Number);
    const start = new Date(year, monthNum - 1, 1);
    const end = new Date(year, monthNum, 1);
    where.date = { gte: start, lt: end };
  }

  const incomes = await prisma.income.findMany({ where, orderBy: { date: "desc" } });
  res.json(incomes);
});

incomesRouter.post("/", async (req, res) => {
  const parsed = incomeSchema.safeParse(req.body);
  if (!parsed.success) return zodErrorResponse(res, parsed.error);

  const income = await prisma.income.create({ data: parsed.data });
  res.status(201).json(income);
});

incomesRouter.patch("/:id", async (req, res) => {
  const parsed = incomeUpdateSchema.safeParse(req.body);
  if (!parsed.success) return zodErrorResponse(res, parsed.error);

  try {
    const income = await prisma.income.update({ where: { id: req.params.id }, data: parsed.data });
    res.json(income);
  } catch (error) {
    if (isPrismaErrorCode(error, "P2025")) return notFoundResponse(res, "Receita não encontrada");
    throw error;
  }
});

incomesRouter.delete("/:id", async (req, res) => {
  try {
    await prisma.income.delete({ where: { id: req.params.id } });
    res.status(204).end();
  } catch (error) {
    if (isPrismaErrorCode(error, "P2025")) return notFoundResponse(res, "Receita não encontrada");
    throw error;
  }
});
