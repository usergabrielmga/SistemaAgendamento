
import { prisma } from "../../lib/prisma";

class BlockedDatesService {
    // DATE: salva somente o dia, sem deslocamento de fuso horário.
    private formatDate(date: string): Date {
        const [year, month, day] = date.split("-").map(Number);

        return new Date(Date.UTC(year, month - 1, day));
    }

    // TIME: salva o horário utilizando UTC.
    private formatTime(time?: string | null): Date | null {
        if (!time || time.trim() === "") {
            return null;
        }

        const [hour, minute, second = "00"] = time.split(":");

        return new Date(
            Date.UTC(
                1970,
                0,
                1,
                Number(hour),
                Number(minute),
                Number(second),
                0
            )
        );
    }

    // Formata DATE sem alterar o dia.
    private formatDateResponse(date: Date): string {
        return date.toISOString().slice(0, 10);
    }

    // Formata TIME sem deslocamento de fuso horário.
    private formatTimeResponse(date: Date | null): string | null {
        if (!date) {
            return null;
        }

        const hours = String(date.getUTCHours()).padStart(2, "0");
        const minutes = String(date.getUTCMinutes()).padStart(2, "0");

        return `${hours}:${minutes}`;
    }

    async createBlockedDate(
        block_date: string,
        start_time: string | null,
        end_time: string | null,
        reason: string
    ) {
        try {
            const blockedDate = await prisma.blocked_dates.create({
                data: {
                    block_date: this.formatDate(block_date),
                    start_time: this.formatTime(start_time),
                    end_time: this.formatTime(end_time),
                    reason,
                },
            });

            return {
                id_block: blockedDate.id_block,
                block_date: this.formatDateResponse(blockedDate.block_date),
                start_time: this.formatTimeResponse(blockedDate.start_time),
                end_time: this.formatTimeResponse(blockedDate.end_time),
                reason: blockedDate.reason,
            };
        } catch (error) {
            console.error("Erro ao criar bloqueio:", error);
            throw error;
        }
    }

    async getAllBlockedDates() {
        try {
            const blockedDates = await prisma.blocked_dates.findMany({
                orderBy: {
                    block_date: "asc",
                },
            });

            return blockedDates.map((blockedDate) => ({
                id_block: blockedDate.id_block,
                block_date: this.formatDateResponse(blockedDate.block_date),
                start_time: this.formatTimeResponse(blockedDate.start_time),
                end_time: this.formatTimeResponse(blockedDate.end_time),
                reason: blockedDate.reason,
            }));
        } catch (error) {
            console.error("Erro ao buscar bloqueios:", error);
            throw error;
        }
    }

    async updateBlockedDate(
        id_block: number,
        block_date: string,
        start_time: string | null,
        end_time: string | null,
        reason: string
    ) {
        try {
            const blockedDate = await prisma.blocked_dates.update({
                where: {
                    id_block,
                },
                data: {
                    block_date: this.formatDate(block_date),
                    start_time: this.formatTime(start_time),
                    end_time: this.formatTime(end_time),
                    reason,
                },
            });

            return {
                id_block: blockedDate.id_block,
                block_date: this.formatDateResponse(blockedDate.block_date),
                start_time: this.formatTimeResponse(blockedDate.start_time),
                end_time: this.formatTimeResponse(blockedDate.end_time),
                reason: blockedDate.reason,
            };
        } catch (error) {
            console.error("Erro ao atualizar bloqueio:", error);
            throw error;
        }
    }

    async deleteBlockedDate(id_block: number) {
        try {
            await prisma.blocked_dates.delete({
                where: {
                    id_block,
                },
            });
        } catch (error) {
            console.error("Erro ao excluir bloqueio:", error);
            throw new Error("Erro ao excluir data bloqueada.");
        }
    }
}

export default new BlockedDatesService();
