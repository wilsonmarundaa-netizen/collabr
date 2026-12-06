import bcrypt from "bcrypt";
import db from "../config/db.js";
import { createAccessToken } from "../utils/accessToken.js";

export async function signupUser(req, res) {
    try {
        const { username, email, password } = req.body;

        if (
            typeof username !== "string" ||
            typeof email !== "string" ||
            typeof password !== "string" ||
            !username.trim() ||
            !email.trim() ||
            password.length < 8
        ) {
            return res.status(400).json({
                message: "Username, email, and a password of at least 8 characters are required"
            });
        }

        const [existingUsers] = await db.query(
            "SELECT id FROM users WHERE username = ? OR email = ?",
            [username.trim(), email.trim()]
        );

        if (existingUsers.length > 0) {
            return res.status(409).json({ message: "User already exists" });
        }

        const hashedPassword = await bcrypt.hash(password, 10);
        const [result] = await db.query(
            "INSERT INTO users (username, email, password) VALUES (?, ?, ?)",
            [username.trim(), email.trim(), hashedPassword]
        );
        const user = { id: result.insertId, username: username.trim(), email: email.trim() };

        return res.status(201).json({
            message: "User created successfully",
            user,
            accessToken: createAccessToken(user)
        });
    } catch (error) {
        return res.status(500).json({ message: "Error creating user", error: error.message });
    }
}

export async function loginUser(req, res) {
    try {
        const { username, password } = req.body;

        if (!username || !password) {
            return res.status(400).json({ message: "Username and password are required" });
        }

        const [users] = await db.query(
            "SELECT id, username, email, password FROM users WHERE username = ?",
            [username]
        );
        const user = users[0];

        if (!user) {
            return res.status(401).json({ message: "Invalid credentials" });
        }

        if (!(await bcrypt.compare(password, user.password))) {
            return res.status(401).json({ message: "Invalid credentials" });
        }

        const publicUser = { id: user.id, username: user.username, email: user.email };

        return res.status(200).json({
            user: publicUser,
            accessToken: createAccessToken(publicUser)
        });
    } catch (error) {
        return res.status(500).json({ message: "Error logging in", error: error.message });
    }
}

export async function currentUser(req, res) {
    try {
        const [users] = await db.query(
            "SELECT id, username, email FROM users WHERE id = ?",
            [req.user.id]
        );

        if (users.length === 0) {
            return res.status(404).json({ message: "User not found" });
        }

        return res.status(200).json({ user: users[0] });
    } catch (error) {
        return res.status(500).json({ message: "Error loading user", error: error.message });
    }
}
