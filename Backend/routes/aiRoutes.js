import express from "express";

import {
    generateWebsite,
    saveProject,
    getProjects,
    getProjectById,
    updateProject
} from "../controllers/aiController.js";

const router = express.Router();

router.post("/generate", generateWebsite);

router.post("/save", saveProject);

router.get("/projects", getProjects);

router.get("/projects/:id", getProjectById);

router.put("/projects/:id", updateProject);

export default router;