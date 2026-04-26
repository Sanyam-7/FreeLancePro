import { deleteClient } from "../services/clientService";
import { Pencil, Trash2, Mail, Building2, Phone, Globe, User } from "lucide-react";
import toast from "react-hot-toast";
import { useState } from "react";

function ClientTable({ clients, setEditClient, loadClients }) {
  const [deletingId, setDeletingId] = useState(null);

  const handleDelete = async (id) => {
    if (!confirm("Are you sure you want to delete this client? This action cannot be undone.")) return;
    
    setDeletingId(id);
    try {
      await deleteClient(id);
      toast.success("Client deleted successfully!", {
        icon: "🗑️",
        style: {
          borderRadius: "12px",
          background: "#ef4444",
          color: "#fff",
        },
      });
      loadClients();
    } catch {
      toast.error("Failed to delete client");
    } finally {
      setDeletingId(null);
    }
  };

  if (clients.length === 0) {
    return (
      <div className="bg-gradient-to-br from-white to-slate-50 rounded-2xl shadow-xl border-2 border-slate-100 p-12">
        <div className="text-center">
          <div className="w-24 h-24 mx-auto mb-6 bg-gradient-to-br from-blue-100 to-indigo-100 rounded-full flex items-center justify-center">
            <User size={48} className="text-blue-600" />
          </div>
          <h3 className="text-2xl font-bold text-slate-800 mb-2">No Clients Yet</h3>
          <p className="text-slate-500">Start by adding your first client to get started.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-gradient-to-br from-white to-slate-50 rounded-2xl shadow-xl border-2 border-slate-100 overflow-hidden">
      {/* Desktop Table View */}
      <div className="md:hidden lg:block overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="bg-gradient-to-r from-slate-100 via-blue-50 to-indigo-50 border-b-2 border-slate-200">
              <th className="px-6 py-4 text-left text-sm font-bold text-slate-700 uppercase tracking-wider">
                <div className="flex items-center gap-2">
                  <User size={16} className="text-blue-600" />
                  Name
                </div>
              </th>
              <th className="px-6 py-4 text-left text-sm font-bold text-slate-700 uppercase tracking-wider">
                <div className="flex items-center gap-2">
                  <Mail size={16} className="text-blue-600" />
                  Email
                </div>
              </th>
              <th className="px-6 py-4 text-left text-sm font-bold text-slate-700 uppercase tracking-wider">
                <div className="flex items-center gap-2">
                  <Building2 size={16} className="text-blue-600" />
                  Company
                </div>
              </th>
              <th className="px-6 py-4 text-left text-sm font-bold text-slate-700 uppercase tracking-wider">
                <div className="flex items-center gap-2">
                  <Phone size={16} className="text-blue-600" />
                  Phone
                </div>
              </th>
              <th className="px-6 py-4 text-left text-sm font-bold text-slate-700 uppercase tracking-wider">
                <div className="flex items-center gap-2">
                  <Globe size={16} className="text-blue-600" />
                  Country
                </div>
              </th>
              <th className="px-6 py-4 text-center text-sm font-bold text-slate-700 uppercase tracking-wider">
                Actions
              </th>
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-200">
            {clients.map((client, index) => (
              <tr
                key={client._id}
                className="group hover:bg-gradient-to-r hover:from-blue-50 hover:to-indigo-50 transition-all duration-300 animate-fade-in"
                style={{ animationDelay: `${index * 50}ms` }}
              >
                <td className="px-6 py-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-white font-bold shadow-lg">
                      {client.name?.charAt(0).toUpperCase()}
                    </div>
                    <span className="font-semibold text-slate-800 group-hover:text-blue-600 transition-colors">
                      {client.name}
                    </span>
                  </div>
                </td>
                <td className="px-6 py-4">
                  <a
                    href={`mailto:${client.email}`}
                    className="text-slate-600 hover:text-blue-600 transition-colors flex items-center gap-2 group/email"
                  >
                    <Mail size={14} className="text-slate-400 group-hover/email:text-blue-500 transition-colors" />
                    {client.email}
                  </a>
                </td>
                <td className="px-6 py-4">
                  <span className="inline-flex items-center gap-2 px-3 py-1 bg-slate-100 rounded-full text-sm text-slate-700 font-medium">
                    <Building2 size={14} />
                    {client.company || "—"}
                  </span>
                </td>
                <td className="px-6 py-4">
                  <a
                    href={`tel:${client.phone}`}
                    className="text-slate-600 hover:text-blue-600 transition-colors flex items-center gap-2 group/phone"
                  >
                    <Phone size={14} className="text-slate-400 group-hover/phone:text-blue-500 transition-colors" />
                    {client.phone || "—"}
                  </a>
                </td>
                <td className="px-6 py-4">
                  <span className="inline-flex items-center gap-2 px-3 py-1 bg-gradient-to-r from-emerald-50 to-teal-50 text-emerald-700 rounded-full text-sm font-medium">
                    <Globe size={14} />
                    {client.country || "—"}
                  </span>
                </td>
                <td className="px-6 py-4">
                  <div className="flex items-center justify-center gap-3">
                    <button
                      onClick={() => {
                        setEditClient(client);
                        document.getElementById("editClientModal").showModal();
                      }}
                      className="group/edit p-2 rounded-lg bg-blue-100 text-blue-600 hover:bg-blue-600 hover:text-white transition-all duration-300 hover:scale-110 active:scale-95 shadow-md hover:shadow-lg"
                      title="Edit client"
                    >
                      <Pencil size={16} />
                    </button>

                    <button
                      onClick={() => handleDelete(client._id)}
                      disabled={deletingId === client._id}
                      className="group/delete p-2 rounded-lg bg-red-100 text-red-600 hover:bg-red-600 hover:text-white transition-all duration-300 hover:scale-110 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed shadow-md hover:shadow-lg"
                      title="Delete client"
                    >
                      {deletingId === client._id ? (
                        <div className="w-4 h-4 border-2 border-red-600 border-t-transparent rounded-full animate-spin" />
                      ) : (
                        <Trash2 size={16} />
                      )}
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Mobile Card View */}
      <div className="lg:hidden p-4 space-y-4">
        {clients.map((client, index) => (
          <div
            key={client._id}
            className="bg-white rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 overflow-hidden border-2 border-slate-100 hover:border-blue-300 animate-fade-in"
            style={{ animationDelay: `${index * 50}ms` }}
          >
            {/* Card Header */}
            <div className="bg-gradient-to-r from-blue-500 to-indigo-600 p-4">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center text-white font-bold text-xl shadow-lg">
                  {client.name?.charAt(0).toUpperCase()}
                </div>
                <div className="flex-1">
                  <h3 className="font-bold text-white text-lg">{client.name}</h3>
                  <p className="text-blue-100 text-sm">{client.company || "No company"}</p>
                </div>
              </div>
            </div>

            {/* Card Body */}
            <div className="p-4 space-y-3">
              <div className="flex items-center gap-3 text-slate-700">
                <div className="w-8 h-8 rounded-lg bg-blue-50 flex items-center justify-center">
                  <Mail size={16} className="text-blue-600" />
                </div>
                <div className="flex-1">
                  <p className="text-xs text-slate-500 font-medium">Email</p>
                  <a href={`mailto:${client.email}`} className="text-sm hover:text-blue-600 transition-colors">
                    {client.email}
                  </a>
                </div>
              </div>

              <div className="flex items-center gap-3 text-slate-700">
                <div className="w-8 h-8 rounded-lg bg-emerald-50 flex items-center justify-center">
                  <Phone size={16} className="text-emerald-600" />
                </div>
                <div className="flex-1">
                  <p className="text-xs text-slate-500 font-medium">Phone</p>
                  <a href={`tel:${client.phone}`} className="text-sm hover:text-blue-600 transition-colors">
                    {client.phone || "—"}
                  </a>
                </div>
              </div>

              <div className="flex items-center gap-3 text-slate-700">
                <div className="w-8 h-8 rounded-lg bg-purple-50 flex items-center justify-center">
                  <Globe size={16} className="text-purple-600" />
                </div>
                <div className="flex-1">
                  <p className="text-xs text-slate-500 font-medium">Country</p>
                  <p className="text-sm">{client.country || "—"}</p>
                </div>
              </div>
            </div>

            {/* Card Footer */}
            <div className="border-t-2 border-slate-100 p-4 bg-slate-50 flex gap-3">
              <button
                onClick={() => {
                  setEditClient(client);
                  document.getElementById("editClientModal").showModal();
                }}
                className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-blue-600 text-white hover:bg-blue-700 transition-all duration-300 hover:scale-105 active:scale-95 shadow-md font-medium"
              >
                <Pencil size={16} />
                Edit
              </button>

              <button
                onClick={() => handleDelete(client._id)}
                disabled={deletingId === client._id}
                className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-red-600 text-white hover:bg-red-700 transition-all duration-300 hover:scale-105 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed shadow-md font-medium"
              >
                {deletingId === client._id ? (
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                ) : (
                  <>
                    <Trash2 size={16} />
                    Delete
                  </>
                )}
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default ClientTable;

<style jsx>{`
  @keyframes fade-in {
    from {
      opacity: 0;
      transform: translateY(20px);
    }
    to {
      opacity: 1;
      transform: translateY(0);
    }
  }

  .animate-fade-in {
    animation: fade-in 0.5s ease-out backwards;
  }
`}</style>