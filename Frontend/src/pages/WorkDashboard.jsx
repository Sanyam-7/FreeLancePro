import React, { useEffect, useState } from "react";
import { useWorkStore } from "../store/useWorkStore";
import { getClients } from "../services/clientService";
import { DragDropContext, Droppable, Draggable } from "@hello-pangea/dnd";
import toast from "react-hot-toast";
import { updateWorkStatus } from "../services/workService";
import {
  FaPlus,
  FaEdit,
  FaSearch,
  FaChevronLeft,
  FaChevronRight,
} from "react-icons/fa";
import { useNavigate } from "react-router-dom";

import AddWorkModal from "../components/AddWorkModal";
import EditWorkModal from "../components/EditWorkModel";
import MainLayout from "../layouts/MainLayout";

export default function WorkDashboard() {
  const { work, loadWork } = useWorkStore();

  const [clients, setClients] = useState([]);
  const [showAddModal, setShowAddModal] = useState(false);
  const [editWork, setEditWork] = useState(null);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [isLoading, setIsLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState("");
  const [priorityFilter, setPriorityFilter] = useState("");
  const [clientFilter, setClientFilter] = useState("");
  const pageSize = 6;

  const navigate = useNavigate();

  useEffect(() => {
    const initData = async () => {
      setIsLoading(true);
      await Promise.all([loadWork(), loadClients()]);
      setIsLoading(false);
    };
    initData();
  }, []);

  const loadClients = async () => {
    try {
      const res = await getClients();
      setClients(res.data);
    } catch {
      console.log("Failed to load clients");
    }
  };

  const filtered = work.filter((w) => {
    const matchesStatus = !statusFilter || w.status === statusFilter;

    const matchesPriority = !priorityFilter || w.priority === priorityFilter;

    const matchesClient = !clientFilter || w.clientId?._id === clientFilter;

    const matchesSearch = w.title?.toLowerCase().includes(search.toLowerCase());

    return matchesStatus && matchesPriority && matchesClient && matchesSearch;
  });

  useEffect(() => {
    setPage(1);
  }, [statusFilter, priorityFilter, clientFilter, search]);

  const totalPages = Math.ceil(filtered.length / pageSize);
  const paginated = filtered.slice((page - 1) * pageSize, page * pageSize);

  const statuses = ["Todo", "In Progress", "Completed"];

  const grouped = {
    Todo: paginated.filter((w) => w.status === "Todo"),
    "In Progress": paginated.filter((w) => w.status === "In Progress"),
    Completed: paginated.filter((w) => w.status === "Completed"),
  };

  const statusColors = {
    Todo: "from-rose-500 to-pink-500",
    "In Progress": "from-amber-500 to-orange-500",
    Completed: "from-emerald-500 to-teal-500",
  };

  const onDragEnd = async (result) => {
    if (!result.destination) return;

    const newStatus = result.destination.droppableId;

    try {
      await updateWorkStatus(result.draggableId, newStatus);
      toast.success("Status updated successfully!", {
        icon: "🎉",
        style: {
          borderRadius: "12px",
          background: "#10b981",
          color: "#fff",
        },
      });
      loadWork();
    } catch {
      toast.error("Failed to update status");
    }
  };

  const getPageNumbers = () => {
    const pages = [];
    const maxVisible = 5;

    if (totalPages <= maxVisible) {
      for (let i = 1; i <= totalPages; i++) pages.push(i);
    } else {
      if (page <= 3) {
        for (let i = 1; i <= 4; i++) pages.push(i);
        pages.push("...");
        pages.push(totalPages);
      } else if (page >= totalPages - 2) {
        pages.push(1);
        pages.push("...");
        for (let i = totalPages - 3; i <= totalPages; i++) pages.push(i);
      } else {
        pages.push(1);
        pages.push("...");
        pages.push(page - 1);
        pages.push(page);
        pages.push(page + 1);
        pages.push("...");
        pages.push(totalPages);
      }
    }

    return pages;
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="w-16 h-16 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
          <p className="text-slate-600 font-medium">
            Loading your workspace...
          </p>
        </div>
      </div>
    );
  }

  return (
    <MainLayout>
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
        <div className="max-w-7xl mx-auto p-4 sm:p-6 lg:p-8">
          {/* Modals */}
          {showAddModal && (
            <AddWorkModal
              show={showAddModal}
              setShow={setShowAddModal}
              clients={clients}
              loadWork={loadWork}
            />
          )}

          {editWork && (
            <EditWorkModal
              work={editWork}
              setEditWork={setEditWork}
              clients={clients}
              loadWork={loadWork}
            />
          )}

          {/* Header */}
          <div className="flex gap-4 mb-6 flex-wrap">
            {/* Status */}
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="p-2 border rounded"
            >
              <option value="">All Status</option>
              <option>Todo</option>
              <option>In Progress</option>
              <option>Completed</option>
            </select>

            {/* Priority */}
            <select
              value={priorityFilter}
              onChange={(e) => setPriorityFilter(e.target.value)}
              className="p-2 border rounded"
            >
              <option value="">All Priority</option>
              <option>Low</option>
              <option>Medium</option>
              <option>High</option>
              <option>Urgent</option>
            </select>

            {/* Client */}
            <select
              value={clientFilter}
              onChange={(e) => setClientFilter(e.target.value)}
              className="p-2 border rounded"
            >
              <option value="">All Clients</option>
              {clients.map((c) => (
                <option key={c._id} value={c._id}>
                  {c.name}
                </option>
              ))}
            </select>

            <button
              onClick={() => {
                setStatusFilter("");
                setPriorityFilter("");
                setClientFilter("");
                setSearch("");
              }}
              className="px-4 py-2 bg-slate-200 rounded-lg hover:bg-slate-300"
            >
              Clear Filters
            </button>
          </div>

          <div className="mb-8 animate-fade-in">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
              <div>
                <h1 className="text-4xl lg:text-5xl font-bold bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 bg-clip-text text-transparent mb-2">
                  Work Dashboard
                </h1>
                <p className="text-slate-600">
                  Manage your projects with style
                </p>
              </div>

              <button
                onClick={() => setShowAddModal(true)}
                className="group relative flex items-center gap-2 bg-gradient-to-r from-blue-600 to-indigo-600 text-white px-6 py-3 rounded-xl hover:from-blue-700 hover:to-indigo-700 transition-all duration-300 shadow-lg hover:shadow-xl hover:scale-105 active:scale-95"
              >
                <FaPlus className="group-hover:rotate-90 transition-transform duration-300" />
                <span className="font-semibold">Add Work</span>
              </button>
            </div>

            {/* Search Bar */}
            <div className="relative max-w-md">
              <FaSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                placeholder="Search projects..."
                className="w-full pl-12 pr-4 py-3 border-2 border-slate-200 rounded-xl focus:border-blue-500 focus:ring-4 focus:ring-blue-100 outline-none transition-all duration-300 bg-white shadow-sm"
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
              />
            </div>

            {/* Stats */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-6">
              <div className="bg-white rounded-xl p-4 shadow-md hover:shadow-lg transition-shadow">
                <p className="text-slate-600 text-sm">Total Work</p>
                <p className="text-2xl font-bold text-slate-800">
                  {filtered.length}
                </p>
              </div>
              <div className="bg-gradient-to-br from-rose-500 to-pink-500 rounded-xl p-4 shadow-md hover:shadow-lg transition-shadow text-white">
                <p className="text-rose-50 text-sm">Todo</p>
                <p className="text-2xl font-bold">
                  {filtered.filter((w) => w.status === "Todo").length}
                </p>
              </div>
              <div className="bg-gradient-to-br from-amber-500 to-orange-500 rounded-xl p-4 shadow-md hover:shadow-lg transition-shadow text-white">
                <p className="text-amber-50 text-sm">In Progress</p>
                <p className="text-2xl font-bold">
                  {filtered.filter((w) => w.status === "In Progress").length}
                </p>
              </div>
              <div className="bg-gradient-to-br from-emerald-500 to-teal-500 rounded-xl p-4 shadow-md hover:shadow-lg transition-shadow text-white">
                <p className="text-emerald-50 text-sm">Completed</p>
                <p className="text-2xl font-bold">
                  {filtered.filter((w) => w.status === "Completed").length}
                </p>
              </div>
            </div>
          </div>

          {/* Kanban Board */}
          <DragDropContext onDragEnd={onDragEnd}>
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
              {statuses.map((status, idx) => (
                <Droppable droppableId={status} key={status}>
                  {(provided, snapshot) => (
                    <div
                      ref={provided.innerRef}
                      {...provided.droppableProps}
                      className={`
                      bg-white/80 backdrop-blur-sm p-5 rounded-2xl min-h-[500px] shadow-xl
                      border-2 transition-all duration-300
                      ${
                        snapshot.isDraggingOver
                          ? "border-blue-400 bg-blue-50/50 scale-[1.02]"
                          : "border-transparent"
                      }
                      animate-slide-up
                    `}
                      style={{ animationDelay: `${idx * 100}ms` }}
                    >
                      <div
                        className={`flex items-center gap-3 mb-5 pb-4 border-b-2`}
                      >
                        <div
                          className={`w-3 h-3 rounded-full bg-gradient-to-br ${statusColors[status]} animate-pulse`}
                        ></div>
                        <h2 className="text-xl font-bold text-slate-800">
                          {status}
                        </h2>
                        <span className="ml-auto bg-slate-100 text-slate-600 px-3 py-1 rounded-full text-sm font-semibold">
                          {grouped[status].length}
                        </span>
                      </div>

                      <div className="space-y-4">
                        {grouped[status].length === 0 ? (
                          <div className="text-center py-12 text-slate-400">
                            <div className="text-4xl mb-2">📋</div>
                            <p className="text-sm">No items yet</p>
                          </div>
                        ) : (
                          grouped[status].map((item, index) => (
                            <Draggable
                              key={item._id}
                              draggableId={item._id}
                              index={index}
                            >
                              {(prov, snap) => (
                                <div
                                  ref={prov.innerRef}
                                  {...prov.draggableProps}
                                  {...prov.dragHandleProps}
                                  className={`
                                  bg-white shadow-md hover:shadow-xl p-5 rounded-xl
                                  cursor-grab active:cursor-grabbing transition-all duration-300
                                  border-2 border-slate-100 hover:border-blue-300
                                  relative group
                                  ${
                                    snap.isDragging
                                      ? "rotate-3 scale-105 shadow-2xl"
                                      : "hover:scale-[1.02]"
                                  }
                                `}
                                >
                                  <div
                                    onClick={() =>
                                      navigate(`/work/${item._id}`)
                                    }
                                  >
                                    <div
                                      className={`absolute top-0 left-0 w-1 h-full bg-gradient-to-b ${statusColors[status]} rounded-l-xl`}
                                    ></div>

                                    <h3 className="font-bold text-slate-800 mb-2 pr-6">
                                      {item.title}
                                    </h3>

                                    <p className="text-sm text-slate-600 mb-3 line-clamp-2">
                                      {item.description?.slice(0, 70)}...
                                    </p>

                                    <div className="flex justify-between items-center">
                                      <span className="text-blue-600 font-bold text-lg">
                                        ₹{item.amount?.toLocaleString("en-IN")}
                                      </span>
                                      <span className="text-xs bg-slate-100 text-slate-600 px-3 py-1 rounded-full font-medium">
                                        {item.clientId?.name || "No Client"}
                                      </span>
                                    </div>
                                  </div>

                                  <button
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      setEditWork(item);
                                    }}
                                    className="absolute top-3 right-3 text-slate-400 hover:text-blue-600 opacity-0 group-hover:opacity-100 transition-all duration-300 p-2 hover:bg-blue-50 rounded-lg"
                                  >
                                    <FaEdit size={16} />
                                  </button>
                                </div>
                              )}
                            </Draggable>
                          ))
                        )}
                      </div>

                      {provided.placeholder}
                    </div>
                  )}
                </Droppable>
              ))}
            </div>
          </DragDropContext>

          {/* Enhanced Pagination */}
          {totalPages > 1 && (
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4 bg-white rounded-2xl p-6 shadow-lg">
              <button
                className="flex items-center gap-2 px-5 py-2.5 border-2 border-slate-200 rounded-xl disabled:opacity-40 disabled:cursor-not-allowed hover:border-blue-500 hover:bg-blue-50 transition-all duration-300 font-medium text-slate-700 hover:text-blue-600 active:scale-95"
                disabled={page === 1}
                onClick={() => setPage(page - 1)}
              >
                <FaChevronLeft size={14} />
                <span>Previous</span>
              </button>

              <div className="flex items-center gap-2">
                {getPageNumbers().map((pageNum, idx) =>
                  pageNum === "..." ? (
                    <span
                      key={`ellipsis-${idx}`}
                      className="px-2 text-slate-400"
                    >
                      ...
                    </span>
                  ) : (
                    <button
                      key={pageNum}
                      onClick={() => setPage(pageNum)}
                      className={`
                      w-10 h-10 rounded-xl font-semibold transition-all duration-300
                      ${
                        page === pageNum
                          ? "bg-gradient-to-br from-blue-600 to-indigo-600 text-white shadow-lg scale-110"
                          : "bg-slate-100 text-slate-600 hover:bg-slate-200 hover:scale-105"
                      }
                      active:scale-95
                    `}
                    >
                      {pageNum}
                    </button>
                  )
                )}
              </div>

              <button
                className="flex items-center gap-2 px-5 py-2.5 border-2 border-slate-200 rounded-xl disabled:opacity-40 disabled:cursor-not-allowed hover:border-blue-500 hover:bg-blue-50 transition-all duration-300 font-medium text-slate-700 hover:text-blue-600 active:scale-95"
                disabled={page === totalPages}
                onClick={() => setPage(page + 1)}
              >
                <span>Next</span>
                <FaChevronRight size={14} />
              </button>
            </div>
          )}
        </div>

        <style jsx>{`
          @keyframes fade-in {
            from {
              opacity: 0;
              transform: translateY(-20px);
            }
            to {
              opacity: 1;
              transform: translateY(0);
            }
          }

          @keyframes slide-up {
            from {
              opacity: 0;
              transform: translateY(30px);
            }
            to {
              opacity: 1;
              transform: translateY(0);
            }
          }

          .animate-fade-in {
            animation: fade-in 0.6s ease-out;
          }

          .animate-slide-up {
            animation: slide-up 0.6s ease-out backwards;
          }

          .line-clamp-2 {
            display: -webkit-box;
            -webkit-line-clamp: 2;
            -webkit-box-orient: vertical;
            overflow: hidden;
          }
        `}</style>
      </div>
    </MainLayout>
  );
}
