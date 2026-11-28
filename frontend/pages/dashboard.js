import { useState, useEffect } from "react";
import axios from "axios";
import Navbar from "../components/Navbar";

export default function Dashboard() {
  const [cases, setCases] = useState([]);
  const [loading, setLoading] = useState(true);

  // Fetch cases when the page loads
  useEffect(() => {
    const fetchCases = async () => {
      try {
        const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";
        const res = await axios.get(`${API_URL}/api/symptoms/cases`);
        setCases(res.data);
      } catch (err) {
        console.error("Failed to fetch cases", err);
      }
      setLoading(false);
    };
    fetchCases();
  }, []);

  // Helper to color the cards based on risk
  const getCardStyle = (color) => {
    if (color === "RED") return "bg-red-50 border-red-500 text-red-900";
    if (color === "YELLOW") return "bg-yellow-50 border-yellow-500 text-yellow-900";
    return "bg-green-50 border-green-500 text-green-900";
  };

  const getBadgeStyle = (color) => {
    if (color === "RED") return "bg-red-500 text-white";
    if (color === "YELLOW") return "bg-yellow-500 text-white";
    return "bg-green-500 text-white";
  };

  return (
    <div className="min-h-screen bg-gray-100 font-sans">
      <Navbar />
      <main className="max-w-5xl mx-auto px-4 py-12">
        <div className="flex justify-between items-end mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">Doctor Dashboard</h1>
            <p className="text-gray-500">Prioritized triage cases from PHC workers.</p>
          </div>
          <div className="text-sm text-gray-500 bg-white px-4 py-2 rounded-lg shadow-sm border">
            Total Cases: <span className="font-bold text-gray-800">{cases.length}</span>
          </div>
        </div>

        {loading ? (
          <div className="text-center py-20 text-gray-500">Loading cases...</div>
        ) : cases.length === 0 ? (
          <div className="text-center py-20 bg-white rounded-2xl shadow-sm text-gray-500">
            No triage cases found.
          </div>
        ) : (
          <div className="space-y-4">
            {cases.map((c) => (
              <div 
                key={c.id} 
                className={`p-6 rounded-2xl shadow-sm border-l-8 ${getCardStyle(c.risk_color)}`}
              >
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h2 className="text-xl font-bold">{c.patient_name}</h2>
                    
                    {/* Phase 7: Display ABHA ID if it exists */}
                    {c.abha_id && (
                      <p className="text-sm font-mono text-blue-700 bg-blue-50 px-2 py-0.5 rounded inline-block mt-1 border border-blue-200">
                        ABHA: {c.abha_id}
                      </p>
                    )}
                    
                    <p className="text-sm opacity-75 mt-1">
                      {new Date(c.created_at).toLocaleString()}
                    </p>
                  </div>
                  
                  <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wide ${getBadgeStyle(c.risk_color)}`}>
                    {c.risk_color} ALERT
                  </span>
                </div>
                
                <div className="mb-4">
                  <h3 className="text-sm font-semibold uppercase opacity-75 mb-1">Reported Symptoms:</h3>
                  <p className="font-medium bg-white bg-opacity-50 p-3 rounded-lg border border-gray-200">
                    "{c.symptoms}"
                  </p>
                </div>

                <div>
                  <h3 className="text-sm font-semibold uppercase opacity-75 mb-1">AI Assessment:</h3>
                  <p className="text-sm whitespace-pre-wrap">{c.ai_response}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}