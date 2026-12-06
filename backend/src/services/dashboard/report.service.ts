
import { prisma } from "../../lib/prisma";

class ReportService {
    async getReport(startDate: string, endDate: string) {
        const start = new Date(`${startDate}T00:00:00.000Z`);

        const end = new Date(`${endDate}T00:00:00.000Z`);
        end.setUTCDate(end.getUTCDate() + 1);

        if (
            isNaN(start.getTime()) ||
            isNaN(end.getTime()) ||
            start >= end
        ) {
            throw new Error("Período inválido");
        }

        const appointments = await prisma.appointments.findMany({
            where: {
                date: {
                    gte: start,
                    lt: end
                }
            },
            include: {
                clients: true,
                services: true
            },
            orderBy: {
                date: "asc"
            }
        });

        const normalize = (status: string) =>
            status.normalize("NFD")
                .replace(/[\u0300-\u036f]/g, "")
                .trim()
                .toLowerCase();

        // Identifica todos os status considerados realizados
        const isCompleted = (status: string) =>
            [ 
                "realizado",   
            ].includes(normalize(status));

        const completed = appointments.filter(a =>
            isCompleted(a.status)
        );

        const canceled = appointments.filter(a =>
            normalize(a.status) === "cancelado"
        );

        const pending = appointments.filter(a =>
            ["agendado", "pendente"].includes(normalize(a.status))
        );

        const total = appointments.length;

        // Faturamento somente dos serviços realizados
        const revenue = completed.reduce(
            (sum, appointment) =>
                sum + Number(appointment.services.price),
            0
        );

        const uniqueClients = new Set(
            completed.map(a => a.id_client)
        );

        // Agrupamento por serviço
        const servicesMap = new Map();

        appointments.forEach(appointment => {
            const service = appointment.services;

            if (!servicesMap.has(service.id_service)) {
                servicesMap.set(service.id_service, {
                    id: service.id_service,
                    name: service.name,
                    quantity: 0,
                    revenue: 0
                });
            }

            const item = servicesMap.get(service.id_service);

            item.quantity++;

            if (isCompleted(appointment.status)) {
                item.revenue += Number(service.price);
            }
        });

        // Agrupamento por dia
        const dailyMap = new Map();

        appointments.forEach(appointment => {
            const day = appointment.date.toISOString().split("T")[0];

            if (!dailyMap.has(day)) {
                dailyMap.set(day, {
                    date: day,
                    appointments: 0,
                    revenue: 0
                });
            }

            const item = dailyMap.get(day);

            item.appointments++;

            if (isCompleted(appointment.status)) {
                item.revenue += Number(appointment.services.price);
            }
        });

        return {
            period: {
                startDate,
                endDate
            },

            summary: {
                total,
                completed: completed.length,
                canceled: canceled.length,
                pending: pending.length,
                revenue,
                clients: uniqueClients.size
            },

            services: Array.from(servicesMap.values()),
            daily: Array.from(dailyMap.values()),
            appointments
        };
    }
}

export default new ReportService();
