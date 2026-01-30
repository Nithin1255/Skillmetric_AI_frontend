import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { interviewAPI } from "../services/api";
import {
  Loader2,
  CheckCircle,
  AlertTriangle,
  Home,
  BarChart3,
  MessageSquare,
} from "lucide-react";

const ResultsPage = () => {
  const navigate = useNavigate();
  const [results, setResults] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // --- 1. FETCH DATA ---
  useEffect(() => {
    const fetchResults = async () => {
      try {
        console.log("📊 Fetching results...");
        const data = await interviewAPI.getResults();
        setResults(data);
      } catch (err) {
        console.error("Failed to load results:", err);
        setError("Could not load interview results. Please try again.");
      } finally {
        setLoading(false);
      }
    };

    fetchResults();
    const interval = setInterval(fetchResults, 3000);
    const timeout = setTimeout(() => clearInterval(interval), 30000);

    return () => {
      clearInterval(interval);
      clearTimeout(timeout);
    };
  }, []);

  // --- 2. CALCULATE METRICS (Updated) ---
  const calculateMetrics = (data) => {
    if (!data || Object.keys(data).length === 0)
      return { overall: 0, technical: 0, communication: 0 };

    let totalTech = 0;
    let totalComm = 0;
    let count = 0;

    Object.values(data).forEach((item) => {
      if (item.feedback) {
        totalTech += item.feedback.technical_score || 0;
        totalComm += item.feedback.communication_score || 0;
        count++;
      }
    });

    if (count === 0) return { overall: 0, technical: 0, communication: 0 };

    // Calculate averages (Scale 0-10 -> 0-100%)
    return {
      technical: Math.round((totalTech / count) * 10),
      communication: Math.round((totalComm / count) * 10),
      overall: Math.round(((totalTech + totalComm) / (count * 2)) * 100),
    };
  };

  const getScoreColor = (score) => {
    if (score >= 8) return "bg-green-100 text-green-800 border-green-200";
    if (score >= 5) return "bg-yellow-100 text-yellow-800 border-yellow-200";
    return "bg-red-100 text-red-800 border-red-200";
  };

  // --- 3. RENDER ---
  if (loading && !results) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-gray-50">
        <Loader2 className="w-12 h-12 animate-spin text-blue-600 mb-4" />
        <h2 className="text-xl font-semibold text-gray-700">
          Finalizing Your Report...
        </h2>
        <p className="text-gray-500">
          Analyzing transcripts and computing scores.
        </p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center p-8 max-w-md">
          <AlertTriangle className="w-16 h-16 text-red-500 mx-auto mb-4" />
          <h2 className="text-2xl font-bold mb-2">Analysis Error</h2>
          <p className="text-gray-600 mb-6">{error}</p>
          <button
            onClick={() => navigate("/landing-page")}
            className="px-6 py-2 bg-blue-600 text-white rounded-lg"
          >
            Return Dashboard
          </button>
        </div>
      </div>
    );
  }

  const scores = calculateMetrics(results);
  const resultKeys = Object.keys(results || {});

  return (
    <div className="min-h-screen bg-gray-100 py-10 px-4">
      <div className="max-w-6xl mx-auto space-y-8">
        {/* HEADER: SCORE OVERVIEW */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* 1. Overall Score */}
          <div className="bg-white rounded-2xl shadow-lg p-6 flex items-center justify-between border-l-8 border-blue-600">
            <div>
              <p className="text-gray-500 text-sm font-semibold uppercase tracking-wider">
                Overall Score
              </p>
              <h2 className="text-4xl font-black text-gray-900 mt-1">
                {scores.overall}%
              </h2>
            </div>
            <div
              className={`p-3 rounded-full ${
                scores.overall >= 70 ? "bg-green-100" : "bg-blue-100"
              }`}
            >
              {scores.overall >= 70 ? (
                <CheckCircle className="w-8 h-8 text-green-600" />
              ) : (
                <BarChart3 className="w-8 h-8 text-blue-600" />
              )}
            </div>
          </div>

          {/* 2. Technical Score */}
          <div className="bg-white rounded-2xl shadow-lg p-6 flex items-center justify-between border-l-8 border-purple-600">
            <div>
              <p className="text-gray-500 text-sm font-semibold uppercase tracking-wider">
                Technical Proficiency
              </p>
              <h2 className="text-4xl font-black text-gray-900 mt-1">
                {scores.technical}%
              </h2>
            </div>
            <div className="p-3 rounded-full bg-purple-100">
              <BarChart3 className="w-8 h-8 text-purple-600" />
            </div>
          </div>

          {/* 3. Communication Score */}
          <div className="bg-white rounded-2xl shadow-lg p-6 flex items-center justify-between border-l-8 border-orange-500">
            <div>
              <p className="text-gray-500 text-sm font-semibold uppercase tracking-wider">
                Communication
              </p>
              <h2 className="text-4xl font-black text-gray-900 mt-1">
                {scores.communication}%
              </h2>
            </div>
            <div className="p-3 rounded-full bg-orange-100">
              <MessageSquare className="w-8 h-8 text-orange-600" />
            </div>
          </div>
        </div>

        {/* QUESTIONS LIST */}
        <div className="grid gap-6">
          {resultKeys.length === 0 ? (
            <div className="text-center py-12 bg-white rounded-xl shadow">
              <p className="text-gray-500">No answers recorded yet.</p>
            </div>
          ) : (
            resultKeys.map((qId, index) => {
              const item = results[qId];
              const feedback = item.feedback || {};

              return (
                <div
                  key={qId}
                  className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden"
                >
                  <div className="bg-gray-50 px-6 py-4 border-b border-gray-200 flex justify-between items-center">
                    <h3 className="font-semibold text-gray-800">
                      Question {index + 1}
                    </h3>
                    <span className="text-xs text-gray-400 font-mono">
                      ID: {qId}
                    </span>
                  </div>

                  <div className="p-6 grid md:grid-cols-2 gap-8">
                    <div>
                      <h4 className="text-sm font-bold text-gray-400 uppercase tracking-wider mb-3">
                        Your Answer
                      </h4>
                      <div className="bg-gray-50 p-4 rounded-lg text-gray-700 text-sm italic leading-relaxed h-full">
                        "{item.transcript}"
                      </div>
                    </div>

                    <div>
                      <h4 className="text-sm font-bold text-gray-400 uppercase tracking-wider mb-3">
                        AI Evaluation
                      </h4>
                      <div className="flex flex-wrap gap-3 mb-4">
                        <div
                          className={`px-3 py-1 rounded-full text-sm font-medium border ${getScoreColor(
                            feedback.technical_score
                          )}`}
                        >
                          Technical:{" "}
                          <strong>{feedback.technical_score || 0}/10</strong>
                        </div>
                        <div
                          className={`px-3 py-1 rounded-full text-sm font-medium border ${getScoreColor(
                            feedback.communication_score
                          )}`}
                        >
                          Communication:{" "}
                          <strong>
                            {feedback.communication_score || 0}/10
                          </strong>
                        </div>
                      </div>
                      <p className="text-gray-800 leading-relaxed">
                        {feedback.feedback || "Processing feedback..."}
                      </p>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        <div className="flex justify-center pt-8">
          <button
            onClick={() => navigate("/landing-page")}
            className="flex items-center px-8 py-3 bg-gray-900 text-white rounded-full hover:bg-gray-800 transition-colors shadow-lg"
          >
            <Home className="w-5 h-5 mr-2" /> Back to Dashboard
          </button>
        </div>
      </div>
    </div>
  );
};

export default ResultsPage;
