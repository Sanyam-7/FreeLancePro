import TimeEntry from "../models/timeEntry.model.js";

/**
 * START TIMER
 */
export const startTimer = async (req, res) => {
  try {
    const userId = req.user.id;
    const { clientId, workId, taskName, description, hourlyRate, billable } = req.body;

    // ❌ Prevent multiple running timers
    const runningTimer = await TimeEntry.findOne({
      userId,
      isRunning: true,
    });

    if (runningTimer) {
      return res.status(400).json({
        message: "A timer is already running",
      });
    }

    const entry = await TimeEntry.create({
      userId,
      clientId,
      workId,
      taskName,
      description,
      hourlyRate,
      billable,
      startTime: new Date(),
      isRunning: true,
    });

    res.status(201).json(entry);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

/**
 * STOP TIMER
 */
/* ---------- STOP TIMER (UPDATED) ---------- */
export const stopTimer = async (req, res) => {
  try {
    const timer = await TimeEntry.findOne({
      _id: req.params.id,
      userId: req.user.id,
      endTime: null,
    })
      .populate("clientId", "name")
      .populate("workId", "title");

    if (!timer) {
      return res.status(404).json({ message: "Timer not found" });
    }

    const endTime = new Date();
    timer.endTime = endTime;
    timer.isRunning = false; 

    // ✅ If paused, add final pause duration
    if (timer.isPaused && timer.pausedAt) {
      const pauseStart = new Date(timer.pausedAt);
      const pauseDuration = Math.floor((endTime - pauseStart) / 1000);
      
      timer.pauseHistory.push({
        pausedAt: timer.pausedAt,
        resumedAt: endTime,
        duration: pauseDuration
      });
      
      timer.pausedDuration += pauseDuration;
      timer.isPaused = false;
    }

    // Calculate total duration (excluding paused time)
    const startTime = new Date(timer.startTime);
    const totalSeconds = Math.floor((endTime - startTime) / 1000);
    const activeDuration = totalSeconds - timer.pausedDuration;
    
    timer.durationMinutes = Math.floor(activeDuration / 60);

    // Calculate amount
    timer.amount = (timer.durationMinutes / 60) * timer.hourlyRate;

    await timer.save();

    res.json(timer);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
/**
 * GET RUNNING TIMER
 */
export const getRunningTimer = async (req, res) => {
  try {
    const userId = req.user.id;

    const timer = await TimeEntry.findOne({
      userId,
      isRunning: true,
    }).populate("clientId");

    res.json(timer || null);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

/**
 * GET TIME ENTRIES
 */
export const getTimeEntries = async (req, res) => {
  try {
    const userId = req.user.id;
    const { clientId, billable, from, to } = req.query;

    const query = { userId };

    if (clientId) query.clientId = clientId;
    if (billable !== undefined) query.billable = billable === "true";

    if (from || to) {
      query.startTime = {};
      if (from) query.startTime.$gte = new Date(from);
      if (to) query.startTime.$lte = new Date(to);
    }

    const entries = await TimeEntry.find(query)
      .populate("clientId")
      .populate("workId")
      .sort({ startTime: -1 });

    res.json(entries);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

/* ---------- PAUSE TIMER ---------- */
export const pauseTimer = async (req, res) => {
  try {
    const timer = await TimeEntry.findOne({
      _id: req.params.id,
      userId: req.user.id,
      endTime: null,  // Only running timers
      isPaused: false  // Not already paused
    });

    if (!timer) {
      return res.status(404).json({ message: "Active timer not found" });
    }

    timer.isPaused = true;
    timer.pausedAt = new Date();
    await timer.save();

    res.json(timer);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

/* ---------- RESUME TIMER ---------- */
export const resumeTimer = async (req, res) => {
  try {
    const timer = await TimeEntry.findOne({
      _id: req.params.id,
      userId: req.user.id,
      endTime: null,
      isPaused: true
    });

    if (!timer) {
      return res.status(404).json({ message: "Paused timer not found" });
    }

    // Calculate pause duration
    const pauseStart = new Date(timer.pausedAt);
    const pauseEnd = new Date();
    const pauseDuration = Math.floor((pauseEnd - pauseStart) / 1000); // in seconds

    // Add to pause history
    timer.pauseHistory.push({
      pausedAt: timer.pausedAt,
      resumedAt: pauseEnd,
      duration: pauseDuration
    });

    // Update total paused duration
    timer.pausedDuration += pauseDuration;

    // Reset pause state
    timer.isPaused = false;
    timer.pausedAt = null;

    await timer.save();

    res.json(timer);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getUninvoicedTimeEntries = async (req, res) => {
  try {
    const { clientId } = req.query;

    if (!clientId) {
      return res.status(400).json({ message: "clientId is required" });
    }

    const entries = await TimeEntry.find({
      userId: req.user.id,
      clientId,
      billable: true,
      isInvoiced: false,
    })
      .populate("clientId", "name")
      .sort({ startTime: -1 });

    res.json(entries);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
