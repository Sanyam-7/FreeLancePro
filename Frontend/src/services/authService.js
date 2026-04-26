import axiosInstance from "./axiosInstance";

// SIGNUP
export const registerUser = (data) =>
    axiosInstance.post("/auth/register", data);

// VERIFY OTP (Signup)
export const verifySignupOTP = (data) =>
    axiosInstance.post("/auth/verify-otp", data);

// LOGIN
export const loginUser = (data) =>
    axiosInstance.post("/auth/login", data);

// LOGOUT
export const logoutUser = () =>
    axiosInstance.post("/auth/logout");

// FORGOT PASSWORD (Send OTP)
export const forgotPassword = (data) =>
    axiosInstance.post("/auth/forgot-password", data);

// VERIFY FORGOT PASSWORD OTP
export const verifyForgotOTP = (data) =>
    axiosInstance.post("/auth/verify-forgot-otp", data);

// RESET PASSWORD
export const resetPassword = (data) =>
    axiosInstance.post("/auth/reset-password", data);

// REFRESH TOKEN
export const refreshToken = () =>
    axiosInstance.post("/auth/refresh-token");

// Protected API Example
export const getProfile = () =>
    axiosInstance.get("/user/profile");
