import React, { useState, useEffect } from "react";
import toast from "react-hot-toast";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import { createWork } from "../services/workService";
import { FaTimes } from "react-icons/fa";

export default function AddWorkModal({ show, setShow, clients, loadWork }) {
  const [form, setForm] = useState({
    clientId: "",
    title: "",
    description: "",
    requirements: "",
    amount: "",
    priority: "Medium",
    status: "Todo",
    startDate: new Date(),
    dueDate: "",
  });

  const [loading, setLoading] = useState(false);

  // Reset form when modal closes
  useEffect(() => {
    if (!show) {
      setForm({
        clientId: "",
        title: "",
        description: "",
        requirements: "",
        amount: "",
        priority: "Medium",
        status: "Todo",
        startDate: new Date(),
        dueDate: "",
      });
    }
  }, [show]);

  const isValid =
    form.clientId &&
    form.title.trim() &&
    form.amount !== "" &&
    form.dueDate;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!isValid) {
      toast.error("Please fill all required fields");
      return;
    }

    setLoading(true);

    try {
      await createWork(form);
      toast.success("Work added successfully");
      loadWork();
      setShow(false);
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to add work");
    } finally {
      setLoading(false);
    }
  };

  if (!show) return null;

  return (
    <div className="fixed inset-0 bg-black/40 flex justify-center items-center z-50">
      <div className="bg-white w-[500px] rounded-2xl shadow-xl p-6 animate-slideUp">

        {/* Header */}
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-bold">Add Work</h2>
          <button onClick={() => setShow(false)}>
            <FaTimes size={20} />
          </button>
        </div>

        {/* Form */}
        <form className="flex flex-col gap-4" onSubmit={handleSubmit}>

          {/* Client Dropdown */}
          <select
            className="border p-3 rounded-lg"
            value={form.clientId}
            onChange={(e) => setForm({ ...form, clientId: e.target.value })}
            required
          >
            <option value="">Select Client</option>
            {clients.map((client) => (
              <option key={client._id} value={client._id}>
                {client.name}
              </option>
            ))}
          </select>

          {/* Title */}
          <input
            type="text"
            placeholder="Work Title"
            className="border p-3 rounded-lg"
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
          />

          {/* Description */}
          <textarea
            placeholder="Short Description"
            className="border p-3 rounded-lg"
            rows={3}
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
          />

          {/* Requirements */}
          <textarea
            placeholder="Requirements (optional)"
            className="border p-3 rounded-lg"
            rows={3}
            value={form.requirements}
            onChange={(e) => setForm({ ...form, requirements: e.target.value })}
          />

          {/* Amount */}
          <input
            type="number"
            placeholder="Amount (₹)"
            className="border p-3 rounded-lg"
            value={form.amount}
            onChange={(e) => setForm({ ...form, amount: e.target.value })}
          />

          {/* Priority */}
          <select
            className="border p-3 rounded-lg"
            value={form.priority}
            onChange={(e) => setForm({ ...form, priority: e.target.value })}
          >
            <option>Low</option>
            <option>Medium</option>
            <option>High</option>
            <option>Urgent</option>
          </select>

          {/* Dates */}
          <div className="flex gap-3">
            <div className="flex-1">
              <label className="text-sm">Start Date</label>
              <DatePicker
                selected={form.startDate}
                onChange={(date) => setForm({ ...form, startDate: date })}
                className="border p-3 rounded-lg w-full"
              />
            </div>

            <div className="flex-1">
              <label className="text-sm">Due Date</label>
              <DatePicker
                selected={form.dueDate}
                onChange={(date) => setForm({ ...form, dueDate: date })}
                className="border p-3 rounded-lg w-full"
              />
            </div>
          </div>

          {/* Submit Button */}
          <button
            disabled={!isValid || loading}
            className={`p-3 rounded-lg text-white ${
              isValid && !loading
                ? "bg-blue-600 hover:bg-blue-700"
                : "bg-gray-400 cursor-not-allowed"
            }`}
          >
            {loading ? "Submitting…" : "Add Work"}
          </button>
        </form>
      </div>
    </div>
  );
}
