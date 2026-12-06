
import { Prisma } from "@prisma/client";

type Transaction = Prisma.TransactionClient;

interface ServiceData {
    id_service: number;
    duration: number;
}

interface WorkingHourData {
    day_of_week: number;
    is_active: boolean;
    start_time: Date | null;
    end_time: Date | null;
}

interface AppointmentData {
    date: Date;
    hour: Date;
    services: {
        duration: number;
    };
}

interface BlockedDateData {
    block_date: Date;
    start_time: Date | null;
    end_time: Date | null;
}

interface AvailabilityContext {
    service: ServiceData;
    workingHours: WorkingHourData[];
    appointments: AppointmentData[];
    blockedDates: BlockedDateData[];
}

function formatUtcTime(date: Date): string {
    const hours = String(date.getUTCHours()).padStart(2, "0");
    const minutes = String(date.getUTCMinutes()).padStart(2, "0");

    return `${hours}:${minutes}`;
}

function formatUtcDate(date: Date): string {
    const year = date.getUTCFullYear();
    const month = String(date.getUTCMonth() + 1).padStart(2, "0");
    const day = String(date.getUTCDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
}

/**
 * Recebe uma data construída a partir dos componentes locais
 * (ano, mês e dia) e normaliza para UTC.
 */
function normalizeInputDate(date: Date): Date {
    return new Date(
        Date.UTC(
            date.getFullYear(),
            date.getMonth(),
            date.getDate()
        )
    );
}

async function loadAvailabilityContext(
    tx: Transaction,
    serviceId: number,
    month: number,
    year: number
): Promise<AvailabilityContext> {
    const firstDay = new Date(Date.UTC(year, month - 1, 1));
    const lastDay = new Date(Date.UTC(year, month, 0));

    const [service, workingHours, appointments, blockedDates] =
        await Promise.all([
            tx.services.findUnique({
                where: {
                    id_service: serviceId,
                },
                select: {
                    id_service: true,
                    duration: true,
                },
            }),

            tx.working_hours.findMany(),

            tx.appointments.findMany({
                where: {
                    status: "Agendado",
                    date: {
                        gte: firstDay,
                        lte: lastDay,
                    },
                },
                include: {
                    services: {
                        select: {
                            duration: true,
                        },
                    },
                },
            }),

            tx.blocked_dates.findMany({
                where: {
                    block_date: {
                        gte: firstDay,
                        lte: lastDay,
                    },
                },
            }),
        ]);

    if (!service) {
        throw new Error("Serviço não encontrado.");
    }

    return {
        service,
        workingHours,
        appointments,
        blockedDates,
    };
}

export async function getAvailableDaysService(
    tx: Transaction,
    serviceId: number,
    month: number,
    year: number
) {
    const context = await loadAvailabilityContext(
        tx,
        serviceId,
        month,
        year
    );

    const firstDay = new Date(Date.UTC(year, month - 1, 1));
    const lastDay = new Date(Date.UTC(year, month, 0));

    const availableDays: string[] = [];

    for (
        let day = new Date(firstDay);
        day <= lastDay;
        day.setUTCDate(day.getUTCDate() + 1)
    ) {
        if (getAvailableHours(day, context).length > 0) {
            availableDays.push(formatUtcDate(day));
        }
    }

    return availableDays;
}

export async function getAvailableHoursService(
    tx: Transaction,
    serviceId: number,
    date: Date
) {
    const normalizedDate = normalizeInputDate(date);

    const context = await loadAvailabilityContext(
        tx,
        serviceId,
        normalizedDate.getUTCMonth() + 1,
        normalizedDate.getUTCFullYear()
    );

    return getAvailableHours(normalizedDate, context);
}

function getAvailableHours(
    date: Date,
    context: AvailabilityContext
): string[] {
    const currentDate = formatUtcDate(date);

    const workingHours = context.workingHours.find(
        (workingHour) =>
            workingHour.day_of_week === date.getUTCDay()
    );

    if (
        !workingHours ||
        !workingHours.is_active ||
        !workingHours.start_time ||
        !workingHours.end_time
    ) {
        return [];
    }

    const appointments = context.appointments.filter(
        (appointment) =>
            formatUtcDate(appointment.date) === currentDate
    );

    const blockedDates = context.blockedDates.filter(
        (blocked) =>
            formatUtcDate(blocked.block_date) === currentDate
    );

    const slots = generateTimeSlots(
        workingHours.start_time,
        workingHours.end_time
    );

    return slots.filter((slot) => {
        const appointmentConflict = hasAppointmentConflict(
            slot,
            context.service.duration,
            appointments
        );

        const blockedConflict = hasBlockedConflict(
            slot,
            context.service.duration,
            blockedDates
        );

        const fitsWorkingHours = finishesWithinWorkingHours(
            slot,
            context.service.duration,
            workingHours.end_time!
        );

        return (
            !appointmentConflict &&
            !blockedConflict &&
            fitsWorkingHours
        );
    });
}

function hasAppointmentConflict(
    slot: string,
    serviceDuration: number,
    appointments: AppointmentData[]
): boolean {
    const [hours, minutes] = slot.split(":").map(Number);

    const slotStart = hours * 60 + minutes;
    const slotEnd = slotStart + serviceDuration;

    for (const appointment of appointments) {
        const [appointmentHours, appointmentMinutes] =
            formatUtcTime(appointment.hour).split(":").map(Number);

        const appointmentStart =
            appointmentHours * 60 + appointmentMinutes;

        const appointmentEnd =
            appointmentStart + appointment.services.duration;

        if (
            slotStart < appointmentEnd &&
            slotEnd > appointmentStart
        ) {
            return true;
        }
    }

    return false;
}

function hasBlockedConflict(
    slot: string,
    serviceDuration: number,
    blockedDates: BlockedDateData[]
): boolean {
    const [hours, minutes] = slot.split(":").map(Number);

    const slotStart = hours * 60 + minutes;
    const slotEnd = slotStart + serviceDuration;

    for (const blocked of blockedDates) {
        // Se não houver início ou fim, o dia inteiro está bloqueado.
        if (!blocked.start_time || !blocked.end_time) {
            return true;
        }

        // Os horários foram armazenados em UTC.
        const blockedStart =
            blocked.start_time.getUTCHours() * 60 +
            blocked.start_time.getUTCMinutes();

        const blockedEnd =
            blocked.end_time.getUTCHours() * 60 +
            blocked.end_time.getUTCMinutes();

        if (
            slotStart < blockedEnd &&
            slotEnd > blockedStart
        ) {
            return true;
        }
    }

    return false;
}

function finishesWithinWorkingHours(
    slot: string,
    serviceDuration: number,
    endTime: Date
): boolean {
    const [hours, minutes] = slot.split(":").map(Number);

    const slotEnd =
        hours * 60 +
        minutes +
        serviceDuration;

    const workingEnd =
        endTime.getUTCHours() * 60 +
        endTime.getUTCMinutes();

    return slotEnd <= workingEnd;
}

function generateTimeSlots(
    startTime: Date,
    endTime: Date,
    interval: number = 30
): string[] {
    const slots: string[] = [];

    let current =
        startTime.getUTCHours() * 60 +
        startTime.getUTCMinutes();

    const end =
        endTime.getUTCHours() * 60 +
        endTime.getUTCMinutes();

    while (current < end) {
        const hours = String(Math.floor(current / 60)).padStart(2, "0");
        const minutes = String(current % 60).padStart(2, "0");

        slots.push(`${hours}:${minutes}`);

        current += interval;
    }

    return slots;
}
