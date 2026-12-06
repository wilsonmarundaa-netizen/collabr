import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import db from "./config/db.js";
import betRoutes from "./routes/betRotues.js";
import authRoutes from "./routes/authRoutes.js";
import validateToken from "./middleware/validateToken.js";

dotenv.config();

const app = express();

app.use(cors());
app.use(express.json());
app.use("/api/bets", betRoutes);
app.use("/api/auth", authRoutes);

app.get("/", (req, res) => {
    res.send("Server is running")
})



const PORT = process.env.PORT || 5000

db().then(
app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`)
})
)
