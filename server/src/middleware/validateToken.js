import { verifyAccessToken } from "../utils/accessToken.js";

const validateToken = (req, res, next) => {
    const authHeader = req.headers.authorization

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
        return res.status(401).json({
            message: "Invalid token or token missing"
        })
    }

    const token = authHeader.slice("Bearer ".length).trim()

    if (!token) {
        return res.status(401).json({
            message: "Invalid token or token missing"
        })
    }

    try {
        const decoded = verifyAccessToken(token)
        if (!decoded.user || !decoded.user.id) {
            return res.status(401).json({
                message: "User is not authorized"
            })
        }

        req.user = decoded.user
        return next()
    } catch (error) {
        return res.status(401).json({
            message: "User is not authorized"
        })
    }
}

export default validateToken