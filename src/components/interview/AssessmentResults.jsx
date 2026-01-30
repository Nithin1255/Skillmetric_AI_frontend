import React from "react";
import Card from "../ui/Card";
import Button from "../ui/Button";

const AssessmentResults = ({ results, onRestart, onExport }) => {
  const calculateScore = () => {
    // Simple scoring logic - can be enhanced
    const totalQuestions = Object.keys(results.answers).length;
    const codingQuestions = Object.keys(results.answers).filter(
      (id) => results.answers[id] && results.answers[id].length > 50
    ).length;

    return Math.round((codingQuestions / totalQuestions) * 100);
  };

  const formatDuration = (seconds) => {
    const minutes = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${minutes}m ${secs}s`;
  };

  const score = calculateScore();

  return (
    <div className="max-w-4xl mx-auto p-6">
      <Card className="p-8 text-center mb-6">
        <h2 className="text-2xl font-bold mb-4">Assessment Complete!</h2>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
          <div className="bg-blue-50 p-4 rounded-lg">
            <div className="text-2xl font-bold text-blue-600">{score}%</div>
            <div className="text-sm text-gray-600">Overall Score</div>
          </div>

          <div className="bg-green-50 p-4 rounded-lg">
            <div className="text-2xl font-bold text-green-600">
              {Object.keys(results.answers).length}
            </div>
            <div className="text-sm text-gray-600">Questions Answered</div>
          </div>

          <div className="bg-purple-50 p-4 rounded-lg">
            <div className="text-2xl font-bold text-purple-600">
              {formatDuration(results.timeSpent)}
            </div>
            <div className="text-sm text-gray-600">Time Spent</div>
          </div>
        </div>

        <div className="text-left mb-6">
          <h3 className="font-semibold mb-3">Candidate Information:</h3>
          <div className="bg-gray-50 p-4 rounded-lg">
            <p>
              <strong>Name:</strong> {results.candidateData?.name || "N/A"}
            </p>
            <p>
              <strong>Email:</strong> {results.candidateData?.email || "N/A"}
            </p>
            <p>
              <strong>Position:</strong>{" "}
              {results.candidateData?.position || "N/A"}
            </p>
            <p>
              <strong>Completed:</strong>{" "}
              {new Date(results.completedAt).toLocaleString()}
            </p>
          </div>
        </div>

        <div className="flex gap-4 justify-center">
          <Button onClick={onExport} variant="outline">
            Export Results
          </Button>
          <Button onClick={onRestart}>New Assessment</Button>
        </div>
      </Card>

      <Card className="p-6">
        <h3 className="font-semibold mb-4">Answer Summary:</h3>
        <div className="space-y-4">
          {Object.entries(results.answers).map(([questionId, answer]) => (
            <div key={questionId} className="border-b pb-4">
              <div className="font-medium mb-2">Question {questionId}</div>
              <div className="bg-gray-50 p-3 rounded text-sm">
                {typeof answer === "string" ? (
                  <pre className="whitespace-pre-wrap">{answer}</pre>
                ) : (
                  <span>Option {answer + 1}</span>
                )}
              </div>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
};

export default AssessmentResults;
