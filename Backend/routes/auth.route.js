import { Router } from "express";
import bcrypt from "bcrypt";
import User from "../models/user.model.js";
import { sendOTPEmail } from "../utils/sendEmail.js";
import { cookieOptions } from "../utils/cookieOptions.js";
import { generateToken , generateRefreshToken} from "../utils/generateToken.js";
import jwt from "jsonwebtoken";

const router = Router();

// LOGIN
router.post("/login", async (req, res) => {
    try {
        const { email, password } = req.body;

        // check user
        const user = await User.findOne({ email });
        if (!user) return res.status(400).json({ message: "User not found" });

        // check OTP status
        if (!user.isVerified)
            return res.status(400).json({ message: "Please verify your email" });

        // match password
        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch)
            return res.status(400).json({ message: "Invalid password" });

        // generate token
        const token = generateToken(user._id);
        const refreshToken = generateRefreshToken(user._id);

        user.refreshToken = refreshToken;
        await user.save();
        console.log(token);
        // send token in cookie
        res.cookie("accessToken", token, {
            ...cookieOptions,
            maxAge: 15 * 60 * 1000
        });

        res.cookie("refreshToken", refreshToken, {
            ...cookieOptions,
            maxAge: 7 * 24 * 60 * 60 * 1000
        });

        return res.json({
            message: "Login successful",
            token,
            user: {
                id: user._id,
                name: user.name,
                email: user.email
            }
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({ message: error.message });
    }
});


router.post('/register', async (req, res) => {
    try {
        const {name, email, password} = req.body;
        const existingUser = await User.findOne({ email });
        console.log(existingUser);
        // console.log(User);
        if(existingUser){
            return res.status(400).json({message: "Email already registered"})
        }
        const hashedPassword = await bcrypt.hash(password, 10);
        const otp = Math.floor(100000 + Math.random()*900000).toString();
        const otpExpire = Date.now() + 10 *60 * 1000;
        const user = await User.create({
            name,
            email,
            password: hashedPassword,
            otp,
            otpExpire,
        });

        await sendOTPEmail(email, otp);

        return res.json({ message: "OTP sent to your email. Please verify.", userId: user.id });

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// VERIFY OTP
router.post("/verify-otp", async (req, res) => {
    try {
        const { email, otp } = req.body;

        const user = await User.findOne({ email });
        if (!user) return res.status(400).json({ message: "User not found" });

        // Check OTP
        if (user.otp !== otp)
            return res.status(400).json({ message: "Invalid OTP" });

        // Check expiry
        if (user.otpExpire < Date.now())
            return res.status(400).json({ message: "OTP expired" });

        // Mark as verified
        user.isVerified = true;
        user.otp = null;
        user.otpExpire = null;

        await user.save();

        return res.json({ message: "Email verified successfully" });

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// FORGOT PASSWORD (Send OTP)
router.post("/forgot-password", async (req, res) => {
    try {
        const { email } = req.body;

        const user = await User.findOne({ email });
        if (!user)
            return res.status(400).json({ message: "User not found" });

        // Generate new OTP
        const otp = Math.floor(100000 + Math.random() * 900000).toString();
        const otpExpire = Date.now() + 10 * 60 * 1000;

        user.otp = otp;
        user.otpExpire = otpExpire;
        await user.save();

        await sendOTPEmail(email, otp);

        res.json({ message: "OTP sent to your email" });

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// VERIFY FORGOT PASSWORD OTP
router.post("/verify-forgot-otp", async (req, res) => {
    try {
        const { email, otp } = req.body;

        const user = await User.findOne({ email });
        if (!user)
            return res.status(400).json({ message: "User not found" });

        if (user.otp !== otp)
            return res.status(400).json({ message: "Invalid OTP" });

        if (user.otpExpire < Date.now())
            return res.status(400).json({ message: "OTP expired" });

        // OTP verified → allow reset
        user.otp = null;
        user.otpExpire = null;
        await user.save();

        res.json({ message: "OTP verified. You can reset your password now." });

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// RESET PASSWORD
router.post("/reset-password", async (req, res) => {
    try {
        const { email, newPassword } = req.body;

        const user = await User.findOne({ email });
        if (!user)
            return res.status(400).json({ message: "User not found" });

        const hashed = await bcrypt.hash(newPassword, 10);

        user.password = hashed;
        await user.save();

        res.json({ message: "Password reset successful" });

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

router.post("/refresh-token", async (req, res) => {
    try {
        const refreshToken = req.cookies.refreshToken;

        if (!refreshToken)
            return res.status(401).json({ message: "Refresh token missing" });

        // check refresh token stored in DB
        const user = await User.findOne({ refreshToken });

        if (!user)
            return res.status(403).json({ message: "Invalid refresh token" });

        // verify refresh token
        jwt.verify(refreshToken, process.env.REFRESH_TOKEN_SECRET);

        // generate new access token
        const newAccessToken = generateToken(user._id);

        // send new access token cookie
        res.cookie("accessToken", newAccessToken, cookieOptions);

        return res.json({ message: "Token refreshed", accessToken: newAccessToken });

    } catch (error) {
        return res.status(403).json({ message: "Expired or invalid refresh token" });
    }
});


router.post("/logout", async (req, res) => {
    const refreshToken = req.cookies.refreshToken;

    if (refreshToken) {
        await User.findOneAndUpdate(
            { refreshToken },
            { refreshToken: null }
        );
    }

    res.clearCookie("accessToken");
    res.clearCookie("refreshToken");

    res.json({ message: "Logged out successfully" });
});



export default router;