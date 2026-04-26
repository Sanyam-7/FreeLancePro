import React, { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { getWorkById } from "../services/workService";
import {
  ArrowLeft,
  Calendar,
  DollarSign,
  User,
  Flag,
  Clock,
  FileText,
  CheckCircle2,
  AlertCircle,
  Circle,
} from "lucide-react";

export default function WorkDetails() {
  const { id } = useParams();
  const [work, setWork] = useState(null);
  const [loading, setLoading] = useState(true);
  const API_BASE_URL = "http://localhost:5000";

  useEffect(() => {
    (async () => {
      try {
        const res = await getWorkById(id);
        setWork(res.data);
      } catch (err) {
        console.log("Failed to fetch work details");
      } finally {
        setLoading(false);
      }
    })();
  }, [id]);

  const isImage = (fileName) => {
    return /\.(jpg|jpeg|png|gif|webp)$/i.test(fileName);
  };

  const getStatusConfig = (status) => {
    const configs = {
      Todo: {
        color: "from-rose-500 to-pink-500",
        bg: "bg-rose-50",
        text: "text-rose-700",
        icon: Circle,
      },
      "In Progress": {
        color: "from-amber-500 to-orange-500",
        bg: "bg-amber-50",
        text: "text-amber-700",
        icon: Clock,
      },
      Completed: {
        color: "from-emerald-500 to-teal-500",
        bg: "bg-emerald-50",
        text: "text-emerald-700",
        icon: CheckCircle2,
      },
    };
    return configs[status] || configs["Todo"];
  };

  const getPriorityConfig = (priority) => {
    const configs = {
      Low: {
        bg: "bg-slate-100",
        text: "text-slate-700",
        border: "border-slate-300",
      },
      Medium: {
        bg: "bg-blue-100",
        text: "text-blue-700",
        border: "border-blue-300",
      },
      High: {
        bg: "bg-orange-100",
        text: "text-orange-700",
        border: "border-orange-300",
      },
      Urgent: {
        bg: "bg-red-100",
        text: "text-red-700",
        border: "border-red-300",
      },
    };
    return configs[priority] || configs["Low"];
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="w-16 h-16 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
          <p className="text-slate-600 font-medium">Loading work details...</p>
        </div>
      </div>
    );
  }

  if (!work) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 flex items-center justify-center">
        <div className="text-center">
          <AlertCircle size={64} className="text-red-500 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-slate-800 mb-2">
            Work Not Found
          </h2>
          <p className="text-slate-600 mb-6">
            The work item you're looking for doesn't exist.
          </p>
          <Link
            to="/work"
            className="inline-flex items-center gap-2 px-6 py-3 bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition-all"
          >
            <ArrowLeft size={18} />
            Back to Dashboard
          </Link>
        </div>
      </div>
    );
  }

  const statusConfig = getStatusConfig(work.status);
  const priorityConfig = getPriorityConfig(work.priority);
  const StatusIcon = statusConfig.icon;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 py-8 px-4">
      <div className="max-w-4xl mx-auto">
        {/* Back Button */}
        <Link
          to="/work"
          className="inline-flex items-center gap-2 text-slate-600 hover:text-blue-600 mb-6 font-medium transition-colors group"
        >
          <ArrowLeft
            size={18}
            className="group-hover:-translate-x-1 transition-transform"
          />
          Back to Dashboard
        </Link>

        {/* Header Card */}
        <div className="bg-white rounded-2xl shadow-xl overflow-hidden mb-6 animate-fade-in">
          <div className={`h-2 bg-gradient-to-r ${statusConfig.color}`}></div>

          <div className="p-8">
            <div className="flex flex-wrap items-start justify-between gap-4 mb-6">
              <div className="flex-1 min-w-0">
                <h1 className="text-3xl lg:text-4xl font-bold text-slate-800 mb-3 break-words">
                  {work.title}
                </h1>
                <p className="text-slate-600 text-lg leading-relaxed">
                  {work.description}
                </p>
              </div>

              {/* Status Badge */}
              <div
                className={`flex items-center gap-2 px-4 py-2 rounded-xl ${statusConfig.bg} ${statusConfig.text} font-semibold whitespace-nowrap`}
              >
                <StatusIcon size={18} />
                {work.status}
              </div>
            </div>

            {/* Priority & Amount Row */}
            <div className="flex flex-wrap gap-4">
              {/* Priority Badge */}
              <div
                className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg border-2 ${priorityConfig.bg} ${priorityConfig.text} ${priorityConfig.border} font-semibold`}
              >
                <Flag size={16} />
                {work.priority} Priority
              </div>

              {/* Amount Badge */}
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-gradient-to-r from-blue-500 to-indigo-500 text-white font-bold shadow-md">
                ₹{work.amount?.toLocaleString("en-IN")}
              </div>
            </div>
          </div>
        </div>

        {/* Details Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
          {/* Client Card */}
          <div
            className="bg-white rounded-2xl shadow-lg p-6 hover:shadow-xl transition-shadow animate-slide-up"
            style={{ animationDelay: "100ms" }}
          >
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center flex-shrink-0">
                <User size={24} className="text-white" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm text-slate-500 font-medium mb-1">
                  Client
                </p>
                <p className="text-xl font-bold text-slate-800 break-words">
                  {work.clientId?.name || "No Client Assigned"}
                </p>
                {work.clientId?.company && (
                  <p className="text-sm text-slate-600 mt-1">
                    {work.clientId.company}
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* Start Date Card */}
          <div
            className="bg-white rounded-2xl shadow-lg p-6 hover:shadow-xl transition-shadow animate-slide-up"
            style={{ animationDelay: "200ms" }}
          >
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-blue-500 to-cyan-500 flex items-center justify-center flex-shrink-0">
                <Calendar size={24} className="text-white" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm text-slate-500 font-medium mb-1">
                  Start Date
                </p>
                <p className="text-xl font-bold text-slate-800">
                  {new Date(work.startDate).toLocaleDateString("en-US", {
                    month: "short",
                    day: "numeric",
                    year: "numeric",
                  })}
                </p>
              </div>
            </div>
          </div>

          {/* Due Date Card */}
          <div
            className="bg-white rounded-2xl shadow-lg p-6 hover:shadow-xl transition-shadow animate-slide-up"
            style={{ animationDelay: "300ms" }}
          >
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-orange-500 to-red-500 flex items-center justify-center flex-shrink-0">
                <Clock size={24} className="text-white" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm text-slate-500 font-medium mb-1">
                  Due Date
                </p>
                <p className="text-xl font-bold text-slate-800">
                  {new Date(work.dueDate).toLocaleDateString("en-US", {
                    month: "short",
                    day: "numeric",
                    year: "numeric",
                  })}
                </p>
                {new Date(work.dueDate) < new Date() &&
                  work.status !== "Completed" && (
                    <p className="text-sm text-red-600 font-medium mt-1">
                      Overdue
                    </p>
                  )}
              </div>
            </div>
          </div>

          {/* Time Remaining Card */}
          <div
            className="bg-white rounded-2xl shadow-lg p-6 hover:shadow-xl transition-shadow animate-slide-up"
            style={{ animationDelay: "400ms" }}
          >
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-500 flex items-center justify-center flex-shrink-0">
                <Calendar size={24} className="text-white" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm text-slate-500 font-medium mb-1">
                  Time Remaining
                </p>
                <p className="text-xl font-bold text-slate-800">
                  {(() => {
                    const days = Math.ceil(
                      (new Date(work.dueDate) - new Date()) /
                        (1000 * 60 * 60 * 24)
                    );
                    if (work.status === "Completed") return "Completed";
                    if (days < 0) return `${Math.abs(days)} days overdue`;
                    if (days === 0) return "Due today";
                    return `${days} days left`;
                  })()}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Requirements Card */}
        <div
          className="bg-white rounded-2xl shadow-lg p-8 hover:shadow-xl transition-shadow animate-slide-up"
          style={{ animationDelay: "500ms" }}
        >
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-indigo-500 to-purple-500 flex items-center justify-center">
              <FileText size={20} className="text-white" />
            </div>
            <h2 className="text-2xl font-bold text-slate-800">Requirements</h2>
          </div>

          <div className="bg-slate-50 rounded-xl p-6 border-2 border-slate-100">
            <p className="text-slate-700 leading-relaxed whitespace-pre-wrap">
              {work.requirements ||
                "No additional requirements specified for this work."}
            </p>
          </div>
        </div>

        <div
          className="bg-white rounded-2xl shadow-lg p-8 hover:shadow-xl transition-shadow animate-slide-up mt-6"
          style={{ animationDelay: "600ms" }}
        >
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-cyan-500 to-blue-500 flex items-center justify-center">
              <FileText size={20} className="text-white" />
            </div>
            <h2 className="text-2xl font-bold text-slate-800">Attachments</h2>
          </div>

          {work.attachments && work.attachments.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
              {work.attachments.map((file, idx) => (
                <a
                  href={`${API_BASE_URL}${file.url}`}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {/* Image Preview */}
                  {isImage(file.name) ? (
                    <img
                      src={`${API_BASE_URL}${file.url}`}
                      alt={file.name}
                      className="h-32 w-full object-cover rounded-lg mb-3 group-hover:scale-[1.02] transition-transform"
                    />
                  ) : (
                    <div className="h-32 flex items-center justify-center bg-slate-100 rounded-lg mb-3">
                      <FileText size={40} className="text-slate-500" />
                    </div>
                  )}

                  <p className="text-sm font-medium text-slate-700 truncate">
                    {file.name}
                  </p>

                  <p className="text-xs text-blue-600 mt-1 group-hover:underline">
                    View / Download
                  </p>
                </a>
              ))}
            </div>
          ) : (
            <div className="text-slate-500 text-sm bg-slate-50 border border-dashed rounded-xl p-6 text-center">
              No attachments uploaded for this work.
            </div>
          )}
        </div>
      </div>

      <style jsx>{`
        @keyframes fade-in {
          from {
            opacity: 0;
            transform: translateY(-10px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @keyframes slide-up {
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
          animation: fade-in 0.5s ease-out;
        }

        .animate-slide-up {
          animation: slide-up 0.6s ease-out backwards;
        }
      `}</style>
    </div>
  );
}
