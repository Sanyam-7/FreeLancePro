import axiosInstance from "./axiosInstance";

// Create Client
export const createClient = (data) =>
  axiosInstance.post("/clients", data);

// Get Clients (with search)
export const getClients = (search = "") =>
  axiosInstance.get(`/clients?search=${search}`);

// Get Client by ID
export const getClientById = (id) =>
  axiosInstance.get(`/clients/${id}`);

// Update Client
export const updateClient = (id, data) =>
  axiosInstance.put(`/clients/${id}`, data);

// Delete Client
export const deleteClient = (id) =>
  axiosInstance.delete(`/clients/${id}`);
