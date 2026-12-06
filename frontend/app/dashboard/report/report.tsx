"use client";

import { useEffect, useState } from "react";
import { CalendarDays, ChartNoAxesCombined, Users, CheckCircle2, XCircle, Clock, DollarSign } from "lucide-react";
import reportService, {
    ReportData
} from "@/app/services/dashboard/report.service";

export default function ReportsPage() {
    const today = new Date().toLocaleDateString("en-CA");

    const [startDate, setStartDate] = useState(
        `${today.substring(0, 7)}-01`
    );

    const [endDate, setEndDate] = useState(today);

    const [report, setReport] = useState<ReportData | null>(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    async function loadReport() {
        try {
            setLoading(true);
            setError("");

            const data = await reportService.getReport(
                startDate,
                endDate
            );

            setReport(data);
        } catch (err: any) {
            setError(err.message || "Erro ao carregar relatório");
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        loadReport();
    }, []);

    const money = (value: number) =>
        Number(value).toLocaleString("pt-BR", {
            style: "currency",
            currency: "BRL"
        });

    const formatDate = (date: string) =>
        new Date(`${date.substring(0, 10)}T12:00:00`)
            .toLocaleDateString("pt-BR");

    return (
        <section className="w-full min-w-0 max-w-[1100px] mx-auto px-3 sm:px-5 md:px-7 lg:px-8 xl:px-10 2xl:px-12 space-y-6 md:space-y-8 pb-8">

            {/* CABEÇALHO */}
            <div>
                <h1 className="text-[26px] md:text-[30px] font-serif font-bold text-black">
                    Relatórios
                </h1>

                <p className="text-sm text-gray-600 mt-1">
                    Acompanhe os resultados do seu negócio por período.
                </p>
            </div>

            {/* FILTROS */}
            <div className="bg-white rounded-3xl border p-4 sm:p-5 md:p-6 min-w-0">

                <div className="flex items-center gap-2 mb-5">
                    <CalendarDays size={19} className="text-[#4D2615]" />

                    <h2 className="font-semibold text-black">
                        Filtrar período
                    </h2>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-[1fr_1fr_auto] gap-4 items-end">

                    <div className="min-w-0">
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            Data inicial
                        </label>

                        <input
                            type="date"
                            value={startDate}
                            onChange={(e) => setStartDate(e.target.value)}
                            className="w-full min-w-0 border border-gray-300 rounded-xl px-3 py-2.5 text-sm text-black outline-none focus:border-[#4D2615] focus:ring-1 focus:ring-[#4D2615]"
                        />
                    </div>

                    <div className="min-w-0">
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            Data final
                        </label>

                        <input
                            type="date"
                            value={endDate}
                            onChange={(e) => setEndDate(e.target.value)}
                            className="w-full min-w-0 border border-gray-300 rounded-xl px-3 py-2.5 text-sm text-black outline-none focus:border-[#4D2615] focus:ring-1 focus:ring-[#4D2615]"
                        />
                    </div>

                    <button
                        onClick={loadReport}
                        disabled={loading || !startDate || !endDate || startDate > endDate}
                        className="w-full lg:w-auto bg-[#4D2615] text-white px-7 py-2.5 rounded-xl text-sm font-medium hover:bg-[#63351F] transition disabled:opacity-50 cursor-pointer disabled:cursor-not-allowed"
                    >
                        {loading ? "Buscando..." : "Gerar relatório"}
                    </button>
                </div>
            </div>

            {/* ERRO */}
            {error && (
                <div className="bg-red-50 border border-red-200 text-red-700 p-4 rounded-2xl text-sm">
                    {error}
                </div>
            )}

            {/* CARREGAMENTO */}
            {loading && (
                <div className="bg-white rounded-3xl border p-6 text-center">
                    <p className="text-sm font-medium text-gray-700">
                        Carregando relatório...
                    </p>
                </div>
            )}

            {report && !loading && (
                <>
                    {/* INDICADORES */}
                    <div className="space-y-4 min-w-0">

                        <div className="flex items-center gap-2">
                            <ChartNoAxesCombined size={20} className="text-[#4D2615]" />

                            <h2 className="text-lg font-serif font-bold text-black">
                                Visão geral
                            </h2>
                        </div>

                        <div className="grid grid-cols-2 xl:grid-cols-3 gap-3 md:gap-5 min-w-0">

                            <Card
                                title="Agendamentos"
                                value={report.summary.total}
                                icon={<CalendarDays size={20} />}
                            />

                            <Card
                                title="Realizados"
                                value={report.summary.completed}
                                icon={<CheckCircle2 size={20} />}
                            />

                            <Card
                                title="Cancelados"
                                value={report.summary.canceled}
                                icon={<XCircle size={20} />}
                            />

                            <Card
                                title="Pendentes"
                                value={report.summary.pending}
                                icon={<Clock size={20} />}
                            />

                            <Card
                                title="Faturamento"
                                value={money(report.summary.revenue)}
                                icon={<DollarSign size={20} />}
                            />

                            <Card
                                title="Clientes atendidos"
                                value={report.summary.clients}
                                icon={<Users size={20} />}
                            />

                        </div>
                    </div>

                    {/* HISTÓRICO */}
                    <ReportSection
                        title="Histórico de agendamentos"
                        description="Consulte os atendimentos e seus respectivos status."
                    >
                        <div className="overflow-x-auto w-full">
                            <table className="w-full min-w-[650px] text-sm text-left">

                                <thead className="bg-[#F8F6F2] text-[#4D2615]">
                                    <tr>
                                        <th className="px-4 py-3 font-semibold">Data</th>
                                        <th className="px-4 py-3 font-semibold">Cliente</th>
                                        <th className="px-4 py-3 font-semibold">Serviço</th>
                                        <th className="px-4 py-3 font-semibold">Status</th>
                                        <th className="px-4 py-3 font-semibold">Valor</th>
                                    </tr>
                                </thead>

                                <tbody>
                                    {report.appointments.map((appointment) => (
                                        <tr
                                            key={appointment.id_appointment}
                                            className="border-b border-gray-100 hover:bg-[#FAF9F7] transition"
                                        >
                                            <td className="px-4 py-4 text-gray-800 whitespace-nowrap">
                                                {formatDate(appointment.date)}
                                            </td>

                                            <td className="px-4 py-4 font-medium text-black">
                                                {appointment.clients.name}
                                            </td>

                                            <td className="px-4 py-4 text-gray-800">
                                                {appointment.services.name}
                                            </td>

                                            <td className="px-4 py-4">
                                                <StatusBadge status={appointment.status} />
                                            </td>

                                            <td className="px-4 py-4 font-semibold text-black whitespace-nowrap">
                                                {money(Number(appointment.services.price))}
                                            </td>
                                        </tr>
                                    ))}

                                    {report.appointments.length === 0 && (
                                        <tr>
                                            <td colSpan={5} className="p-5 text-center text-gray-600">
                                                Nenhum agendamento encontrado.
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </ReportSection>
                </>
            )}
        </section>
    );
}

function Card({
    title,
    value,
    icon
}: {
    title: string;
    value: string | number;
    icon: React.ReactNode;
}) {
    return (
        <div className="min-w-0 bg-white rounded-3xl border p-4 md:p-6 flex flex-col justify-between min-h-[115px] md:min-h-[145px]">

            <div className="flex items-center justify-between gap-2">
                <p className="text-xs sm:text-sm font-medium text-gray-700">
                    {title}
                </p>

                <div className="flex-shrink-0 text-[#8B4513] bg-[#F8F6F2] p-2 rounded-xl">
                    {icon}
                </div>
            </div>

            <h2 className="text-xl sm:text-2xl md:text-3xl font-bold text-black mt-3 break-words">
                {value}
            </h2>
        </div>
    );
}

function ReportSection({
    title,
    description,
    children
}: {
    title: string;
    description: string;
    children: React.ReactNode;
}) {
    return (
        <div className="w-full min-w-0 bg-white rounded-3xl border p-4 sm:p-5 md:p-6 space-y-5">

            <div>
                <h2 className="text-lg font-serif font-bold text-black">
                    {title}
                </h2>

                <p className="text-sm text-gray-600 mt-1">
                    {description}
                </p>
            </div>

            {children}
        </div>
    );
}

function StatusBadge({ status }: { status: string }) {
    const styles: Record<string, string> = {
    Realizado: "bg-green-100 text-green-800",
    Cancelado: "bg-gray-100 text-gray-700",
    Pendente: "bg-orange-100 text-orange-800",
    };

    return (
        <span
            className={`inline-flex items-center rounded-full px-3 py-1.5 text-xs font-semibold whitespace-nowrap ${
                styles[status] || "bg-gray-100 text-gray-700"
            }`}
        >
            {status}
        </span>
    );
}