import { Router } from "express";
import ReportController from "../../controller/dashboard/report.controller";

const router = Router();

router.get("/report", ReportController.getReport);

export default router;