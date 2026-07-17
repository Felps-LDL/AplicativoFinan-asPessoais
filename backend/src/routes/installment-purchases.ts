import { Router } from "express";
import { prisma } from "../lib/prisma";
import { installmentPurchaseSchema } from "../lib/validation";
import { isPrismaErrorCode, notFoundResponse, zodErrorResponse } from "../lib/http";
import { buildInstallments } from "../lib/installments";

export const installmentPurchasesRouter = Router();

installmentPurchasesRouter.get("/", async (_req, res) => {
  const purchases = await prisma.installmentPurchase.findMany({
    include: { category: true, installments: { orderBy: { number: "asc" } } },
    orderBy: { createdAt: "desc" },
  });
  res.json(purchases);
});

installmentPurchasesRouter.post("/", async (req, res) => {
  const parsed = installmentPurchaseSchema.safeParse(req.body);
  if (!parsed.success) return zodErrorResponse(res, parsed.error);

  const { totalAmount, installmentsCount, firstDueDate, ...rest } = parsed.data;
  const installments = buildInstallments(totalAmount, installmentsCount, firstDueDate);

  const purchase = await prisma.installmentPurchase.create({
    data: {
      ...rest,
      totalAmount,
      installmentsCount,
      firstDueDate,
      installments: { create: installments },
    },
    include: { category: true, installments: { orderBy: { number: "asc" } } },
  });

  res.status(201).json(purchase);
});

installmentPurchasesRouter.delete("/:id", async (req, res) => {
  try {
    await prisma.installmentPurchase.delete({ where: { id: req.params.id } });
    res.status(204).end();
  } catch (error) {
    if (isPrismaErrorCode(error, "P2025")) return notFoundResponse(res, "Compra parcelada não encontrada");
    throw error;
  }
});
