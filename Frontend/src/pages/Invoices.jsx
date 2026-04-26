import { useEffect, useState } from "react";
import MainLayout from "../layouts/MainLayout";
import { getInvoices, downloadInvoice, updateInvoiceStatus,duplicateInvoice , sendInvoiceEmail } from "../services/invoiceService";
import { FaDownload, FaSearch, FaChevronLeft, FaChevronRight,FaPlus, FaEnvelope, FaCopy  } from "react-icons/fa";

import { useNavigate } from "react-router-dom";

export default function Invoices() {
  const [invoices, setInvoices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [statusFilter, setStatusFilter] = useState("all");
  const itemsPerPage = 10;
  const navigate = useNavigate();

  useEffect(() => {
    loadInvoices();
  }, []);

  const loadInvoices = async () => {
    try {
      const res = await getInvoices();
      setInvoices(res.data);
    } finally {
      setLoading(false);
    }
  };

  // Filter invoices based on search and status
  const filteredInvoices = invoices.filter((inv) => {
    const matchesSearch =
      inv.invoiceNumber?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      inv.clientId?.name?.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesStatus = statusFilter === "all" || inv.status === statusFilter;
    
    return matchesSearch && matchesStatus;
  });

  // Pagination logic
  const totalPages = Math.ceil(filteredInvoices.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const currentInvoices = filteredInvoices.slice(startIndex, endIndex);

  // Reset to page 1 when search or filter changes
  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, statusFilter]);

  const getStatusColor = (status) => {
    switch (status) {
      case "paid":
        return "bg-emerald-100 text-emerald-700 border border-emerald-200";
      case "overdue":
        return "bg-rose-100 text-rose-700 border border-rose-200";
      case "pending":
        return "bg-amber-100 text-amber-700 border border-amber-200";
      default:
        return "bg-gray-100 text-gray-700 border border-gray-200";
    }
  };

  const statusCounts = {
    all: invoices.length,
    paid: invoices.filter(inv => inv.status === "paid").length,
    pending: invoices.filter(inv => inv.status === "pending").length,
    overdue: invoices.filter(inv => inv.status === "overdue").length,
  };

  if (loading) {
    return (
      <MainLayout>
        <div className="flex items-center justify-center min-h-screen">
          <div className="text-center">
            <div className="inline-block h-12 w-12 animate-spin rounded-full border-4 border-solid border-blue-600 border-r-transparent mb-4"></div>
            <p className="text-slate-600 text-lg">Loading invoices...</p>
          </div>
        </div>
      </MainLayout>
    );
  }

  return (
    <MainLayout>
      <div className="max-w-7xl mx-auto p-6 space-y-6">
        {/* Header */}
                {/* Header */}
        <div className="flex md:flex-row md:items-center md:justify-between gap-4">
        <div>
            <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
            Invoices
            </h1>
            <p className="text-slate-500 mt-1">
            Manage and track all your invoices
            </p>
        </div>

        {/* Create Invoice Button */}
        <button
            onClick={() => navigate("/invoices/create")}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl
                    bg-gradient-to-r from-blue-600 to-purple-600
                    text-white font-semibold shadow-md
                    hover:from-blue-700 hover:to-purple-700
                    hover:shadow-lg transition-all duration-200
                    active:scale-95"
        >
            <FaPlus />
            Create Invoice
        </button>
        </div>


        

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {[
            { label: "All", value: statusCounts.all, color: "blue", status: "all" },
            { label: "Paid", value: statusCounts.paid, color: "emerald", status: "paid" },
            { label: "Pending", value: statusCounts.pending, color: "amber", status: "pending" },
            { label: "Overdue", value: statusCounts.overdue, color: "rose", status: "overdue" },
          ].map((stat) => (
            <button
              key={stat.status}
              onClick={() => setStatusFilter(stat.status)}
              className={`p-5 rounded-xl border-2 transition-all duration-200 text-left ${
                statusFilter === stat.status
                  ? `bg-${stat.color}-50 border-${stat.color}-500 shadow-lg scale-105`
                  : "bg-white border-slate-200 hover:border-slate-300 hover:shadow-md"
              }`}
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-slate-600 text-sm font-medium">{stat.label}</p>
                  <p className={`text-3xl font-bold mt-1 ${
                    statusFilter === stat.status ? `text-${stat.color}-600` : "text-slate-800"
                  }`}>
                    {stat.value}
                  </p>
                </div>
                <div className={`w-12 h-12 rounded-full bg-${stat.color}-100 flex items-center justify-center`}>
                  <span className={`text-${stat.color}-600 text-xl font-bold`}>
                    {stat.value}
                  </span>
                </div>
              </div>
            </button>
          ))}
        </div>

        {/* Search Bar */}
        <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-200">
          <div className="relative">
            <FaSearch className="absolute left-4 top-1/2 transform -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Search by invoice number or client name..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-12 pr-4 py-3 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
        </div>

        {/* Invoice Table */}
        {filteredInvoices.length === 0 ? (
          <div className="bg-gradient-to-br from-slate-50 to-blue-50 p-16 rounded-2xl shadow-sm border border-slate-200 text-center">
            <div className="max-w-md mx-auto">
              <div className="w-20 h-20 bg-slate-200 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-4xl">📄</span>
              </div>
              <h3 className="text-xl font-semibold text-slate-700 mb-2">
                {searchTerm || statusFilter !== "all" ? "No invoices found" : "No invoices yet"}
              </h3>
              <p className="text-slate-500">
                {searchTerm || statusFilter !== "all"
                  ? "Try adjusting your search or filter"
                  : "Create your first invoice to get started"}
              </p>
            </div>
          </div>
        ) : (
          <>
            <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="bg-gradient-to-r from-slate-50 to-blue-50 border-b border-slate-200">
                      <th className="px-6 py-4 text-left text-sm font-semibold text-slate-700">
                        Invoice #
                      </th>
                      <th className="px-6 py-4 text-left text-sm font-semibold text-slate-700">
                        Status
                      </th>
                      <th className="px-6 py-4 text-left text-sm font-semibold text-slate-700">
                        Client
                      </th>
                      <th className="px-6 py-4 text-left text-sm font-semibold text-slate-700">
                        Amount
                      </th>
                      <th className="px-6 py-4 text-left text-sm font-semibold text-slate-700">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200">
                    {currentInvoices.map((inv) => (
                      <tr
                        key={inv._id}
                        className="hover:bg-slate-50 transition-colors duration-150"
                      >
                        <td className="px-6 py-4">
                          <button
                            onClick={() => navigate(`/invoices/${inv._id}`)}
                            className="font-semibold text-blue-600 hover:text-blue-800 hover:underline transition-colors"
                          >
                            {inv.invoiceNumber}
                          </button>
                        </td>
                        <td className="px-6 py-4">
                         <select
                            value={inv.status}
                            onChange={async (e) => {
                                e.stopPropagation();
                                try {
                                await updateInvoiceStatus(inv._id, e.target.value);
                                loadInvoices();
                                toast.success("Status updated");
                                } catch {
                                toast.error("Failed to update status");
                                }
                            }}
                            className={`px-3 py-1 rounded-full text-xs font-semibold cursor-pointer ${getStatusColor(inv.status)}`}
                            >
                            <option value="draft">Draft</option>
                            <option value="sent">Sent</option>
                            <option value="paid">Paid</option>
                            <option value="overdue">Overdue</option>
                            </select>

                        </td>
                        <td className="px-6 py-4">
                          <div className="flex items-center">
                            <div className="w-8 h-8 bg-gradient-to-br from-blue-400 to-purple-500 rounded-full flex items-center justify-center text-white font-semibold text-sm mr-3">
                              {inv.clientId?.name?.charAt(0) || "?"}
                            </div>
                            <span className="text-slate-700 font-medium">
                              {inv.clientId?.name || "Unknown"}
                            </span>
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <span className="text-slate-900 font-bold text-lg">
                            ₹{inv.totalAmount?.toLocaleString()}
                          </span>
                        </td>
                       <td className="px-6 py-4">
                        <div className="flex items-center gap-2 flex-wrap">

                            {/* Send Email */}
                            <button
                                onClick={async () => {
                                    try {
                                    await sendInvoiceEmail(inv._id);
                                    toast.success("Invoice sent to client");
                                    loadInvoices();
                                    } catch {
                                    toast.error("Failed to send invoice");
                                    }
                                }}
                                className="inline-flex items-center gap-1 px-3 py-2
                                            bg-indigo-600 hover:bg-indigo-700
                                            text-white rounded-lg text-sm font-medium"
                                >
                                <FaEnvelope />
                                Email
                                </button>

                            {/* Duplicate */}
                            <button
                            onClick={async () => {
                                try {
                                await duplicateInvoice(inv._id);
                                toast.success("Invoice duplicated");
                                loadInvoices();
                                } catch {
                                toast.error("Failed to duplicate invoice");
                                }
                            }}
                            className="inline-flex items-center gap-1 px-3 py-2
                                        bg-slate-200 hover:bg-slate-300
                                        text-slate-800 rounded-lg text-sm font-medium"
                            >
                            <FaCopy />
                            Duplicate
                            </button>

                            {/* Download */}
                            <button
                            onClick={() => downloadInvoice(inv._id)}
                            className="inline-flex items-center gap-1 px-3 py-2
                                        bg-blue-600 hover:bg-blue-700
                                        text-white rounded-lg text-sm font-medium"
                            >
                            <FaDownload />
                            PDF
                            </button>

                        </div>
                        </td>

                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="flex items-center justify-between bg-white p-4 rounded-xl shadow-sm border border-slate-200">
                <div className="text-sm text-slate-600">
                  Showing <span className="font-semibold">{startIndex + 1}</span> to{" "}
                  <span className="font-semibold">
                    {Math.min(endIndex, filteredInvoices.length)}
                  </span>{" "}
                  of <span className="font-semibold">{filteredInvoices.length}</span> results
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
                    disabled={currentPage === 1}
                    className="px-4 py-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors duration-200 flex items-center gap-2"
                  >
                    <FaChevronLeft className="text-sm" />
                    Previous
                  </button>
                  
                  <div className="flex items-center gap-1">
                    {[...Array(totalPages)].map((_, idx) => {
                      const pageNum = idx + 1;
                      if (
                        pageNum === 1 ||
                        pageNum === totalPages ||
                        (pageNum >= currentPage - 1 && pageNum <= currentPage + 1)
                      ) {
                        return (
                          <button
                            key={pageNum}
                            onClick={() => setCurrentPage(pageNum)}
                            className={`w-10 h-10 rounded-lg font-medium transition-all duration-200 ${
                              currentPage === pageNum
                                ? "bg-blue-600 text-white shadow-md"
                                : "bg-white border border-slate-300 hover:bg-slate-50 text-slate-700"
                            }`}
                          >
                            {pageNum}
                          </button>
                        );
                      } else if (pageNum === currentPage - 2 || pageNum === currentPage + 2) {
                        return (
                          <span key={pageNum} className="px-2 text-slate-400">
                            ...
                          </span>
                        );
                      }
                      return null;
                    })}
                  </div>

                  <button
                    onClick={() => setCurrentPage((prev) => Math.min(prev + 1, totalPages))}
                    disabled={currentPage === totalPages}
                    className="px-4 py-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors duration-200 flex items-center gap-2"
                  >
                    Next
                    <FaChevronRight className="text-sm" />
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </MainLayout>
  );
}