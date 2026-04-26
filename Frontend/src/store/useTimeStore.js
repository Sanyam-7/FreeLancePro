import { create } from "zustand";
import {
  startTimerApi,
  stopTimerApi,
  pauseTimerApi,   // ✅ NEW
  resumeTimerApi,  // ✅ NEW
  getRunningTimerApi,
  getTimeEntriesApi,
  getUninvoicedTimeEntriesApi,
} from "../services/timeService";

export const useTimeStore = create((set, get) => ({
  runningTimer: null,
  timeEntries: [],
   uninvoicedEntries: [],
  loading: false,

  /* ---------- LOAD RUNNING TIMER ---------- */
  loadRunningTimer: async () => {
    try {
      const res = await getRunningTimerApi();
      set({ runningTimer: res.data });
    } catch {
      set({ runningTimer: null });
    }
  },

  /* ---------- START TIMER ---------- */
  startTimer: async (payload) => {
    set({ loading: true });
    try {
      const res = await startTimerApi(payload);
      set({ runningTimer: res.data, loading: false });
      return true;
    } catch (err) {
      set({ loading: false });
      throw err;
    }
  },

  /* ---------- PAUSE TIMER ---------- */  // ✅ NEW
  pauseTimer: async () => {
    const { runningTimer } = get();
    if (!runningTimer) return;

    set({ loading: true });
    try {
      const res = await pauseTimerApi(runningTimer._id);
      set({ runningTimer: res.data, loading: false });
      return true;
    } catch (err) {
      set({ loading: false });
      throw err;
    }
  },

  /* ---------- RESUME TIMER ---------- */  // ✅ NEW
  resumeTimer: async () => {
    const { runningTimer } = get();
    if (!runningTimer) return;

    set({ loading: true });
    try {
      const res = await resumeTimerApi(runningTimer._id);
      set({ runningTimer: res.data, loading: false });
      return true;
    } catch (err) {
      set({ loading: false });
      throw err;
    }
  },

  /* ---------- STOP TIMER ---------- */
  stopTimer: async () => {
    const { runningTimer } = get();
    if (!runningTimer) return;

    set({ loading: true });
    try {
      const res = await stopTimerApi(runningTimer._id);
      set({ runningTimer: null, loading: false });
      return res.data;
    } catch (err) {
      set({ loading: false });
      throw err;
    }
  },

  /* ---------- LOAD TIME ENTRIES ---------- */
  loadTimeEntries: async (filters = {}) => {
    set({ loading: true });
    try {
      const res = await getTimeEntriesApi(filters);
      set({ timeEntries: res.data, loading: false });
    } catch {
      set({ loading: false });
    }
  },
   // 🔥 NEW
  loadUninvoicedEntries: async (clientId) => {
    set({ loading: true });
    const res = await getUninvoicedTimeEntriesApi(clientId);
    set({ uninvoicedEntries: res.data, loading: false });
  },
}));
