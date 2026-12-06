
"use client";

import { ReactNode, useState } from "react";
import { X } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import { AgendaAppointment } from "@/app/types/dashboard/appointments.type";
import { updateAppointmentStatus } from "@/app/services/dashboard/appointments.service";
import ConfirmModal from "./ConfirmModal";

interface Props {
    appointment: AgendaAppointment | null;
    open: boolean;
    onClose: () => void;
}

interface RowProps {
    label: string;
    value: string | number | ReactNode;
}

function Row({ label, value }: RowProps) {
    return (
        <div className="flex items-center justify-between rounded-2xl bg-slate-50 px-4 py-3">
            <p className="text-sm font-medium text-slate-500">{label}</p>
            <p className="text-sm font-semibold text-slate-900">{value}</p>
        </div>
    );
}

export default function AppointmentModal({ appointment, open, onClose }: Props) {
    const queryClient = useQueryClient();

    const [confirmOpen, setConfirmOpen] = useState(false);
    const [loading, setLoading] = useState(false);
    const [newStatus, setNewStatus] = useState<"Realizado" | "Cancelado">("Realizado");

    if (!open || !appointment) return null;

    function handleConfirm(status: "Realizado" | "Cancelado") {
        setNewStatus(status);
        setConfirmOpen(true);
    }

    async function handleUpdateStatus() {
        if (!appointment) return;

        try {
            setLoading(true);

            await updateAppointmentStatus(
                appointment.id_appointment,
                newStatus
            );

            await queryClient.invalidateQueries({
                queryKey: ["agenda"],
            });

            await queryClient.invalidateQueries({
                queryKey: ["dashboard-stats"],
            });

            setConfirmOpen(false);
            onClose();
        } catch (error) {
            console.error(error);
            alert("Erro ao atualizar o status.");
        } finally {
            setLoading(false);
        }
    }

    return (
        <>
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/25 backdrop-blur-[2px] p-4 font-sans">
                <div className="relative w-full max-w-[450px] max-h-[90vh] overflow-y-auto rounded-[28px] bg-white shadow-2xl px-5 py-6 md:px-8 md:py-7 animate-in fade-in zoom-in-95">

                    <button
                        onClick={onClose}
                        className="absolute right-5 top-5 md:right-7 md:top-7 text-gray-500 hover:text-black transition cursor-pointer"
                    >
                        <X size={20} />
                    </button>

                    <div className="mb-1">
                        <span
                            className={`inline-flex rounded-full px-3 py-1 text-[11px] md:text-xs font-medium font-sans ${
                                appointment.status === "Realizado"
                                    ? "bg-sky-100 text-sky-700"
                                    : appointment.status === "Cancelado"
                                    ? "bg-gray-100 text-gray-600"
                                    : "bg-orange-100 text-orange-600"
                            }`}
                        >
                            {appointment.status}
                        </span>
                    </div>

                    <h2 className="text-2xl md:text-[30px] font-semibold font-serif text-[#1B120D] pr-8">
                        Detalhes do agendamento
                    </h2>

                    <div className="mt-6 md:mt-8 space-y-4 md:space-y-5">
                        <Row label="Cliente" value={appointment.client} />
                       <Row
                            label="Telefone"
                            value={
                                appointment.telephone
                                    ? appointment.telephone.replace(/\D/g, "").replace(
                                        /^(\d{2})(\d{4,5})(\d{4})$/,
                                        "($1) $2-$3"
                                    )
                                    : ""
                            }
                        />
                        <Row
                            label="Serviço"
                            value={
                                <span>
                                    {appointment.service}

                                    {appointment.serviceDescription && (
                                        <>
                                            <span className="mx-1 text-slate-400">·</span>
                                            <span className="font-medium ">
                                                {appointment.serviceDescription}
                                            </span>
                                        </>
                                    )}
                                </span>
                            }
                        />

                        <Row
                            label="Data"
                            value={
                                appointment.date
                                    ? new Date(appointment.date).toLocaleDateString("pt-BR", {
                                        timeZone: "UTC",
                                    })
                                    : ""
                            }
                        />

                        <Row label="Horário" value={appointment.hour} />
                        <Row label="Valor" value={`R$ ${appointment.price}`} />
                    </div>

                    <div className="my-6 md:my-7 h-px bg-gray-200" />

                    <div className="flex items-center justify-between gap-3">

                        <div>
                            {appointment.status !== "Cancelado" &&
                                appointment.status !== "Realizado" && (
                                    <button
                                        onClick={() => handleConfirm("Cancelado")}
                                        className="rounded-lg bg-gray-100 px-3 py-2 md:px-5 text-sm font-medium text-gray-600 hover:bg-gray-200 transition cursor-pointer"
                                    >
                                        Cancelar
                                    </button>
                                )}
                        </div>

                        <div className="flex items-center gap-2">

                            {appointment.status !== "Realizado" &&
                                appointment.status !== "Cancelado" && (
                                    <button
                                        onClick={() => handleConfirm("Realizado")}
                                        className="rounded-lg bg-green-600 px-3 py-2 md:px-5 text-sm font-medium text-white hover:bg-green-700 transition cursor-pointer"
                                    >
                                        Realizado
                                    </button>
                                )}

                            <button
                                onClick={onClose}
                                className="rounded-lg bg-red-50 px-4 py-2 md:px-5 text-sm font-medium text-red-500 hover:bg-red-100 transition cursor-pointer"
                            >
                                Fechar
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            <ConfirmModal
                open={confirmOpen}
                loading={loading}
                title={
                    newStatus === "Cancelado"
                        ? "Cancelar agendamento?"
                        : "Concluir agendamento?"
                }
                description={
                    newStatus === "Cancelado"
                        ? "Tem certeza que deseja cancelar este agendamento?"
                        : "Tem certeza que deseja marcar este agendamento como realizado?"
                }
                confirmText={
                    newStatus === "Cancelado"
                        ? "Sim, cancelar"
                        : "Sim, concluir"
                }
                cancelText="Voltar"
                onClose={() => setConfirmOpen(false)}
                onConfirm={handleUpdateStatus}
            />
        </>
    );
}
