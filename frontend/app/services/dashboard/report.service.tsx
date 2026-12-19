import { ReactNode } from "react";
import api from "../../lib/api";

const API_URL = `${process.env.NEXT_PUBLIC_API_URL}/report`;

export interface ReportData {
    period: {
        startDate: string;
        endDate: string;
    };

    summary: {
        total: number;
        completed: number;
        canceled: number;
        pending: number;
        revenue: number;
        clients: number;
    };

    services: {
        total: ReactNode;
        id: number;
        name: string;
        quantity: number;
        revenue: number;
    }[];

    daily: {
        total: ReactNode;
        date: string;
        appointments: number;
        revenue: number;
    }[];

    appointments: {
        value(value: any): import("react").ReactNode;
        time: ReactNode;
        clientName: ReactNode;
        serviceName: ReactNode;
        id_appointment: number;
        date: string;
        status: string;
        clients: {
            name: string;
        };
        services: {
            name: string;
            price: number;
        };
    }[];
}

class ReportService {
    async getReport(
        startDate: string,
        endDate: string
    ): Promise<ReportData> {
        try {
            const response = await api.get<ReportData>(API_URL, {
                params: { startDate, endDate },
            });

            return response.data;
        } catch (error: any) {
            throw new Error(
                error.response?.data?.message || "Erro ao buscar relatório"
            );
        }
    }
}

export default new ReportService();