import type { Response } from "express";
import type { ZodError } from "zod";

export function zodErrorResponse(res: Response, error: ZodError) {
  res.status(400).json({ error: "Dados inválidos", issues: error.issues });
}

export function notFoundResponse(res: Response, message = "Não encontrado") {
  res.status(404).json({ error: message });
}

export function conflictResponse(res: Response, message: string) {
  res.status(409).json({ error: message });
}

/** Prisma error codes: https://www.prisma.io/docs/orm/reference/error-reference */
export function isPrismaErrorCode(error: unknown, code: string): boolean {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    (error as { code: unknown }).code === code
  );
}
