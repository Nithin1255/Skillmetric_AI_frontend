import { useState } from "react";
// eslint-disable-next-line no-unused-vars
import { motion } from "framer-motion";
import { FileUpload, Button, Card } from "./ui";
import { CheckCircle, AlertCircle } from "lucide-react";

const ResumeUpload = ({ onResumeAnalyzed }) => {
  const [selectedFile, setSelectedFile] = useState(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisResult, setAnalysisResult] = useState(null);
  const [error, setError] = useState("");

  const handleFileSelect = (file) => {
    setSelectedFile(file);
    setError("");
    setAnalysisResult(null);
  };

  const analyzeResume = async () => {
    if (!selectedFile) return;

    setIsAnalyzing(true);
    setError("");

    try {
      const formData = new FormData();
      formData.append("resume", selectedFile);

      const response = await fetch("/api/analyze-resume", {
        method: "POST",
        body: formData,
      });

      if (!response.ok) {
        throw new Error("Failed to analyze resume");
      }

      const result = await response.json();
      setAnalysisResult(result);
      onResumeAnalyzed(result);
    } catch (err) {
      setError("Failed to analyze resume. Please try again.");
      console.error("Resume analysis error:", err);
    } finally {
      setIsAnalyzing(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="max-w-2xl mx-auto"
    >
      <Card>
        <Card.Header>
          <h2 className="text-2xl font-bold text-gray-900">
            Upload Your Resume
          </h2>
          <p className="text-gray-600 mt-2">
            Upload your resume to get personalized skill assessments and
            recommendations
          </p>
        </Card.Header>

        <Card.Content>
          <FileUpload
            onFileSelect={handleFileSelect}
            accept=".pdf,.doc,.docx"
            maxSize={10 * 1024 * 1024} // 10MB
            label="Resume File"
            description="Upload your resume (PDF, DOC, DOCX)"
          />

          {selectedFile && !analysisResult && (
            <div className="mt-6">
              <Button
                onClick={analyzeResume}
                loading={isAnalyzing}
                disabled={!selectedFile}
                className="w-full"
              >
                {isAnalyzing ? "Analyzing Resume..." : "Analyze Resume"}
              </Button>
            </div>
          )}

          {error && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="mt-4 p-4 bg-red-50 border border-red-200 rounded-lg flex items-center"
            >
              <AlertCircle className="h-5 w-5 text-red-600 mr-2" />
              <p className="text-red-700">{error}</p>
            </motion.div>
          )}

          {analysisResult && (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="mt-6 p-4 bg-green-50 border border-green-200 rounded-lg"
            >
              <div className="flex items-center mb-3">
                <CheckCircle className="h-5 w-5 text-green-600 mr-2" />
                <h3 className="font-semibold text-green-900">
                  Resume Analyzed Successfully!
                </h3>
              </div>

              <div className="space-y-2 text-sm text-green-800">
                <p>
                  <strong>Skills Identified:</strong>{" "}
                  {analysisResult.skills?.length || 0}
                </p>
                <p>
                  <strong>Experience Level:</strong>{" "}
                  {analysisResult.experienceLevel || "Not specified"}
                </p>
                <p>
                  <strong>Primary Domain:</strong>{" "}
                  {analysisResult.domain || "General"}
                </p>
              </div>

              {analysisResult.skills && analysisResult.skills.length > 0 && (
                <div className="mt-3">
                  <p className="text-sm font-medium text-green-900 mb-2">
                    Top Skills:
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {analysisResult.skills.slice(0, 5).map((skill, index) => (
                      <span
                        key={index}
                        className="px-2 py-1 bg-green-100 text-green-800 text-xs rounded-full"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </motion.div>
          )}
        </Card.Content>
      </Card>
    </motion.div>
  );
};

export default ResumeUpload;
