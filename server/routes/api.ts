import { Router } from "express";
import { getComplaints, createComplaint, updateComplaintStatus, addComment, checkDuplicates, upvoteComplaint } from "../controllers/complaints";
import { login, getMe } from "../controllers/auth";

const router = Router();

// Auth
router.post("/auth/login", login);
router.get("/auth/me", getMe);

// Complaints
router.get("/complaints", getComplaints);
router.post("/complaints/check-duplicates", checkDuplicates);
router.post("/complaints", createComplaint);
router.post("/complaints/:id/upvote", upvoteComplaint);
router.patch("/complaints/:id/status", updateComplaintStatus);
router.post("/complaints/:id/comments", addComment);

export default router;
