import "dotenv/config";
import express, { type NextFunction, type Request, type Response } from "express";
import cors from "cors";
import { categoriesRouter } from "./routes/categories";
import { expensesRouter } from "./routes/expenses";
import { incomesRouter } from "./routes/incomes";
import { installmentPurchasesRouter } from "./routes/installment-purchases";
import { installmentsRouter } from "./routes/installments";

const app = express();

app.use(cors({ origin: process.env.FRONTEND_URL ?? "http://localhost:3000" }));
app.use(express.json());

app.use("/api/categories", categoriesRouter);
app.use("/api/expenses", expensesRouter);
app.use("/api/incomes", incomesRouter);
app.use("/api/installment-purchases", installmentPurchasesRouter);
app.use("/api/installments", installmentsRouter);

app.use((err: unknown, _req: Request, res: Response, _next: NextFunction) => {
  console.error(err);
  res.status(500).json({ error: "Erro interno" });
});

const port = Number(process.env.PORT ?? 3001);
app.listen(port, () => {
  console.log(`API rodando em http://localhost:${port}`);
});
