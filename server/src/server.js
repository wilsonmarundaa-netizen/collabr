import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import db from "./config/db.js";
import betRoutes from "./routes/betRotues.js";
import authRoutes from "./routes/authRoutes.js";

dotenv.config();

const app = express();

app.use(cors());
app.use(express.json());
app.use("/api/bets", betRoutes);
app.use("/api/auth", authRoutes);

app.get("/", (req, res) => {
    res.status(200).send("Server is running");
});

const PORT = process.env.PORT || 5000;

async function startServer() {
    try {
        await db.query("SELECT 1");

        const server = app.listen(PORT, () => {
            console.log(`Server running on port ${PORT}`);
        });

        server.on("error", (error) => {
            console.error("Failed to start HTTP server:", error.message);
            process.exitCode = 1;
        });
    } catch (error) {
        console.error("Failed to connect to the database:", error.message);
        process.exitCode = 1;
    }
}

startServer();
