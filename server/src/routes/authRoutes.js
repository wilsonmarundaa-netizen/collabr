import express from "express";
import { signupUser, loginUser, currentUser } from "../controllers/authController.js";
import validateToken from "../middleware/validateToken.js";

const router = express.Router();

router.post("/signup_user", signupUser);
router.post("/login_user", loginUser);
router.get("/current_user", validateToken, currentUser);

export default router;
