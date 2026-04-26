import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import MainLayout from "../layouts/MainLayout";
import {
  getInvoiceById,
  downloadInvoice,
  updateInvoiceStatus,
} from "../services/invoiceService";
import toast from "react-hot-toast";
import { useNavigate } from "react-router-dom";

export default function InvoicePreview() {
  const { id } = useParams();
  const [invoice, setInvoice] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    loadInvoice();
  }, []);

  const loadInvoice = async () => {
    try {
      const res = await getInvoiceById(id);
      setInvoice(res.data);
    } catch {
      toast.error("Failed to load invoice");
    } finally {
      setLoading(false);
    }
  };

  const changeStatus = async (status) => {
    try {
      const res = await updateInvoiceStatus(id, status);
      setInvoice(res.data);
      toast.success(`Invoice marked as ${status}`);
    } catch {
      toast.error("Failed to update status");
    }
  };

  const getStatusConfig = (status) => {
    const configs = {
      paid: {
        bg: "bg-emerald-100",
        text: "text-emerald-700",
        border: "border-emerald-300",
        icon: "✓",
      },
      sent: {
        bg: "bg-blue-100",
        text: "text-blue-700",
        border: "border-blue-300",
        icon: "→",
      },
      pending: {
        bg: "bg-amber-100",
        text: "text-amber-700",
        border: "border-amber-300",
        icon: "⏱",
      },
      overdue: {
        bg: "bg-rose-100",
        text: "text-rose-700",
        border: "border-rose-300",
        icon: "!",
      },
    };
    return configs[status] || configs.pending;
  };

  if (loading) {
    return (
      <MainLayout>
        <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 to-blue-50">
          <div className="text-center">
            <div className="inline-block h-12 w-12 animate-spin rounded-full border-4 border-solid border-blue-600 border-r-transparent mb-4"></div>
            <p className="text-slate-600 text-lg">Loading invoice...</p>
          </div>
        </div>
      </MainLayout>
    );
  }

  if (!invoice) return null;

  const statusConfig = getStatusConfig(invoice.status);

  return (
    <MainLayout>
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 py-8 px-4">
        <div className="max-w-5xl mx-auto">
          {/* Back Button */}
          <button
            onClick={() => navigate("/invoices")}
            className="mb-4 flex items-center gap-2 text-slate-600 hover:text-slate-900 transition-colors"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
            Back to Invoices
          </button>

          {/* Main Invoice Card */}
          <div className="bg-white rounded-2xl shadow-xl overflow-hidden border border-slate-200">
            {/* Header Section with Gradient */}
            <div className="bg-gradient-to-r from-blue-600 to-purple-600 p-8 text-white">
              <div className="flex justify-between items-start">
                <div>
                  <h1 className="text-4xl font-bold mb-2">
                    {invoice.invoiceNumber}
                  </h1>
                  <div className="flex items-center gap-2">
                    <span className={`inline-flex items-center gap-2 px-4 py-2 rounded-full ${statusConfig.bg} ${statusConfig.text} border-2 ${statusConfig.border} font-semibold`}>
                      <span className="text-lg">{statusConfig.icon}</span>
                      <span className="capitalize">{invoice.status}</span>
                    </span>
                  </div>
                </div>
                <button
                  onClick={() => downloadInvoice(invoice._id)}
                  className="bg-white text-blue-600 px-6 py-3 rounded-lg font-semibold hover:bg-blue-50 transition-all duration-200 shadow-lg hover:shadow-xl flex items-center gap-2"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                  </svg>
                  Download PDF
                </button>
              </div>
            </div>

            {/* Invoice Body */}
            <div className="p-8">
              {/* From & Bill To Section */}
              <div className="grid md:grid-cols-2 gap-8 mb-8">
                {/* Seller Info */}
                <div className="bg-gradient-to-br from-slate-50 to-blue-50 p-6 rounded-xl border border-slate-200">
                  <div className="flex items-center gap-2 mb-4">
                    <div className="w-10 h-10 bg-blue-600 rounded-lg flex items-center justify-center">
                      <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                      </svg>
                    </div>
                    <h2 className="text-lg font-bold text-slate-700">From</h2>
                  </div>
                  <div className="space-y-2 text-slate-600">
                    <p className="font-semibold text-slate-900 text-lg">
                      {invoice.seller.businessName}
                    </p>
                    <p className="flex items-start gap-2">
                      <svg className="w-5 h-5 text-slate-400 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                      </svg>
                      {invoice.seller.address}
                    </p>
                    <p className="flex items-center gap-2">
                      <svg className="w-5 h-5 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                      </svg>
                      {invoice.seller.email}
                    </p>
                    <p className="flex items-center gap-2 font-medium">
                      <svg className="w-5 h-5 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                      </svg>
                      GST: {invoice.seller.gstNumber || "N/A"}
                    </p>
                  </div>
                </div>

                {/* Client Info */}
                <div className="bg-gradient-to-br from-purple-50 to-pink-50 p-6 rounded-xl border border-purple-200">
                  <div className="flex items-center gap-2 mb-4">
                    <div className="w-10 h-10 bg-purple-600 rounded-lg flex items-center justify-center">
                      <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                      </svg>
                    </div>
                    <h2 className="text-lg font-bold text-slate-700">Bill To</h2>
                  </div>
                  <div className="space-y-2 text-slate-600">
                    <p className="font-semibold text-slate-900 text-lg">
                      {invoice.clientId?.name}
                    </p>
                    <p className="flex items-center gap-2">
                      <svg className="w-5 h-5 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                      </svg>
                      {invoice.clientId?.email}
                    </p>
                    <p className="flex items-start gap-2">
                      <svg className="w-5 h-5 text-slate-400 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                      </svg>
                      {invoice.clientId?.address}
                    </p>
                  </div>
                </div>
              </div>

              {/* Items Table */}
              <div className="mb-8 overflow-hidden rounded-xl border border-slate-200">
                <table className="w-full">
                  <thead>
                    <tr className="bg-gradient-to-r from-slate-100 to-blue-100">
                      <th className="text-left p-4 font-semibold text-slate-700">Item Description</th>
                      <th className="p-4 font-semibold text-slate-700 text-center">Quantity</th>
                      <th className="p-4 font-semibold text-slate-700 text-center">Rate</th>
                      <th className="p-4 font-semibold text-slate-700 text-right">Amount</th>
                    </tr>
                  </thead>
                  <tbody className="bg-white">
                    {invoice.items.map((item, idx) => (
                      <tr key={idx} className="border-t border-slate-200 hover:bg-slate-50 transition-colors">
                        <td className="p-4 font-medium text-slate-900">{item.title}</td>
                        <td className="p-4 text-center text-slate-600">{item.quantity}</td>
                        <td className="p-4 text-center text-slate-600">₹{item.rate.toLocaleString()}</td>
                        <td className="p-4 text-right font-semibold text-slate-900">₹{item.amount.toLocaleString()}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Totals Section */}
              <div className="flex justify-end mb-8">
                <div className="w-full md:w-1/2 bg-gradient-to-br from-slate-50 to-blue-50 p-6 rounded-xl border border-slate-200">
                  <div className="space-y-3">
                    <div className="flex justify-between text-slate-600">
                      <span>Subtotal:</span>
                      <span className="font-semibold">₹{invoice.subtotal.toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between text-slate-600">
                      <span>GST ({invoice.gstPercent}%):</span>
                      <span className="font-semibold">₹{invoice.gstAmount.toLocaleString()}</span>
                    </div>
                    <div className="border-t-2 border-slate-300 pt-3 flex justify-between items-center">
                      <span className="text-xl font-bold text-slate-900">Total Amount:</span>
                      <span className="text-2xl font-bold text-blue-600">₹{invoice.totalAmount.toLocaleString()}</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Status Actions */}
              <div className="bg-gradient-to-r from-slate-50 to-blue-50 p-6 rounded-xl border border-slate-200">
                <h3 className="font-semibold text-slate-700 mb-4 flex items-center gap-2">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                  </svg>
                  Update Invoice Status
                </h3>
                <div className="flex flex-wrap gap-3">
                  {invoice.status !== "sent" && (
                    <button
                      onClick={() => changeStatus("sent")}
                      className="px-6 py-3 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 transition-all duration-200 shadow-md hover:shadow-lg flex items-center gap-2"
                    >
                      <span>→</span>
                      Mark as Sent
                    </button>
                  )}

                  {invoice.status !== "paid" && (
                    <button
                      onClick={() => changeStatus("paid")}
                      className="px-6 py-3 bg-emerald-600 text-white rounded-lg font-semibold hover:bg-emerald-700 transition-all duration-200 shadow-md hover:shadow-lg flex items-center gap-2"
                    >
                      <span>✓</span>
                      Mark as Paid
                    </button>
                  )}

                  {invoice.status !== "overdue" && (
                    <button
                      onClick={() => changeStatus("overdue")}
                      className="px-6 py-3 bg-rose-600 text-white rounded-lg font-semibold hover:bg-rose-700 transition-all duration-200 shadow-md hover:shadow-lg flex items-center gap-2"
                    >
                      <span>!</span>
                      Mark as Overdue
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </MainLayout>
  );
}