import { useEffect, useState } from "react";
import { useTimeStore } from "../store/useTimeStore";
import toast from "react-hot-toast";
import { FaPause, FaPlay, FaStop, FaClock, FaUser, FaBriefcase } from "react-icons/fa";

export default function TimerBar() {
  const {
    runningTimer,
    loadRunningTimer,
    stopTimer,
    pauseTimer,
    resumeTimer,
    loading,
  } = useTimeStore();

  const [elapsed, setElapsed] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  // Load active timer on refresh
  useEffect(() => {
    loadRunningTimer();
  }, []);

  // Check if timer is paused from backend
  useEffect(() => {
    if (runningTimer) {
      setIsPaused(runningTimer.isPaused || false);
    }
  }, [runningTimer]);

  // LIVE TIMER LOGIC
  useEffect(() => {
    if (!runningTimer?.startTime || isPaused) return;

    const start = new Date(runningTimer.startTime).getTime();
    const pausedDuration = runningTimer.pausedDuration || 0;

    const interval = setInterval(() => {
      const now = Date.now();
      const totalElapsed = Math.floor((now - start) / 1000) - pausedDuration;
      setElapsed(totalElapsed);
    }, 1000);

    return () => clearInterval(interval);
  }, [runningTimer, isPaused]);

  const handleStop = async () => {
    try {
      await stopTimer();
      toast.success("Timer stopped successfully");
    } catch {
      toast.error("Failed to stop timer");
    }
  };

  const handlePause = async () => {
    try {
      await pauseTimer();
      setIsPaused(true);
      toast.success("Timer paused");
    } catch {
      toast.error("Failed to pause timer");
    }
  };

  const handleResume = async () => {
    try {
      await resumeTimer();
      setIsPaused(false);
      toast.success("Timer resumed");
    } catch {
      toast.error("Failed to resume timer");
    }
  };

  if (!runningTimer) return null;

  // Format seconds → hh:mm:ss
  const formatTime = (sec) => {
    const h = Math.floor(sec / 3600);
    const m = Math.floor((sec % 3600) / 60);
    const s = sec % 60;
    return {
      hours: String(h).padStart(2, '0'),
      minutes: String(m).padStart(2, '0'),
      seconds: String(s).padStart(2, '0')
    };
  };

  const time = formatTime(elapsed);

  return (
    <div className="fixed bottom-6 right-6 z-50 animate-slideUp">
      <div className="bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 rounded-3xl shadow-2xl border border-slate-700 overflow-hidden w-[380px]">
        {/* Animated Border */}
        <div className={`h-1 bg-gradient-to-r ${isPaused ? 'from-yellow-500 to-orange-500' : 'from-emerald-500 via-teal-500 to-cyan-500'} ${!isPaused && 'animate-pulse'}`}></div>
        
        <div className="p-6">
          {/* Status Badge */}
          <div className="flex items-center justify-between mb-4">
            <span className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-semibold ${
              isPaused 
                ? 'bg-yellow-500/20 text-yellow-400 border border-yellow-500/30' 
                : 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
            }`}>
              <span className={`w-2 h-2 rounded-full ${isPaused ? 'bg-yellow-400' : 'bg-emerald-400 animate-pulse'}`}></span>
              {isPaused ? 'PAUSED' : 'RUNNING'}
            </span>
            
            {runningTimer.billable && (
              <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-blue-500/20 text-blue-400 border border-blue-500/30">
                💰 Billable
              </span>
            )}
          </div>

          {/* Task Name */}
          <div className="mb-4">
            <h3 className="text-white font-bold text-xl mb-2 flex items-start gap-2">
              <FaClock className="text-emerald-400 mt-1 flex-shrink-0" />
              <span className="line-clamp-2">{runningTimer.taskName}</span>
            </h3>
          </div>

          {/* Work & Client Info */}
          <div className="space-y-2 mb-6">
            {runningTimer.workId?.title && (
              <div className="flex items-center gap-2 text-slate-400 text-sm">
                <FaBriefcase className="text-slate-500 flex-shrink-0" />
                <span className="truncate">{runningTimer.workId.title}</span>
              </div>
            )}
            {runningTimer.clientId?.name && (
              <div className="flex items-center gap-2 text-slate-400 text-sm">
                <FaUser className="text-slate-500 flex-shrink-0" />
                <span className="truncate">{runningTimer.clientId.name}</span>
              </div>
            )}
          </div>

          {/* Timer Display */}
          <div className="bg-slate-800/50 rounded-2xl p-6 mb-6 border border-slate-700/50">
            <div className="flex items-center justify-center gap-3 text-center">
              <div className="flex flex-col items-center">
                <div className="text-5xl font-bold bg-gradient-to-br from-emerald-400 to-teal-400 bg-clip-text text-transparent">
                  {time.hours}
                </div>
                <div className="text-xs text-slate-500 mt-1 font-semibold">HOURS</div>
              </div>
              
              <div className="text-4xl font-bold text-slate-600">:</div>
              
              <div className="flex flex-col items-center">
                <div className="text-5xl font-bold bg-gradient-to-br from-teal-400 to-cyan-400 bg-clip-text text-transparent">
                  {time.minutes}
                </div>
                <div className="text-xs text-slate-500 mt-1 font-semibold">MINUTES</div>
              </div>
              
              <div className="text-4xl font-bold text-slate-600">:</div>
              
              <div className="flex flex-col items-center">
                <div className="text-5xl font-bold bg-gradient-to-br from-cyan-400 to-blue-400 bg-clip-text text-transparent">
                  {time.seconds}
                </div>
                <div className="text-xs text-slate-500 mt-1 font-semibold">SECONDS</div>
              </div>
            </div>

            {/* Rate Display */}
            {runningTimer.hourlyRate && (
              <div className="mt-4 pt-4 border-t border-slate-700/50">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-slate-400">Hourly Rate:</span>
                  <span className="text-emerald-400 font-semibold">₹{runningTimer.hourlyRate}/hr</span>
                </div>
                <div className="flex items-center justify-between text-sm mt-2">
                  <span className="text-slate-400">Earnings so far:</span>
                  <span className="text-white font-bold">
                    ₹{((elapsed / 3600) * runningTimer.hourlyRate).toFixed(2)}
                  </span>
                </div>
              </div>
            )}
          </div>

          {/* Action Buttons */}
          <div className="grid grid-cols-2 gap-3">
            {/* Pause/Resume Button */}
            {!isPaused ? (
              <button
                onClick={handlePause}
                disabled={loading}
                className="flex items-center justify-center gap-2 bg-gradient-to-r from-yellow-500 to-orange-500 text-white px-4 py-3 rounded-xl font-semibold hover:shadow-lg hover:shadow-yellow-500/50 transform hover:scale-105 active:scale-95 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <FaPause />
                <span>Pause</span>
              </button>
            ) : (
              <button
                onClick={handleResume}
                disabled={loading}
                className="flex items-center justify-center gap-2 bg-gradient-to-r from-emerald-500 to-teal-500 text-white px-4 py-3 rounded-xl font-semibold hover:shadow-lg hover:shadow-emerald-500/50 transform hover:scale-105 active:scale-95 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <FaPlay />
                <span>Resume</span>
              </button>
            )}

            {/* Stop Button */}
            <button
              onClick={handleStop}
              disabled={loading}
              className="flex items-center justify-center gap-2 bg-gradient-to-r from-red-500 to-rose-500 text-white px-4 py-3 rounded-xl font-semibold hover:shadow-lg hover:shadow-red-500/50 transform hover:scale-105 active:scale-95 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <FaStop />
              <span>{loading ? "Stopping..." : "Stop"}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Animations */}
      <style jsx>{`
        @keyframes slideUp {
          from {
            opacity: 0;
            transform: translateY(20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        .animate-slideUp {
          animation: slideUp 0.4s cubic-bezier(0.16, 1, 0.3, 1);
        }
      `}</style>
    </div>
  );
}