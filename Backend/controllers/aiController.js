import "dotenv/config";
import { GoogleGenAI } from "@google/genai";
import db from "../config/db.js";

// Initialize Gemini
const ai = new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY
});

// Generate website using Gemini
export const generateWebsite = async (req, res) => {
    try {
        const { prompt } = req.body;

        if (!prompt || typeof prompt !== "string" || !prompt.trim()) {
            return res.status(400).json({
                message: "Please enter a website description."
            });
        }

        if (prompt.length > 4000) {
            return res.status(400).json({
                message: "Prompt must be under 4000 characters."
            });
        }

        const instructions = `
        You are a professional frontend website developer.
        Create a complete, modern and responsive website.
        User requirements:
        ${prompt.trim()}
        `;

        // Gemini API request
        const response = await ai.models.generateContent({
            model: process.env.GEMINI_MODEL || "gemini-3.8-flash",
            contents: instructions
        });

        let html = response.text;

        if (!html || !html.trim()) {
            return res.status(502).json({
                message: "Gemini returned an empty response."
            });
        }

        // Remove accidental Markdown fences
        html = html
            .replace(/^```html\s*/i, "")
            .replace(/^```\s*/i, "")
            .replace(/\s*```$/, "")
            .trim();

        return res.status(200).json({
            message: "Website generated successfully!",
            html: html
        });

    } catch (error) {
        console.error("Gemini API Error:", error);

        return res.status(500).json({
            message: "Gemini website generation failed.",
            error: error.message
        });
    }
};


// Save website project
export const saveProject = async (req, res) => {
    try {
        const { project_name, prompt, html_code } = req.body;

        if (
            typeof project_name !== "string" ||
            !project_name.trim() ||
            typeof prompt !== "string" ||
            typeof html_code !== "string" ||
            !html_code.trim()
        ) {
            return res.status(400).json({
                message: "Project name, prompt and HTML code are required."
            });
        }

        const [result] = await db.execute(
            `INSERT INTO projects
            (project_name, prompt, html_code)
            VALUES (?, ?, ?)`,
            [project_name.trim(), prompt, html_code]
        );

        res.status(201).json({
            message: "Project saved successfully!",
            projectId: result.insertId
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            message: "Could not save project."
        });
    }
};


// Get all projects
export const getProjects = async (req, res) => {
    try {
        const [projects] = await db.execute(
            `SELECT id, project_name, prompt, created_at
             FROM projects
             ORDER BY created_at DESC`
        );

        res.status(200).json(projects);

    } catch (error) {
        console.error(error);

        res.status(500).json({
            message: "Could not fetch projects."
        });
    }
};


// Get project by ID
export const getProjectById = async (req, res) => {
    try {
        const [projects] = await db.execute(
            "SELECT * FROM projects WHERE id = ?",
            [req.params.id]
        );

        if (projects.length === 0) {
            return res.status(404).json({
                message: "Project not found."
            });
        }

        res.json(projects[0]);

    } catch (error) {
        console.error(error);

        res.status(500).json({
            message: "Could not fetch project."
        });
    }
};


// Update project
export const updateProject = async (req, res) => {
    try {
        const { project_name, html_code } = req.body;

        if (
            typeof project_name !== "string" ||
            !project_name.trim() ||
            typeof html_code !== "string" ||
            !html_code.trim()
        ) {
            return res.status(400).json({
                message: "Valid project name and HTML code are required."
            });
        }

        const [result] = await db.execute(
            `UPDATE projects
             SET project_name = ?, html_code = ?
             WHERE id = ?`,
            [project_name.trim(), html_code, req.params.id]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({
                message: "Project not found."
            });
        }

        res.json({
            message: "Project updated successfully!"
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            message: "Could not update project."
        });
    }
};