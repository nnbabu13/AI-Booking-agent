import { Router, type IRouter } from "express";
import healthRouter from "./health";
import businessesRouter from "./businesses";
import staffRouter from "./staff";
import servicesRouter from "./services";
import appointmentsRouter from "./appointments";
import customersRouter from "./customers";
import conversationsRouter from "./conversations";
import integrationsRouter from "./integrations";
import aiConfigRouter from "./ai-config";
import faqsRouter from "./faqs";
import analyticsRouter from "./analytics";
import subscriptionRouter from "./subscription";
import simulateRouter from "./simulate";

const router: IRouter = Router();

router.use(healthRouter);
router.use(businessesRouter);
router.use(staffRouter);
router.use(servicesRouter);
router.use(appointmentsRouter);
router.use(customersRouter);
router.use(conversationsRouter);
router.use(integrationsRouter);
router.use(aiConfigRouter);
router.use(faqsRouter);
router.use(analyticsRouter);
router.use(subscriptionRouter);
router.use(simulateRouter);

export default router;
