import { ReactNode } from "react";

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

        const response = await fetch(
            `${API_URL}?startDate=${startDate}&endDate=${endDate}`,
            {
                method: "GET",
                headers: {
                    "Content-Type": "application/json",
                },
                cache: "no-store",
            }
        );

        if (!response.ok) {
            const error = await response.json();
            throw new Error(error.message || "Erro ao buscar relatório");
        }

        return response.json();
    }
}

export default new ReportService();