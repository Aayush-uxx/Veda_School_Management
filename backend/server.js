import express from "express";
import {connectDB } from "./config/db.js"
import dotenv from "dotenv";
import cors from "cors";
import authRoutes from "./routes/authRoutes.js"
import teacherRoutes from "./routes/teacherRoutes.js";
import timetableRoutes from "./routes/timetableRoutes.js";
import leaveRoutes from "./routes/leaveRoutes.js"; 
import dashboardRoutes from "./routes/dashboardRoutes.js"; 
import subjectRoutes from "./routes/subjectRoutes.js";
dotenv.config();
await connectDB();
const app = express();

app.use(cors());
app.use(express.json());
app.use("/api/auth",authRoutes);
app.use("/api/teachers", teacherRoutes); 
app.use("/api/timetable", timetableRoutes);
app.use("/api/leaves", leaveRoutes);
app.use("/api/dashboard", dashboardRoutes);
app.use("/api/subjects", subjectRoutes);
const PORT=process.env.PORT || 5000;
app.listen(PORT,()=>{
    console.log(`Server running on port http://localhost:${PORT}`)
});