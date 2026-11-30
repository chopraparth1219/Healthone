import axios from "axios";

const API = axios.create({
  // This tells it to use your live Render backend on Vercel, or localhost on your PC
  baseURL: process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000",
});

// 1. Symptom Checker (Updated for ABHA)
export const checkSymptoms = (abhaId, symptoms, sourceLanguage = "en") =>
  API.post("/api/symptoms/check", { abha_id: abhaId, symptoms, source_language: sourceLanguage });

// 2. Report Summarizer
export const summarizeReport = (formData) =>
  API.post("/api/reports/summarize", formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });

// 3. Health Recommendations
export const getRecommendations = (profile) =>
  API.post("/api/recommendations/generate", profile);