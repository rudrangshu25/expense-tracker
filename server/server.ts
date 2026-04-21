import cors from "cors";
import express from "express";

import { connectToDatabase } from "./config/db";
import { env } from "./config/env";
import { errorMiddleware, notFoundMiddleware } from "./middlewares/error.middleware";
import { budgetRouter } from "./modules/budget/budget.routes";
import { categoryRouter } from "./modules/category/category.routes";
import { transactionRouter } from "./modules/transaction/transaction.routes";
import { userSettingRouter } from "./modules/user-setting/user-setting.routes";
import { userAuthRouter } from "./modules/user/user.routes";

const app = express();

app.use(cors());
app.use(express.json());

app.get("/", (_req, res) => {
	res.json({ message: "Expense Tracker API is running" });
});

app.get("/api/health", (_req, res) => {
	res.json({
		status: "ok",
		timestamp: new Date().toISOString(),
	});
});

app.use("/api/auth", userAuthRouter);
app.use("/api/transactions", transactionRouter);
app.use("/api/budget", budgetRouter);
app.use("/api/settings", userSettingRouter);
app.use("/api/categories", categoryRouter);
app.use(notFoundMiddleware);
app.use(errorMiddleware);

const startServer = async (): Promise<void> => {
	await connectToDatabase();
	app.listen(env.PORT, () => {
		console.log(`Server running at http://localhost:${env.PORT}`);
	});
};

void startServer().catch((error: unknown) => {
	console.error("Failed to start server", error);
	process.exit(1);
});

export { app };
