import Work from "../models/work.model.js";

export const createWork = async (req, res) => {
  try {
    const userId = req.user.id;
    const {
      clientId,
      title,
      description,
      requirements,
      amount,
      priority,
      status,
      startDate,
      dueDate,
    } = req.body;

    const work = await Work.create({
      userId,
      clientId,
      title,
      description,
      requirements,
      amount,
      priority,
      status,
      startDate,
      dueDate,
    });

    res.json({ message: "Work added successfully", work });

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getWork = async (req, res) => {
  try {
    const userId = req.user.id;

    const search = req.query.search || "";
    const status = req.query.status || "all";

    const filter = {
      userId,
      title: { $regex: search, $options: "i" },
    };

    if (status !== "all") {
      filter.status = status;
    }

    const work = await Work.find(filter)
      .populate("clientId", "name email")
      .sort({ createdAt: -1 });

    res.json(work);

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getWorkById = async (req, res) => {
  try {
    const work = await Work.findById(req.params.id)
      .populate("clientId", "name email");

    if (!work) return res.status(404).json({ message: "Work not found" });

    res.json(work);

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const updateWork = async (req, res) => {
  try {
    const updated = await Work.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true }
    );

    if (!updated) return res.status(404).json({ message: "Work not found" });

    res.json({ message: "Work updated", updated });

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const deleteWork = async (req, res) => {
  try {
    const deleted = await Work.findByIdAndDelete(req.params.id);

    if (!deleted) return res.status(404).json({ message: "Work not found" });

    res.json({ message: "Work deleted" });

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const updateWorkStatus = async (req, res) => {
    console.log("called")
  try {
    const { status } = req.body;
    console.log(status, "staus");

    const updated = await Work.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true }
    );

    res.json({ message: "Status updated", updated });

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getCompletedWork = async (req, res) => {
  try {
    const { clientId } = req.query;

    if (!clientId) {
      return res.status(400).json({ message: "clientId is required" });
    }

    const work = await Work.find({
      userId: req.user.id,
      clientId,
      status: "Completed",
    }).sort({ updatedAt: -1 });

    res.json(work);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};