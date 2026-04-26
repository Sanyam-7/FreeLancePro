import axiosInstance from "./axiosInstance";

export const createInvoice = (data) =>
  axiosInstance.post("/invoices", data);

export const getInvoices = () =>
  axiosInstance.get("/invoices");

export const getInvoiceById = (id) =>
  axiosInstance.get(`/invoices/${id}`);

export const updateInvoiceStatus = (id, status) =>
  axiosInstance.patch(`/invoices/${id}/status`, { status });

export const duplicateInvoice = (id) =>
  axiosInstance.post(`/invoices/${id}/duplicate`);

export const sendInvoiceEmail = (id) =>
  axiosInstance.post(`/invoices/${id}/send-email`);


export const downloadInvoice = (id) => {
  window.open(`http://localhost:5000/invoices/${id}/download`, "_blank");
};
