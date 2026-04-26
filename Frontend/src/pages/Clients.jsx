import React, { useEffect, useState } from "react";
import MainLayout from "../layouts/MainLayout";
import AddClientForm from "../components/AddClientForm";
import EditClientForm from "../components/EditClientForm";
import ClientTable from "../components/ClientTable";
import { getClients } from "../services/clientService";
import { Pencil, Trash2 } from "lucide-react";
import toast from "react-hot-toast";

function Clients() {
  const [clients, setClients] = useState([]);
  const [search, setSearch] = useState("");
  const [editClient, setEditClient] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 5;

  const paginatedClients = clients.slice(
  (currentPage - 1) * pageSize,
  currentPage * pageSize
);

const totalPages = Math.ceil(clients.length / pageSize);
  

  // Fetch Clients
  const loadClients = async () => {
    const res = await getClients(search);
    setClients(res.data);
  };

  useEffect(() => {
    loadClients();
  }, [search]);

  return (
    <MainLayout>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold">Clients</h1>

        <button
          onClick={() => document.getElementById("addClientModal").showModal()}
          className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition"
        >
          + Add Client
        </button>
      </div>

      <input
        type="text"
        placeholder="Search clients..."
        className="p-3 border rounded-lg w-full mb-6 shadow-sm"
        onChange={(e) => setSearch(e.target.value)}
      />

      <ClientTable
        clients={paginatedClients}
        setEditClient={setEditClient}
        loadClients={loadClients}
      />

      {/* Add Client Modal */}
      <dialog id="addClientModal" className="modal">
        <AddClientForm loadClients={loadClients} />
      </dialog>

      {/* Edit Client Modal */}
      <dialog id="editClientModal" className="modal">
        {editClient && (
          <EditClientForm
            client={editClient}
            loadClients={loadClients}
            setEditClient={setEditClient}
          />
        )}
      </dialog>

      <div className="flex justify-center gap-3 mt-6">
  <button
    onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
    className="px-3 py-1 border rounded disabled:opacity-50"
    disabled={currentPage === 1}
  >
    Prev
  </button>

  <span className="px-3 py-1 font-semibold">
    {currentPage} / {totalPages}
  </span>

  <button
    onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
    className="px-3 py-1 border rounded disabled:opacity-50"
    disabled={currentPage === totalPages}
  >
    Next
  </button>
</div>
    </MainLayout>
  );
}

export default Clients;
