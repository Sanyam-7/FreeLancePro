import { create } from "zustand";
import { getWork, getCompletedWorkByClient } from "../services/workService";

export const useWorkStore = create((set) => ({
  work: [],
  completedWork: [],
  loading: false,

  loadWork: async () => {
    set({ loading: true });
    try {
      const res = await getWork();
      set({ work: res.data });
    } finally {
      set({ loading: false });
    }
  },

  loadCompletedWork: async (clientId) => {
    set({ loading: true });
    try {
      const res = await getCompletedWorkByClient(clientId);
      set({ completedWork: res.data });
    } finally {
      set({ loading: false });
    }
  },
}));