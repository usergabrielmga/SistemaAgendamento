import { Request, Response } from "express";
import reportService from "../../services/dashboard/report.service";

class ReportController {
    async getReport(req: Request, res: Response) {
        try {
            const { startDate, endDate } = req.query;

            if (!startDate || !endDate) {
                return res.status(400).json({
                    message: "Data inicial e data final são obrigatórias."
                });
            }

            const report = await reportService.getReport(
                String(startDate),
                String(endDate)
            );

            return res.status(200).json(report);

        } catch (error: any) {
            console.error("Erro ao gerar relatório:", error);

            return res.status(400).json({
                message: error.message || "Erro ao gerar relatório."
            });
        }
    }
}

export default new ReportController();