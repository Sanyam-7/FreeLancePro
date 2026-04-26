import axiosInstance from "./axiosInstance";

// Add Expense
export const addExpense = (data) =>
  axiosInstance.post("/expenses", data);

// Get Expenses (filters supported)
export const getExpenses = (params = {}) =>
  axiosInstance.get("/expenses", { params });

// Update Expense
export const updateExpense = (id, data) =>
  axiosInstance.put(`/expenses/${id}`, data);

// Delete Expense
export const deleteExpense = (id) =>
  axiosInstance.delete(`/expenses/${id}`);

// Expense Summary (charts)
export const getExpenseSummary = () =>
  axiosInstance.get("/expenses/summary");
