import { Router } from "express";
import { prisma } from "../lib/prisma";
import { categorySchema, categoryUpdateSchema } from "../lib/validation";
import { conflictResponse, isPrismaErrorCode, notFoundResponse, zodErrorResponse } from "../lib/http";

export const categoriesRouter = Router();

categoriesRouter.get("/", async (_req, res) => {
  const categories = await prisma.category.findMany({ orderBy: { name: "asc" } });
  res.json(categories);
});

categoriesRouter.post("/", async (req, res) => {
  const parsed = categorySchema.safeParse(req.body);
  if (!parsed.success) return zodErrorResponse(res, parsed.error);

  try {
    const category = await prisma.category.create({ data: parsed.data });
    res.status(201).json(category);
  } catch (error) {
    if (isPrismaErrorCode(error, "P2002")) {
      return conflictResponse(res, "Já existe uma categoria com esse nome");
    }
    throw error;
  }
});

categoriesRouter.patch("/:id", async (req, res) => {
  const parsed = categoryUpdateSchema.safeParse(req.body);
  if (!parsed.success) return zodErrorResponse(res, parsed.error);

  try {
    const category = await prisma.category.update({
      where: { id: req.params.id },
      data: parsed.data,
    });
    res.json(category);
  } catch (error) {
    if (isPrismaErrorCode(error, "P2025")) return notFoundResponse(res, "Categoria não encontrada");
    if (isPrismaErrorCode(error, "P2002")) return conflictResponse(res, "Já existe uma categoria com esse nome");
    throw error;
  }
});

categoriesRouter.delete("/:id", async (req, res) => {
  try {
    await prisma.category.delete({ where: { id: req.params.id } });
    res.status(204).end();
  } catch (error) {
    if (isPrismaErrorCode(error, "P2025")) return notFoundResponse(res, "Categoria não encontrada");
    if (isPrismaErrorCode(error, "P2003")) {
      return conflictResponse(
        res,
        "Não é possível excluir: existem gastos ou compras parceladas usando essa categoria"
      );
    }
    throw error;
  }
});
