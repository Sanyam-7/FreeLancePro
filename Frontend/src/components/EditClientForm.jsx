import React, { useState } from "react";
import { updateClient } from "../services/clientService";
import { COUNTRIES } from "../data/countries";
import Flag from "react-world-flags";
import toast from "react-hot-toast";
import { AiOutlineClose } from "react-icons/ai";

function EditClientForm({ client, loadClients, setEditClient }) {
  const [form, setForm] = useState(client);
  const [loading, setLoading] = useState(false);

  const isValid =
    form.name.trim() &&
    /\S+@\S+\.\S+/.test(form.email) &&
    form.phone.length >= 8 &&
    form.country;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      await updateClient(client._id, form);
      toast.success("Client updated");
      loadClients();
      setEditClient(null);
      document.getElementById("editClientModal").close();
    } catch (err) {
      toast.error("Update failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-8 bg-white rounded-2xl shadow-xl w-[500px]">
    <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-bold">Edit Client</h2>
            <button
              onClick={() => document.getElementById("editClientModal").close()}
            >
              <AiOutlineClose size={22} />
            </button>
          </div>

      <form className="flex flex-col gap-4" onSubmit={handleSubmit}>
        <input
          defaultValue={form.name}
          onChange={(e) => setForm({ ...form, name: e.target.value })}
          className="p-3 border rounded-lg"
        />

        <input
          defaultValue={form.email}
          onChange={(e) => setForm({ ...form, email: e.target.value })}
          className="p-3 border rounded-lg"
        />

        <input
          defaultValue={form.company}
          onChange={(e) => setForm({ ...form, company: e.target.value })}
          className="p-3 border rounded-lg"
        />

        <input
          defaultValue={form.phone}
          onChange={(e) => setForm({ ...form, phone: e.target.value })}
          className="p-3 border rounded-lg"
        />

        <textarea
          defaultValue={form.address}
          onChange={(e) => setForm({ ...form, address: e.target.value })}
          className="p-3 border rounded-lg"
        />

        {/* Country */}
        <select
          defaultValue={form.country}
          onChange={(e) => setForm({ ...form, country: e.target.value })}
          className="p-3 border rounded-lg"
        >
          {COUNTRIES.map((c) => (
            <option key={c.code} value={c.code}>
              {c.name}
            </option>
          ))}
        </select>

        <button
          disabled={!isValid || loading}
          className={`p-3 rounded-lg text-white transition ${
            isValid
              ? "bg-blue-600 hover:bg-blue-700"
              : "bg-gray-400 cursor-not-allowed"
          }`}
        >
          {loading ? "Saving..." : "Update Client"}
        </button>
      </form>
    </div>
  );
}

export default EditClientForm;
