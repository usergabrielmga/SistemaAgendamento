import express from "express";
import { corsConfig } from "./config/cors";
import { authMiddleware } from "./middleware/middleware";

import clientRoutes from "./routes/dashboard/client.routes";
import authRoutes from "./routes/dashboard/auth.routes";
import serviceRoutes from "./routes/dashboard/service.routes";
import appointmentsRoutes from "./routes/dashboard/appointments.routes";
import workingHoursRoutes from "./routes/dashboard/hours.routes";
import blockedDatesRoutes from "./routes/dashboard/blocked.dates.routes";
import dashboardRoutes from "./routes/dashboard/dashbord.routes";
import bookingRoutes from "./routes/agendamento/booking.routes";
import reportRoutes from "./routes/dashboard/report.routes";

const app = express();

app.use(corsConfig);
app.use(express.json());

// ---------- PÚBLICAS ----------
app.get("/", (req, res) => {
  res.status(200).json({ message: "API rodando 🚀" });
});
app.use(authRoutes);      // POST /login
app.use(bookingRoutes);   // /booking/* (cliente final agendando)

// ---------- PROTEGIDAS (tudo abaixo exige token) ----------
app.use(authMiddleware);

app.use(clientRoutes);
app.use(serviceRoutes);
app.use(appointmentsRoutes);
app.use(workingHoursRoutes);
app.use(blockedDatesRoutes);
app.use(reportRoutes);
app.use("/dashboard", dashboardRoutes);

export default app;