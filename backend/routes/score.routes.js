import { Router } from "express";
import { addScore, getLeaderboard, getScores, getSubjectProgress } from "../controller/score.conroller.js";

const router = Router();

router.post("/add_score", addScore);
router.get("/all_user_scores", getScores);
router.get("/subject_progress", getSubjectProgress);
router.get("/leaderboard", getLeaderboard);



export default router;
