import { useState, useMemo } from "react";
import { useTimeStore } from "../store/useTimeStore";
import toast from "react-hot-toast";
import { FaPlay, FaClock, FaUser, FaBriefcase, FaDollarSign } from "react-icons/fa";

export default function StartTimerModal({
  clients,
  works,
  onClose,
}) {
  const { startTimer, loading } = useTimeStore();

  const [form, setForm] = useState({
    clientId: "",
    workId: "",
    taskName: "",
    hourlyRate: "",
    billable: true,
  });

  const [errors, setErrors] = useState({});

  /* ---------------- FILTER WORKS BY CLIENT ---------------- */
  const filteredWorks = useMemo(() => {
    if (!form.clientId) return [];
    return works.filter((w) => w.clientId?._id === form.clientId);
  }, [form.clientId, works]);

  /* ---------------- VALIDATION ---------------- */
  const validateForm = () => {
    const newErrors = {};

    if (!form.clientId) {
      newErrors.clientId = "Please select a client";
    }

    if (!form.workId) {
      newErrors.workId = "Please select a work/project";
    }

    if (!form.taskName.trim()) {
      newErrors.taskName = "Task name is required";
    } else if (form.taskName.trim().length < 3) {
      newErrors.taskName = "Task name must be at least 3 characters";
    }

    if (!form.hourlyRate) {
      newErrors.hourlyRate = "Hourly rate is required";
    } else if (Number(form.hourlyRate) <= 0) {
      newErrors.hourlyRate = "Rate must be greater than 0";
    } else if (Number(form.hourlyRate) > 100000) {
      newErrors.hourlyRate = "Rate seems too high";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const isFormValid =
    form.clientId &&
    form.workId &&
    form.taskName.trim().length >= 3 &&
    form.hourlyRate &&
    Number(form.hourlyRate) > 0 &&
    Number(form.hourlyRate) <= 100000;

  /* ---------------- SUBMIT ---------------- */
  const submit = async () => {
    if (!validateForm()) {
      toast.error("Please fix the errors and try again");
      return;
    }

    try {
      await startTimer({
        clientId: form.clientId,
        workId: form.workId,
        taskName: form.taskName.trim(),
        hourlyRate: Number(form.hourlyRate),
        billable: form.billable,
      });

      toast.success("Timer started successfully! 🚀");
      onClose();
    } catch (err) {
      toast.error(
        err.response?.data?.message || "Failed to start timer"
      );
    }
  };

  const handleClientChange = (e) => {
    setForm({
      ...form,
      clientId: e.target.value,
      workId: "", // reset work when client changes
    });
    setErrors({ ...errors, clientId: "", workId: "" });
  };

  const handleWorkChange = (e) => {
    setForm({ ...form, workId: e.target.value });
    setErrors({ ...errors, workId: "" });
  };

  const handleTaskNameChange = (e) => {
    setForm({ ...form, taskName: e.target.value });
    if (errors.taskName) {
      setErrors({ ...errors, taskName: "" });
    }
  };

  const handleRateChange = (e) => {
    setForm({ ...form, hourlyRate: e.target.value });
    if (errors.hourlyRate) {
      setErrors({ ...errors, hourlyRate: "" });
    }
  };

  return (
    <div className="fixed inset-0 bg-gradient-to-br from-slate-900/50 via-emerald-900/50 to-slate-900/50 backdrop-blur-sm flex items-center justify-center z-50 animate-fadeIn">
      <div className="bg-white w-[500px] rounded-3xl shadow-2xl overflow-hidden animate-slideUp">
        {/* Header with Gradient */}
        <div className="bg-gradient-to-r from-emerald-600 via-teal-600 to-cyan-600 px-8 py-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-bold text-white flex items-center gap-3">
                <FaPlay className="text-white" />
                Start Timer
              </h2>
              <p className="text-emerald-100 text-sm mt-1">Begin tracking your time</p>
            </div>
            <button 
              onClick={onClose}
              className="text-white/80 hover:text-white hover:bg-white/20 rounded-full p-2 transition-all"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        </div>

        {/* Form Content */}
        <div className="px-8 py-6 space-y-5">
          {/* CLIENT */}
          <div className="space-y-2">
            <label className="text-sm font-semibold text-slate-700 flex items-center gap-2">
              <FaUser className="text-slate-500" />
              <span className="text-red-500">*</span>
              Client
            </label>
            <select
              className={`w-full px-4 py-3 border-2 rounded-xl transition-all outline-none ${
                errors.clientId
                  ? "border-red-500 focus:ring-2 focus:ring-red-200"
                  : "border-slate-200 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-200"
              }`}
              value={form.clientId}
              onChange={handleClientChange}
            >
              <option value="">Select a client</option>
              {clients.map((c) => (
                <option key={c._id} value={c._id}>
                  {c.name}
                </option>
              ))}
            </select>
            {errors.clientId && (
              <p className="text-red-500 text-xs mt-1 flex items-center gap-1">
                <span>⚠️</span> {errors.clientId}
              </p>
            )}
          </div>

          {/* WORK */}
          <div className="space-y-2">
            <label className="text-sm font-semibold text-slate-700 flex items-center gap-2">
              <FaBriefcase className="text-slate-500" />
              <span className="text-red-500">*</span>
              Work/Project
            </label>
            <select
              className={`w-full px-4 py-3 border-2 rounded-xl transition-all outline-none ${
                !form.clientId
                  ? "bg-slate-100 cursor-not-allowed"
                  : errors.workId
                  ? "border-red-500 focus:ring-2 focus:ring-red-200"
                  : "border-slate-200 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-200"
              }`}
              value={form.workId}
              disabled={!form.clientId}
              onChange={handleWorkChange}
            >
              <option value="">
                {!form.clientId ? "Select a client first" : "Select a work/project"}
              </option>
              {filteredWorks.map((w) => (
                <option key={w._id} value={w._id}>
                  {w.title}
                </option>
              ))}
            </select>
            {errors.workId && (
              <p className="text-red-500 text-xs mt-1 flex items-center gap-1">
                <span>⚠️</span> {errors.workId}
              </p>
            )}
            {form.clientId && filteredWorks.length === 0 && (
              <p className="text-amber-600 text-xs mt-1 flex items-center gap-1">
                <span>ℹ️</span> No works found for this client
              </p>
            )}
          </div>

          {/* TASK NAME */}
          <div className="space-y-2">
            <label className="text-sm font-semibold text-slate-700 flex items-center gap-2">
              <FaClock className="text-slate-500" />
              <span className="text-red-500">*</span>
              Task Name
            </label>
            <input
              placeholder="e.g., Homepage UI Design, API Integration"
              className={`w-full px-4 py-3 border-2 rounded-xl transition-all outline-none ${
                errors.taskName
                  ? "border-red-500 focus:ring-2 focus:ring-red-200"
                  : "border-slate-200 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-200"
              }`}
              value={form.taskName}
              onChange={handleTaskNameChange}
              maxLength={100}
            />
            {errors.taskName && (
              <p className="text-red-500 text-xs mt-1 flex items-center gap-1">
                <span>⚠️</span> {errors.taskName}
              </p>
            )}
            <p className="text-slate-400 text-xs">
              {form.taskName.length}/100 characters
            </p>
          </div>

          {/* HOURLY RATE */}
          <div className="space-y-2">
            <label className="text-sm font-semibold text-slate-700 flex items-center gap-2">
              <FaDollarSign className="text-slate-500" />
              <span className="text-red-500">*</span>
              Hourly Rate
            </label>
            <div className="relative">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 font-semibold">
                ₹
              </span>
              <input
                type="number"
                placeholder="1000"
                min="1"
                max="100000"
                className={`w-full pl-8 pr-4 py-3 border-2 rounded-xl transition-all outline-none ${
                  errors.hourlyRate
                    ? "border-red-500 focus:ring-2 focus:ring-red-200"
                    : "border-slate-200 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-200"
                }`}
                value={form.hourlyRate}
                onChange={handleRateChange}
              />
            </div>
            {errors.hourlyRate && (
              <p className="text-red-500 text-xs mt-1 flex items-center gap-1">
                <span>⚠️</span> {errors.hourlyRate}
              </p>
            )}
            {form.hourlyRate && Number(form.hourlyRate) > 0 && (
              <p className="text-emerald-600 text-xs">
                Daily earning (8 hrs): ₹{(Number(form.hourlyRate) * 8).toLocaleString()}
              </p>
            )}
          </div>

          {/* BILLABLE CHECKBOX */}
          <div className="bg-slate-50 rounded-xl p-4 border-2 border-slate-200">
            <label className="flex items-start gap-3 cursor-pointer group">
              <div className="relative flex items-center">
                <input
                  type="checkbox"
                  checked={form.billable}
                  onChange={(e) =>
                    setForm({ ...form, billable: e.target.checked })
                  }
                  className="w-5 h-5 text-emerald-600 border-2 border-slate-300 rounded focus:ring-2 focus:ring-emerald-200 cursor-pointer"
                />
              </div>
              <div>
                <p className="font-semibold text-slate-800 group-hover:text-emerald-600 transition-colors">
                  Billable Time
                </p>
                <p className="text-xs text-slate-500 mt-1">
                  Check this if you want to charge the client for this time
                </p>
              </div>
            </label>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="bg-slate-50 px-8 py-5 flex justify-end gap-3 border-t border-slate-200">
          <button
            onClick={onClose}
            disabled={loading}
            className="px-6 py-2.5 rounded-xl border-2 border-slate-300 hover:bg-slate-100 font-semibold text-slate-700 transition-all disabled:opacity-50"
          >
            Cancel
          </button>

          <button
            onClick={submit}
            disabled={!isFormValid || loading}
            className={`px-6 py-2.5 rounded-xl font-semibold text-white transition-all transform hover:scale-105 active:scale-95 shadow-lg flex items-center gap-2
              ${
                !isFormValid || loading
                  ? "bg-gradient-to-r from-slate-400 to-slate-500 cursor-not-allowed"
                  : "bg-gradient-to-r from-emerald-600 via-teal-600 to-cyan-600 hover:shadow-xl"
              }`}
          >
            {loading ? (
              <>
                <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                </svg>
                Starting...
              </>
            ) : (
              <>
                <FaPlay />
                Start Timer
              </>
            )}
          </button>
        </div>
      </div>

      {/* Animations */}
      <style jsx>{`
        @keyframes fadeIn {
          from {
            opacity: 0;
          }
          to {
            opacity: 1;
          }
        }
        @keyframes slideUp {
          from {
            opacity: 0;
            transform: translateY(30px) scale(0.95);
          }
          to {
            opacity: 1;
            transform: translateY(0) scale(1);
          }
        }
        .animate-fadeIn {
          animation: fadeIn 0.3s ease-out;
        }
        .animate-slideUp {
          animation: slideUp 0.4s cubic-bezier(0.16, 1, 0.3, 1);
        }
      `}</style>
    </div>
  );
}