import express from "express";
import cors from "cors";
import dotenv from "dotenv";

import db from "./config/db.js";
import aiRoutes from "./routes/aiRoutes.js";

dotenv.config();

const app = express();

app.use(cors({
    origin: process.env.FRONTEND_URL
}));

app.use(express.json({
    limit: "2mb"
}));

app.get("/", (req, res) => {
    res.send("AI Website Builder API is running!");
});

app.get("/api/health", async (req, res) => {
    try {
        await db.query("SELECT 1");

        res.json({
            server: "Running",
            database: "Connected"
        });

    } catch (error) {
        res.status(500).json({
            server: "Running",
            database: "Disconnected"
        });
    }
});

app.use("/api/ai", aiRoutes);

const PORT = process.env.PORT || 4000;

app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on port ${PORT}`);
});