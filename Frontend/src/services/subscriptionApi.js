import axiosInstance from "./axiosInstance";

/* Get current subscription */
export const getSubscriptionApi = () =>
  axiosInstance.get("/subscriptions/me");
export const getCurrentUserApi = () =>
  axiosInstance.get("/payments/me");

/* Create order (Razorpay) */
export const createSubscriptionOrderApi = (data) =>
  axiosInstance.post("/payments/create-order", data);

/* Verify payment */
export const verifySubscriptionPaymentApi = (data) =>
  axiosInstance.post("/payments/verify-payment", data);

/* Get payment history */
export const getPaymentHistoryApi = () =>
  axiosInstance.get("/payments/history");