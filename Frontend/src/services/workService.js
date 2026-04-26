import axiosInstance from "./axiosInstance";

export const getWork = (params) => axiosInstance.get("/work", { params });
export const getWorkById = (id) => axiosInstance.get(`/work/${id}`)
export const createWork = (data) => axiosInstance.post("/work", data);
export const updateWork = (id, data) => axiosInstance.put(`/work/${id}`, data);
export const deleteWork = (id) => axiosInstance.delete(`/work/${id}`);
export const uploadFiles = (id, formData) => axiosInstance.post(`/work/${id}/upload`, formData);
export const updateWorkStatus = (id, status) =>
  axiosInstance.patch(`/work/${id}/status`, { status });
export const getCompletedWorkByClient = (clientId) =>
  axiosInstance.get(`/work/completed?clientId=${clientId}`);
