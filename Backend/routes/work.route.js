import { Router } from "express";
import { authMiddleware } from "../middlewares/auth.middleware.js";
import { upload } from "../config/upload.js";
import Work from "../models/work.model.js";


import {
  createWork,
  getWork,
  getWorkById,
  updateWork,
  deleteWork,
  updateWorkStatus,
  getCompletedWork,
} from "../controllers/work.controller.js";

const router = Router();

router.use(authMiddleware);

router.post("/", createWork);
router.get("/", getWork);
router.get("/completed", authMiddleware, getCompletedWork)
router.get("/:id", getWorkById);
router.put("/:id", updateWork);
router.patch("/:id/status", updateWorkStatus);
router.delete("/:id", deleteWork);
router.post("/:id/upload", upload.array("files"), async (req, res) => {
  const files = req.files.map((f) => ({
    name: f.originalname,
    url: `/uploads/${f.filename}`,
  }));

  const work = await Work.findByIdAndUpdate(
    req.params.id,
    { $push: { attachments: { $each: files } } },
    { new: true }
  );

  res.json(work);
});

export default router;
