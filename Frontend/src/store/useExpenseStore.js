import { create } from "zustand";
import {
  getExpenses,
  addExpense,
  updateExpense,
  deleteExpense,
} from "../services/expenseService";

export const useExpenseStore = create((set) => ({
  expenses: [],
  loading: false,

  loadExpenses: async (filters = {}) => {
    set({ loading: true });
    const res = await getExpenses(filters);
    set({ expenses: res.data, loading: false });
  },

  createExpense: async (data) => {
    await addExpense(data);
  },

  editExpense: async (id, data) => {
    await updateExpense(id, data);
  },

  removeExpense: async (id) => {
    await deleteExpense(id);
  },
}));
