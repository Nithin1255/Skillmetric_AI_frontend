import React, { useState, useEffect, useCallback, useRef } from "react";
import Card from "../ui/Card";
import Button from "../ui/Button";
import ProgressBar from "../ui/ProgressBar";

const SkillAssessment = ({ candidateData, onComplete }) => {
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [answers, setAnswers] = useState({});
  const [timeRemaining, setTimeRemaining] = useState(3600); // 1 hour
  const [isActive, setIsActive] = useState(false);

  const hasSubmittedRef = useRef(false);

  const questions = [
    {
      id: 1,
      type: "coding",
      title: "Array Manipulation",
      description:
        "Write a function to find the maximum sum of a contiguous subarray.",
      difficulty: "Medium",
      timeLimit: 30,
      testCases: [
        { input: "[-2,1,-3,4,-1,2,1,-5,4]", expected: "6" },
        { input: "[1]", expected: "1" },
        { input: "[5,4,-1,7,8]", expected: "23" },
      ],
    },
    {
      id: 2,
      type: "multiple-choice",
      title: "JavaScript Concepts",
      question: "What is the output of: console.log(typeof null)?",
      options: ["null", "undefined", "object", "boolean"],
      correct: 2,
    },
    {
      id: 3,
      type: "coding",
      title: "String Processing",
      description:
        "Implement a function to check if a string is a valid palindrome.",
      difficulty: "Easy",
      timeLimit: 20,
    },
  ];

  const handleSubmit = useCallback(() => {
    setIsActive(false);
    const results = {
      candidateData,
      answers,
      timeSpent: 3600 - timeRemaining,
      completedAt: new Date().toISOString(),
    };
    onComplete(results);
  }, [candidateData, answers, timeRemaining, onComplete]);

  useEffect(() => {
    let interval = null;
    if (isActive && timeRemaining > 0) {
      interval = setInterval(() => {
        setTimeRemaining((time) => time - 1);
      }, 1000);
    } else if (timeRemaining === 0 && !hasSubmittedRef.current) {
      hasSubmittedRef.current = true;
      // eslint-disable-next-line react-hooks/set-state-in-effect
      handleSubmit();
    }
    return () => clearInterval(interval);
  }, [isActive, timeRemaining, handleSubmit]);

  const startAssessment = () => {
    hasSubmittedRef.current = false;
    setIsActive(true);
  };

  const handleAnswerChange = (questionId, answer) => {
    setAnswers((prev) => ({
      ...prev,
      [questionId]: answer,
    }));
  };

  const nextQuestion = () => {
    if (currentQuestion < questions.length - 1) {
      setCurrentQuestion((prev) => prev + 1);
    }
  };

  const prevQuestion = () => {
    if (currentQuestion > 0) {
      setCurrentQuestion((prev) => prev - 1);
    }
  };

  const formatTime = (seconds) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    return `${hours.toString().padStart(2, "0")}:${minutes
      .toString()
      .padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
  };

  const progress = ((currentQuestion + 1) / questions.length) * 100;

  if (!isActive && timeRemaining === 3600) {
    return (
      <Card className="max-w-2xl mx-auto p-8 text-center">
        <h2 className="text-2xl font-bold mb-4">Technical Skill Assessment</h2>
        <p className="text-gray-600 mb-6">
          You have 1 hour to complete {questions.length} questions covering
          coding and technical concepts.
        </p>
        <div className="mb-6">
          <h3 className="font-semibold mb-2">Assessment Overview:</h3>
          <ul className="text-left text-sm text-gray-600 space-y-1">
            <li>
              • {questions.filter((q) => q.type === "coding").length} Coding
              Problems
            </li>
            <li>
              • {questions.filter((q) => q.type === "multiple-choice").length}{" "}
              Multiple Choice Questions
            </li>
            <li>• Time Limit: 60 minutes</li>
            <li>• You can navigate between questions</li>
          </ul>
        </div>
        <Button onClick={startAssessment} className="px-8 py-3">
          Start Assessment
        </Button>
      </Card>
    );
  }

  const currentQ = questions[currentQuestion];

  return (
    <div className="max-w-4xl mx-auto p-6">
      <div className="mb-6">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-bold">Technical Assessment</h2>
          <div className="text-lg font-mono text-red-600">
            {formatTime(timeRemaining)}
          </div>
        </div>
        <ProgressBar progress={progress} />
        <p className="text-sm text-gray-600 mt-2">
          Question {currentQuestion + 1} of {questions.length}
        </p>
      </div>

      <Card className="p-6 mb-6">
        <div className="mb-4">
          <div className="flex items-center gap-2 mb-2">
            <h3 className="text-lg font-semibold">{currentQ.title}</h3>
            {currentQ.difficulty && (
              <span
                className={`px-2 py-1 rounded text-xs font-medium ${
                  currentQ.difficulty === "Easy"
                    ? "bg-green-100 text-green-800"
                    : currentQ.difficulty === "Medium"
                    ? "bg-yellow-100 text-yellow-800"
                    : "bg-red-100 text-red-800"
                }`}
              >
                {currentQ.difficulty}
              </span>
            )}
          </div>
          {currentQ.timeLimit && (
            <p className="text-sm text-gray-600">
              Suggested time: {currentQ.timeLimit} minutes
            </p>
          )}
        </div>

        {currentQ.type === "coding" ? (
          <CodingQuestion
            question={currentQ}
            answer={answers[currentQ.id] || ""}
            onChange={(answer) => handleAnswerChange(currentQ.id, answer)}
          />
        ) : (
          <MultipleChoiceQuestion
            question={currentQ}
            answer={answers[currentQ.id]}
            onChange={(answer) => handleAnswerChange(currentQ.id, answer)}
          />
        )}
      </Card>

      <div className="flex justify-between">
        <Button
          onClick={prevQuestion}
          disabled={currentQuestion === 0}
          variant="outline"
        >
          Previous
        </Button>

        <div className="flex gap-2">
          {currentQuestion === questions.length - 1 ? (
            <Button
              onClick={handleSubmit}
              className="bg-green-600 hover:bg-green-700"
            >
              Submit Assessment
            </Button>
          ) : (
            <Button onClick={nextQuestion}>Next Question</Button>
          )}
        </div>
      </div>
    </div>
  );
};

const CodingQuestion = ({ question, answer, onChange }) => {
  return (
    <div>
      <p className="mb-4">{question.description}</p>

      {question.testCases && (
        <div className="mb-4">
          <h4 className="font-medium mb-2">Test Cases:</h4>
          <div className="space-y-2">
            {question.testCases.map((test, index) => (
              <div key={index} className="bg-gray-50 p-2 rounded text-sm">
                <div>
                  <strong>Input:</strong> {test.input}
                </div>
                <div>
                  <strong>Expected:</strong> {test.expected}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      <div>
        <label className="block text-sm font-medium mb-2">Your Solution:</label>
        <textarea
          value={answer}
          onChange={(e) => onChange(e.target.value)}
          className="w-full h-64 p-3 border rounded-md font-mono text-sm"
          placeholder="// Write your solution here..."
        />
      </div>
    </div>
  );
};

const MultipleChoiceQuestion = ({ question, answer, onChange }) => {
  return (
    <div>
      <p className="mb-4">{question.question}</p>
      <div className="space-y-2">
        {question.options.map((option, index) => (
          <label
            key={index}
            className="flex items-center space-x-2 cursor-pointer"
          >
            <input
              type="radio"
              name={`question-${question.id}`}
              value={index}
              checked={answer === index}
              onChange={() => onChange(index)}
              className="text-blue-600"
            />
            <span>{option}</span>
          </label>
        ))}
      </div>
    </div>
  );
};

export default SkillAssessment;
