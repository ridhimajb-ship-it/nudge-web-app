import { Router, type IRouter } from "express";
import healthRouter from "./health";
import authRouter from "./auth";
import expensesRouter from "./expenses";
import reflectionsRouter from "./reflections";
import dashboardRouter from "./dashboard";
import insightsRouter from "./insights";
import personalityRouter from "./personality";
import challengesRouter from "./challenges";
import monthlyReflectionRouter from "./monthlyReflection";

const router: IRouter = Router();

router.use(healthRouter);
router.use(authRouter);
router.use(expensesRouter);
router.use(reflectionsRouter);
router.use(dashboardRouter);
router.use(insightsRouter);
router.use(personalityRouter);
router.use(challengesRouter);
router.use(monthlyReflectionRouter);

export default router;
