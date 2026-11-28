import { useState, useRef } from "react";
import { checkSymptoms } from "../lib/api";
import { transcribeAudio } from "../lib/speech";
import { db } from "../lib/db";
import { encryptData } from "../lib/crypto"; // Phase 8: Import encryption
import Navbar from "../components/Navbar";

export default function Symptoms() {
  const [abhaId, setAbhaId] = useState(""); 
  const [symptoms, setSymptoms] = useState("");
  const [result, setResult] = useState("");
  const [loading, setLoading] = useState(false);
  
  // Audio recording states (Phase 2)
  const [isRecording, setIsRecording] = useState(false);
  const [isTranscribing, setIsTranscribing] = useState(false);
  const mediaRecorderRef = useRef(null);
  const audioChunksRef = useRef([]);

   // --- Start Recording ---
  const startRecording = async () => {
    try {
      // Request microphone permission
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      mediaRecorderRef.current = new MediaRecorder(stream);
      audioChunksRef.current = [];

      mediaRecorderRef.current.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };

      mediaRecorderRef.current.onstop = async () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: "audio/wav" });
        setIsTranscribing(true);
        
        try {
          const text = await transcribeAudio(audioBlob);
          setSymptoms((prev) => (prev ? prev + " " + text : text));
        } catch (error) {
          console.error("Transcription error:", error);
          alert("Transcription failed. The model might still be downloading. Check the console.");
        } finally {
          setIsTranscribing(false);
          // Ensure stream is stopped
          stream.getTracks().forEach((track) => track.stop());
        }
      };

      mediaRecorderRef.current.start();
      setIsRecording(true);
    } catch (err) {
      console.error("Mic error:", err);
      alert("Microphone access denied or not found.");
      setIsRecording(false); // Reset UI if it fails
    }
  };

  // --- Stop Recording ---
  const stopRecording = () => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state === "recording") {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
    }
  };

  // --- Submit to Backend (With Offline Encryption) ---
  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setResult("");

    if (navigator.onLine) {
      // 1. User is ONLINE: Send directly to FastAPI
      try {
        const res = await checkSymptoms(abhaId, symptoms);
        setResult(res.data.ai_response);
        setSymptoms("");
        setAbhaId("");
      } catch (err) {
        const errorMessage = err.response?.data?.detail || err.message;
        alert("Error: " + errorMessage);
      }
    } else {
      // 2. User is OFFLINE: Encrypt and save to IndexedDB
      try {
        await db.pendingTriage.add({
          abha_id: encryptData(abhaId),           // Phase 8: Encrypted
          patientName: "Unknown Patient",
          transcribedText: encryptData(symptoms), // Phase 8: Encrypted
          timestamp: new Date(),
          synced: 0, 
        });
        setResult("📶 You are offline. The report has been encrypted and saved locally. It will automatically sync when your internet returns.");
        setSymptoms("");
        setAbhaId("");
      } catch (dbError) {
        console.error("Failed to save offline:", dbError);
        alert("Failed to save data offline.");
      }
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-gray-50 font-sans">
      <Navbar />
      <main className="max-w-3xl mx-auto px-4 py-12">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Symptom Checker</h1>
        <p className="text-gray-500 mb-8">Describe your symptoms in detail or use the microphone.</p>

        <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100">
          <form onSubmit={handleSubmit}>
            
            {/* ABHA ID Input (Phase 7) */}
            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                ABHA ID (Optional)
              </label>
              <input
                type="text"
                className="w-full border border-gray-300 rounded-xl p-3 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition"
                placeholder="e.g., 12-3456-7890-1234"
                value={abhaId}
                onChange={(e) => setAbhaId(e.target.value)}
              />
              <p className="text-xs text-gray-500 mt-1">Enter a 14-digit ABHA number to link this triage to your health record.</p>
            </div>

            <label className="block text-sm font-medium text-gray-700 mb-2">How are you feeling?</label>
            
            <textarea
              className="w-full border border-gray-300 rounded-xl p-4 h-32 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition resize-none mb-4"
              placeholder="e.g., I have had a throbbing headache..."
              value={symptoms}
              onChange={(e) => setSymptoms(e.target.value)}
              required
            />

            {/* Push to Talk UI (Phase 2) */}
            <div className="flex items-center gap-4 mb-6">
              {!isRecording ? (
                <button
                  type="button"
                  onClick={startRecording}
                  disabled={isTranscribing}
                  className="flex items-center gap-2 bg-red-100 text-red-700 px-4 py-2 rounded-xl hover:bg-red-200 transition font-medium disabled:opacity-50"
                >
                  🎤 {isTranscribing ? "Transcribing..." : "Record Voice"}
                </button>
              ) : (
                <button
                  type="button"
                  onClick={stopRecording}
                  className="flex items-center gap-2 bg-red-600 text-white px-4 py-2 rounded-xl hover:bg-red-700 transition font-medium animate-pulse"
                >
                  ⏹️ Stop Recording
                </button>
              )}
              {isRecording && <span className="text-sm text-red-500 font-medium">Listening...</span>}
            </div>

            <button
              type="submit"
              disabled={loading || isTranscribing || isRecording}
              className="w-full bg-blue-600 text-white font-semibold py-3 rounded-xl hover:bg-blue-700 transition disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? "Analyzing Symptoms..." : "Check Symptoms"}
            </button>
          </form>
        </div>

        {result && (
          <div className="mt-8 bg-white p-8 rounded-2xl shadow-sm border-l-4 border-blue-500">
            <h2 className="text-xl font-bold text-gray-800 mb-4 flex items-center gap-2">
              <span>🤖</span> Assessment
            </h2>
            <div className="text-gray-700 whitespace-pre-wrap leading-relaxed">
              {result}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}