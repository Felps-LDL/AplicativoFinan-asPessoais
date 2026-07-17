import { Router } from "express";
import { prisma } from "../lib/prisma";
import { installmentUpdateSchema } from "../lib/validation";
import { isPrismaErrorCode, notFoundResponse, zodErrorResponse } from "../lib/http";

export const installmentsRouter = Router();

installmentsRouter.patch("/:id", async (req, res) => {
  const parsed = installmentUpdateSchema.safeParse(req.body);
  if (!parsed.success) return zodErrorResponse(res, parsed.error);

  try {
    const installment = await prisma.installment.update({
      where: { id: req.params.id },
      data: parsed.data,
    });
    res.json(installment);
  } catch (error) {
    if (isPrismaErrorCode(error, "P2025")) return notFoundResponse(res, "Parcela não encontrada");
    throw error;
  }
});
