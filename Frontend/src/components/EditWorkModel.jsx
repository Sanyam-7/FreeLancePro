import React, { useEffect, useState } from "react";
import toast from "react-hot-toast";
import DatePicker from "react-datepicker";
import { updateWork, deleteWork, uploadFiles } from "../services/workService";
import { FaTimes, FaTrash } from "react-icons/fa";
import "react-datepicker/dist/react-datepicker.css";

export default function EditWorkModal({work, setEditWork, clients, loadWork }) {
  const [form, setForm] = useState(work);
  const [loading, setLoading] = useState(false);
  const [files, setFiles] = useState([]);

  useEffect(() => {
    setForm(work);
  }, [work]);

  if (!work) return null;

  const isValid =
    form.title.trim() &&
    form.clientId &&
    form.amount !== "" &&
    form.dueDate;

  const saveChanges = async (e) => {
    e.preventDefault();
    if (!isValid) return toast.error("Please fill required fields");

    setLoading(true);
    try {
      await updateWork(work._id, form);
      toast.success("Work updated");
      loadWork();
      setEditWork(null);
    } catch {
      toast.error("Update failed");
    }
    setLoading(false);
  };

    const uploadFilesWork = async () => {

        const formData = new FormData();
        for (let f of files) formData.append("files", f);
        console.log(formData, "formdata")

        await uploadFiles(work._id, formData);
        toast.success("Files uploaded");
    };

  const removeWork = async () => {
    if (!confirm("Delete this work?")) return;

    try {
      await deleteWork(work._id);
      toast.success("Work deleted");
      loadWork();
      setEditWork(null);
    } catch {
      toast.error("Failed to delete");
    }
  };

 return (
  <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 px-3">
    <div className="bg-white w-full max-w-xl rounded-2xl shadow-2xl animate-scaleIn overflow-hidden">

      {/* HEADER */}
      <div className="flex justify-between items-center px-6 py-4 border-b">
        <h2 className="text-xl font-bold">Edit Work</h2>
        <button
          onClick={() => setEditWork(null)}
          className="p-2 rounded-full hover:bg-gray-100 transition"
        >
          <FaTimes size={18} />
        </button>
      </div>

      {/* BODY (SCROLLABLE) */}
      <div className="max-h-[75vh] overflow-y-auto px-6 py-4 space-y-4">

        {/* Delete */}
        <button
          onClick={removeWork}
          className="flex items-center gap-2 text-red-600 text-sm hover:text-red-700"
        >
          <FaTrash /> Delete Work
        </button>

        {/* Client */}
        <select
          className="w-full p-3 border rounded-xl focus:ring-2 focus:ring-blue-500"
          value={form.clientId}
          onChange={(e) => setForm({ ...form, clientId: e.target.value })}
        >
          <option value="">Select Client</option>
          {clients.map((c) => (
            <option key={c._id} value={c._id}>{c.name}</option>
          ))}
        </select>

        {/* Title */}
        <input
          type="text"
          placeholder="Work title"
          className="w-full p-3 border rounded-xl focus:ring-2 focus:ring-blue-500"
          value={form.title}
          onChange={(e) => setForm({ ...form, title: e.target.value })}
        />

        {/* Description */}
        <textarea
          rows={3}
          placeholder="Description"
          className="w-full p-3 border rounded-xl resize-none focus:ring-2 focus:ring-blue-500"
          value={form.description}
          onChange={(e) => setForm({ ...form, description: e.target.value })}
        />

        {/* Requirements */}
        <textarea
          rows={3}
          placeholder="Requirements"
          className="w-full p-3 border rounded-xl resize-none focus:ring-2 focus:ring-blue-500"
          value={form.requirements}
          onChange={(e) => setForm({ ...form, requirements: e.target.value })}
        />

        {/* Amount */}
        <input
          type="number"
          placeholder="Amount"
          className="w-full p-3 border rounded-xl focus:ring-2 focus:ring-blue-500"
          value={form.amount}
          onChange={(e) => setForm({ ...form, amount: e.target.value })}
        />

        {/* File Upload */}
        <div className="border-2 border-dashed rounded-xl p-4 text-center">
          <input
            type="file"
            multiple
            className="hidden"
            id="fileUpload"
            onChange={(e) => setFiles(Array.from(e.target.files))}
          />
          <label
            htmlFor="fileUpload"
            className="cursor-pointer text-blue-600 font-medium"
          >
            Click to upload files
          </label>
          {files.length > 0 && (
            <p className="text-xs text-gray-500 mt-1">
              {files.length} file(s) selected
            </p>
          )}
        </div>

        <button
          type="button"
          onClick={uploadFilesWork}
          className="w-full bg-gray-800 text-white py-2 rounded-xl hover:bg-gray-900 transition"
        >
          Upload Files
        </button>

        {/* Priority */}
        <select
          className="w-full p-3 border rounded-xl focus:ring-2 focus:ring-blue-500"
          value={form.priority}
          onChange={(e) => setForm({ ...form, priority: e.target.value })}
        >
          <option>Low</option>
          <option>Medium</option>
          <option>High</option>
          <option>Urgent</option>
        </select>

        {/* Dates */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="text-sm">Start Date</label>
            <DatePicker
              selected={new Date(form.startDate)}
              onChange={(d) => setForm({ ...form, startDate: d })}
              className="w-full p-3 border rounded-xl"
            />
          </div>

          <div>
            <label className="text-sm">Due Date</label>
            <DatePicker
              selected={new Date(form.dueDate)}
              onChange={(d) => setForm({ ...form, dueDate: d })}
              className="w-full p-3 border rounded-xl"
            />
          </div>
        </div>
      </div>

      {/* FOOTER */}
      <div className="border-t px-6 py-4">
        <button
          onClick={saveChanges}
          disabled={!isValid || loading}
          className={`w-full py-3 rounded-xl text-white font-semibold transition
            ${isValid ? "bg-blue-600 hover:bg-blue-700" : "bg-gray-400 cursor-not-allowed"}`}
        >
          {loading ? "Saving..." : "Save Changes"}
        </button>
      </div>
    </div>
  </div>
);

}
