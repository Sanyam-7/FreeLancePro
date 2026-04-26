import axiosInstance from "./axiosInstance";

/* Start timer */
export const startTimerApi = (data) =>
  axiosInstance.post("/time/start", data);

/* Stop timer */
export const stopTimerApi = (id) =>
  axiosInstance.post(`/time/stop/${id}`);

/* Pause timer */  // ✅ NEW
export const pauseTimerApi = (id) =>
  axiosInstance.post(`/time/pause/${id}`);

/* Resume timer */  // ✅ NEW
export const resumeTimerApi = (id) =>
  axiosInstance.post(`/time/resume/${id}`);

/* Get running timer */
export const getRunningTimerApi = () =>
  axiosInstance.get("/time/running");

/* Get time entries */
export const getTimeEntriesApi = (params) =>
  axiosInstance.get("/time", { params });

export const getUninvoicedTimeEntriesApi = (clientId) =>
  axiosInstance.get(`/time/uninvoiced?clientId=${clientId}`);