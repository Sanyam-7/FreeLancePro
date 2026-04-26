import jwt from "jsonwebtoken";
import User from "../models/user.model.js";

export const authMiddleware = async (req, res, next) => {
    try {
        const token = req.cookies.accessToken;

        if (!token) {
            return res.status(401).json({ message: "Unauthorized: No token" });
        }

        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        // Attach logged-in user to req
        req.user = await User.findById(decoded.id).select("-password");

        next();

    } catch (error) {
        console.log(error);
        return res.status(403).json({ message: "Invalid or expired token" });
    }
};
