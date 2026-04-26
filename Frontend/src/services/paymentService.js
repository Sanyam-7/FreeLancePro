import axiosInstance from "./axiosInstance";

/* ---------- CONNECT PAYMENT ACCOUNT ---------- */
export const connectPaymentAccount = (payload) => {
  return axiosInstance.post("/payment/connect", payload);
};

/* ---------- GET PAYMENT CONFIG ---------- */
export const getPaymentConfig = () => {
  return axiosInstance.get("/payment/config");
};

/* ---------- DISCONNECT PAYMENT ACCOUNT ---------- */
export const disconnectPaymentAccount = () => {
  return axiosInstance.post("/payment/disconnect");
};
