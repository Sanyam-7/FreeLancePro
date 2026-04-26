import express from "express";
import {authMiddleware} from "../middlewares/auth.middleware.js";
import {
  startTimer,
  stopTimer,
  getRunningTimer,
  getTimeEntries,
  pauseTimer,
  resumeTimer,
  getUninvoicedTimeEntries
} from "../controllers/time.controller.js";

const router = express.Router();

router.post("/start", authMiddleware, startTimer);
router.post("/stop/:id", authMiddleware, stopTimer);
router.post("/pause/:id", authMiddleware, pauseTimer);    // ✅ NEW
router.post("/resume/:id", authMiddleware, resumeTimer);
router.get("/running", authMiddleware, getRunningTimer);
router.get(
  "/uninvoiced",
  authMiddleware,
  getUninvoicedTimeEntries
);


router.get("/", authMiddleware, getTimeEntries);

export default router;
