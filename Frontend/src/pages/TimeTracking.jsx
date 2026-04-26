import { useEffect, useState } from "react";
import MainLayout from "../layouts/MainLayout";
import { useTimeStore } from "../store/useTimeStore";
import StartTimerModal from "../components/StartTimerModal";
import TimerBar from "../components/TimerBar";
import { getClients } from "../services/clientService";
import { useWorkStore } from "../store/useWorkStore";
import { FaPlay, FaSearch, FaFilter, FaClock, FaDollarSign } from "react-icons/fa";

export default function TimeTracking() {
  const { timeEntries, loadTimeEntries, loading } = useTimeStore();
  const [showTimerModal, setShowTimerModal] = useState(false);
  const [clients, setClients] = useState([]);
  const { work, loadWork } = useWorkStore();

  // Filter & Search States
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedClient, setSelectedClient] = useState("");
  const [selectedWork, setSelectedWork] = useState("");
  const [billableFilter, setBillableFilter] = useState("all");
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  useEffect(() => {
    loadTimeEntries();
    loadClients();
    loadWork();
  }, []);

  const loadClients = async () => {
    try {
      const res = await getClients();
      setClients(res.data);
    } catch (err) {
      console.error("Failed to load clients");
    }
  };

  const formatDuration = (minutes) => {
    const h = Math.floor(minutes / 60);
    const m = minutes % 60;
    return h > 0 ? `${h}h ${m}m` : `${m}m`;
  };

  // Filter logic
  const filteredEntries = timeEntries.filter((entry) => {
    const matchesSearch = entry.taskName
      ?.toLowerCase()
      .includes(searchQuery.toLowerCase());
    const matchesClient = selectedClient
      ? entry.clientId?._id === selectedClient
      : true;
    const matchesWork = selectedWork ? entry.workId?._id === selectedWork : true;
    const matchesBillable =
      billableFilter === "all"
        ? true
        : billableFilter === "billable"
        ? entry.billable
        : !entry.billable;

    return matchesSearch && matchesClient && matchesWork && matchesBillable;
  });

  // Pagination
  const totalPages = Math.ceil(filteredEntries.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const currentEntries = filteredEntries.slice(startIndex, endIndex);

  // Reset to page 1 when filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, selectedClient, selectedWork, billableFilter]);

  // Calculate totals
  const totalHours = filteredEntries.reduce(
    (sum, entry) => sum + entry.durationMinutes / 60,
    0
  );
  const totalAmount = filteredEntries.reduce(
    (sum, entry) => sum + (entry.amount || 0),
    0
  );
  const billableHours = filteredEntries
    .filter((e) => e.billable)
    .reduce((sum, entry) => sum + entry.durationMinutes / 60, 0);

  const clearFilters = () => {
    setSearchQuery("");
    setSelectedClient("");
    setSelectedWork("");
    setBillableFilter("all");
  };

  return (
    <MainLayout>
      <div className="max-w-7xl mx-auto p-6 space-y-6">
        {/* Header with Stats */}
        <div className="bg-gradient-to-r from-emerald-600 via-teal-600 to-cyan-600 rounded-2xl p-8 text-white shadow-xl">
          <div className="flex justify-between items-center mb-6">
            <div>
              <h1 className="text-4xl font-bold mb-2">Time Tracking</h1>
              <p className="text-emerald-100">
                Monitor your time and maximize billable hours
              </p>
            </div>
            <button
              onClick={() => setShowTimerModal(true)}
              className="flex items-center gap-2 bg-white text-emerald-600 px-6 py-3 rounded-xl font-semibold hover:shadow-lg transform hover:scale-105 transition-all"
            >
              <FaPlay /> Start Timer
            </button>
          </div>

          {/* Stats Cards */}
          <div className="grid grid-cols-4 gap-4">
            <div className="bg-white/10 backdrop-blur-sm rounded-xl p-4 border border-white/20">
              <div className="flex items-center gap-2 text-emerald-100 text-sm mb-1">
                <FaClock />
                <span>Total Hours</span>
              </div>
              <p className="text-3xl font-bold">{totalHours.toFixed(1)}h</p>
            </div>
            <div className="bg-white/10 backdrop-blur-sm rounded-xl p-4 border border-white/20">
              <div className="flex items-center gap-2 text-emerald-100 text-sm mb-1">
                <FaClock />
                <span>Billable Hours</span>
              </div>
              <p className="text-3xl font-bold">{billableHours.toFixed(1)}h</p>
            </div>
            <div className="bg-white/10 backdrop-blur-sm rounded-xl p-4 border border-white/20">
              <div className="flex items-center gap-2 text-emerald-100 text-sm mb-1">
                <FaDollarSign />
                <span>Total Earnings</span>
              </div>
              <p className="text-3xl font-bold">₹{totalAmount.toFixed(0)}</p>
            </div>
            <div className="bg-white/10 backdrop-blur-sm rounded-xl p-4 border border-white/20">
              <p className="text-emerald-100 text-sm">Total Entries</p>
              <p className="text-3xl font-bold mt-1">
                {filteredEntries.length}
              </p>
            </div>
          </div>
        </div>

        {/* Filters Section */}
        <div className="bg-white rounded-2xl shadow-lg p-6 space-y-4">
          <div className="flex items-center gap-2 text-slate-700 font-semibold mb-4">
            <FaFilter className="text-emerald-600" />
            <span>Filters & Search</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
            {/* Search */}
            <div className="relative md:col-span-2">
              <FaSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                placeholder="Search by task name..."
                className="w-full pl-10 pr-4 py-3 border-2 border-slate-200 rounded-xl focus:border-emerald-500 focus:ring-2 focus:ring-emerald-200 outline-none transition-all"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>

            {/* Client Filter */}
            <select
              className="px-4 py-3 border-2 border-slate-200 rounded-xl focus:border-emerald-500 focus:ring-2 focus:ring-emerald-200 outline-none transition-all bg-white"
              value={selectedClient}
              onChange={(e) => setSelectedClient(e.target.value)}
            >
              <option value="">All Clients</option>
              {clients.map((client) => (
                <option key={client._id} value={client._id}>
                  {client.name}
                </option>
              ))}
            </select>

            {/* Work Filter */}
            <select
              className="px-4 py-3 border-2 border-slate-200 rounded-xl focus:border-emerald-500 focus:ring-2 focus:ring-emerald-200 outline-none transition-all bg-white"
              value={selectedWork}
              onChange={(e) => setSelectedWork(e.target.value)}
            >
              <option value="">All Works</option>
              {work.map((w) => (
                <option key={w._id} value={w._id}>
                  {w.title}
                </option>
              ))}
            </select>

            {/* Billable Filter */}
            <select
              className="px-4 py-3 border-2 border-slate-200 rounded-xl focus:border-emerald-500 focus:ring-2 focus:ring-emerald-200 outline-none transition-all bg-white"
              value={billableFilter}
              onChange={(e) => setBillableFilter(e.target.value)}
            >
              <option value="all">All Types</option>
              <option value="billable">Billable Only</option>
              <option value="non-billable">Non-Billable Only</option>
            </select>
          </div>

          {/* Active Filters */}
          {(searchQuery || selectedClient || selectedWork || billableFilter !== "all") && (
            <div className="flex items-center gap-3 flex-wrap">
              <span className="text-sm text-slate-600">Active filters:</span>
              {searchQuery && (
                <span className="bg-emerald-100 text-emerald-700 px-3 py-1 rounded-full text-sm font-medium">
                  Search: "{searchQuery}"
                </span>
              )}
              {selectedClient && (
                <span className="bg-teal-100 text-teal-700 px-3 py-1 rounded-full text-sm font-medium">
                  Client: {clients.find((c) => c._id === selectedClient)?.name}
                </span>
              )}
              {selectedWork && (
                <span className="bg-cyan-100 text-cyan-700 px-3 py-1 rounded-full text-sm font-medium">
                  Work: {work.find((w) => w._id === selectedWork)?.title}
                </span>
              )}
              {billableFilter !== "all" && (
                <span className="bg-blue-100 text-blue-700 px-3 py-1 rounded-full text-sm font-medium">
                  {billableFilter === "billable" ? "Billable" : "Non-Billable"}
                </span>
              )}
              <button
                onClick={clearFilters}
                className="text-sm text-red-600 hover:text-red-700 font-medium underline"
              >
                Clear all filters
              </button>
            </div>
          )}
        </div>

        {/* Table */}
        {loading ? (
          <div className="bg-white rounded-2xl shadow-lg p-12 text-center">
            <div className="inline-block animate-spin rounded-full h-12 w-12 border-4 border-emerald-500 border-t-transparent"></div>
            <p className="mt-4 text-slate-600">Loading time entries...</p>
          </div>
        ) : currentEntries.length === 0 ? (
          <div className="bg-white rounded-2xl shadow-lg p-16 text-center">
            <div className="w-20 h-20 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <FaClock className="text-slate-400 text-3xl" />
            </div>
            <p className="text-slate-500 text-lg font-medium">
              No time entries found
            </p>
            <p className="text-slate-400 text-sm mt-2">
              {timeEntries.length === 0
                ? "Start tracking your time to see entries here"
                : "Try adjusting your filters"}
            </p>
          </div>
        ) : (
          <div className="bg-white shadow-xl rounded-2xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gradient-to-r from-slate-50 to-slate-100">
                  <tr>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-slate-700">
                      Task
                    </th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-slate-700">
                      Work
                    </th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-slate-700">
                      Client
                    </th>
                    <th className="px-6 py-4 text-center text-sm font-semibold text-slate-700">
                      Duration
                    </th>
                    <th className="px-6 py-4 text-center text-sm font-semibold text-slate-700">
                      Rate
                    </th>
                    <th className="px-6 py-4 text-center text-sm font-semibold text-slate-700">
                      Amount
                    </th>
                    <th className="px-6 py-4 text-center text-sm font-semibold text-slate-700">
                      Billable
                    </th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-200">
                  {currentEntries.map((t) => (
                    <tr
                      key={t._id}
                      className="hover:bg-emerald-50/50 transition-colors"
                    >
                      <td className="px-6 py-4">
                        <p className="font-semibold text-slate-800">
                          {t.taskName}
                        </p>
                        {t.description && (
                          <p className="text-sm text-slate-500 mt-1 line-clamp-1">
                            {t.description}
                          </p>
                        )}
                      </td>
                      <td className="px-6 py-4">
                        <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-700">
                          {t.workId?.title || "-"}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-slate-600">
                        {t.clientId?.name || "-"}
                      </td>
                      <td className="px-6 py-4 text-center">
                        <span className="inline-flex items-center gap-1 font-semibold text-slate-700">
                          <FaClock className="text-slate-400" />
                          {formatDuration(t.durationMinutes)}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-center text-slate-700 font-medium">
                        ₹{t.hourlyRate}/hr
                      </td>
                      <td className="px-6 py-4 text-center">
                        <span className="font-bold text-emerald-600 text-lg">
                          ₹{t.amount?.toFixed(2) || "0.00"}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-center">
                        <span
                          className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold ${
                            t.billable
                              ? "bg-green-100 text-green-700"
                              : "bg-gray-200 text-gray-600"
                          }`}
                        >
                          {t.billable ? "✓ Billable" : "✗ Non-Billable"}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="bg-slate-50 px-6 py-4 border-t border-slate-200">
                <div className="flex items-center justify-between">
                  <p className="text-sm text-slate-600">
                    Showing {startIndex + 1} to{" "}
                    {Math.min(endIndex, filteredEntries.length)} of{" "}
                    {filteredEntries.length} entries
                  </p>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                      disabled={currentPage === 1}
                      className="px-4 py-2 border-2 border-slate-300 rounded-lg font-medium text-slate-700 hover:bg-slate-100 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                    >
                      Previous
                    </button>

                    <div className="flex items-center gap-1">
                      {Array.from({ length: totalPages }, (_, i) => i + 1).map(
                        (page) => (
                          <button
                            key={page}
                            onClick={() => setCurrentPage(page)}
                            className={`w-10 h-10 rounded-lg font-semibold transition-all ${
                              currentPage === page
                                ? "bg-gradient-to-r from-emerald-600 to-teal-600 text-white shadow-lg"
                                : "bg-white border-2 border-slate-300 text-slate-700 hover:bg-slate-100"
                            }`}
                          >
                            {page}
                          </button>
                        )
                      )}
                    </div>

                    <button
                      onClick={() =>
                        setCurrentPage((p) => Math.min(totalPages, p + 1))
                      }
                      disabled={currentPage === totalPages}
                      className="px-4 py-2 border-2 border-slate-300 rounded-lg font-medium text-slate-700 hover:bg-slate-100 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                    >
                      Next
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Modals */}
        {showTimerModal && (
          <StartTimerModal
            clients={clients}
            works={work}
            onClose={() => setShowTimerModal(false)}
          />
        )}

        <TimerBar />
      </div>
    </MainLayout>
  );
}