import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import AIAvatar from "./AIAvatar";
import UserVideo from "./UserVideo";
import Button from "../ui/Button";
import {
  Clock,
  Play,
  Pause,
  Square,
  Mic,
  ChevronRight,
  XCircle,
  Timer,
} from "lucide-react";

const InterviewLayout = ({
  // Data
  currentQuestion,
  totalQuestions,
  questionData,
  timeRemaining,
  interviewMode,

  // States
  isAiSpeaking,
  isUserSpeaking,
  isMicOn,
  isCameraOn,
  interviewState,

  // Actions
  onNext,
  onPause,
  onResume,
  onComplete,
}) => {
  const [questionTime, setQuestionTime] = useState(0);

  useEffect(() => {
    setQuestionTime(0);
  }, [questionData?.id]);

  useEffect(() => {
    let interval;
    if (interviewState === "active") {
      interval = setInterval(() => {
        setQuestionTime((prev) => prev + 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [interviewState]);

  const formatTime = (seconds) => {
    const minutes = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${minutes.toString().padStart(2, "0")}:${secs
      .toString()
      .padStart(2, "0")}`;
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      {/* 1. Header */}
      <header className="bg-white border-b px-6 py-3 flex items-center justify-between shadow-sm sticky top-0 z-20 h-16">
        <div>
          <h2 className="text-lg font-bold text-gray-800 flex items-center">
            <span className="w-2 h-2 bg-red-500 rounded-full mr-2 animate-pulse"></span>
            Live Interview
          </h2>
        </div>

        <div
          className={`flex items-center px-4 py-1.5 rounded-full font-mono font-medium text-sm ${
            timeRemaining < 300
              ? "bg-red-50 text-red-600 border border-red-100"
              : "bg-blue-50 text-blue-700 border border-blue-100"
          }`}
        >
          <Clock className="w-4 h-4 mr-2" />
          <span>Total: {formatTime(timeRemaining)}</span>
        </div>
      </header>

      {/* 2. Main Grid Layout */}
      <main className="flex-1 max-w-[1400px] mx-auto w-full p-4 grid grid-cols-1 lg:grid-cols-12 gap-6 h-[calc(100vh-64px)]">
        {/* === LEFT COLUMN (AI + Question) - 9/12 === */}
        <div className="lg:col-span-9 flex flex-col space-y-4 h-full">
          {/* A. AI AVATAR */}
          <div className="bg-white rounded-xl shadow-sm border border-blue-100 h-64 flex items-center justify-center relative overflow-hidden bg-gradient-to-b from-white to-blue-50/30 shrink-0">
            <div className="absolute top-0 left-0 w-full h-0.5 bg-gradient-to-r from-blue-400 to-purple-400"></div>
            <AIAvatar isSpeaking={isAiSpeaking} size="large" />
            <div className="absolute bottom-3 right-4 text-xs font-mono text-gray-400">
              AI_INTERVIEWER_V1.0
            </div>
          </div>

          {/* B. QUESTION */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            key={questionData?.id}
            className="bg-white rounded-xl shadow-sm border border-gray-200 p-8 flex-1 flex flex-col justify-center"
          >
            <div className="mb-4">
              <span className="inline-block px-3 py-1 rounded-full bg-gray-100 text-gray-600 text-xs font-semibold uppercase tracking-wider mb-2">
                Question {currentQuestion + 1} of {totalQuestions}
              </span>
              {/* UPDATED: Reduced font size here */}
              <h1 className="text-xl md:text-2xl font-bold text-gray-900 leading-snug">
                {questionData?.content}
              </h1>
            </div>

            <div className="mt-6 p-4 bg-gray-50 rounded-lg border border-gray-100">
              <div className="flex items-center space-x-2 text-sm text-gray-500">
                {isUserSpeaking ? (
                  <>
                    <Mic className="w-4 h-4 text-green-500 animate-pulse" />
                    <span className="text-green-700 font-medium">
                      Recording your answer...
                    </span>
                  </>
                ) : isAiSpeaking ? (
                  <>
                    <div className="flex space-x-1">
                      <span className="w-1 h-1 bg-blue-500 rounded-full animate-bounce"></span>
                      <span className="w-1 h-1 bg-blue-500 rounded-full animate-bounce delay-75"></span>
                      <span className="w-1 h-1 bg-blue-500 rounded-full animate-bounce delay-150"></span>
                    </div>
                    <span className="text-blue-600 font-medium ml-2">
                      AI is speaking...
                    </span>
                  </>
                ) : (
                  <span className="text-gray-400 italic">
                    Listening... Speak clearly to answer.
                  </span>
                )}
              </div>
            </div>
          </motion.div>
        </div>

        {/* === RIGHT COLUMN (User + Controls + Status) - 3/12 === */}
        <div className="lg:col-span-3 flex flex-col space-y-4">
          {/* C. USER VIDEO */}
          <div className="bg-black rounded-xl overflow-hidden shadow-md border border-gray-200 aspect-video relative group">
            {interviewMode === "video" ? (
              <UserVideo
                isCameraOn={isCameraOn}
                isMicOn={isMicOn}
                isSpeaking={isUserSpeaking}
              />
            ) : (
              <div className="flex items-center justify-center h-full text-gray-500 flex-col bg-gray-900">
                <div className="w-12 h-12 bg-gray-800 rounded-full flex items-center justify-center mb-2">
                  <Mic className="w-6 h-6 text-gray-400" />
                </div>
                <span className="text-xs">Audio Mode</span>
              </div>
            )}
            <div className="absolute top-2 left-2 bg-black/50 backdrop-blur px-2 py-0.5 rounded text-[10px] text-white font-medium">
              YOU
            </div>
          </div>

          {/* D. CONTROLS */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4 flex flex-col space-y-3">
            <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">
              Controls
            </h3>

            {interviewState === "active" ? (
              <Button
                variant="outline"
                onClick={onPause}
                className="w-full justify-center"
              >
                <Pause className="w-4 h-4 mr-2" /> Pause Session
              </Button>
            ) : (
              <Button
                variant="outline"
                onClick={onResume}
                className="w-full justify-center bg-blue-50 text-blue-700 hover:bg-blue-100 border-blue-200"
              >
                <Play className="w-4 h-4 mr-2" /> Resume Session
              </Button>
            )}

            {currentQuestion === totalQuestions - 1 ? (
              <Button
                onClick={onComplete}
                className="w-full justify-center bg-green-600 hover:bg-green-700"
              >
                Finish Interview <Square className="w-4 h-4 ml-2" />
              </Button>
            ) : (
              <Button onClick={onNext} className="w-full justify-center">
                Next Question <ChevronRight className="w-4 h-4 ml-2" />
              </Button>
            )}
          </div>

          {/* E. SESSION STATUS (UPDATED: Reduced Gap) */}
          <div className="bg-gray-50 rounded-xl border border-gray-200 p-4 flex flex-col flex-1 gap-4">
            <div>
              <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">
                Status
              </h3>
              <div className="flex items-start space-x-3">
                <div className="p-2 bg-white rounded-lg border border-gray-100 shadow-sm">
                  <Timer className="w-5 h-5 text-gray-600" />
                </div>
                <div>
                  <p className="text-2xl font-mono font-light text-gray-800 leading-none">
                    {formatTime(questionTime)}
                  </p>
                  <p className="text-[10px] text-gray-400 uppercase font-medium mt-1">
                    Time on Question
                  </p>
                </div>
              </div>
            </div>

            <div className="pt-2 border-t border-gray-200">
              <Button
                onClick={onComplete}
                className="w-full justify-center bg-red-50 text-red-600 border border-red-200 hover:bg-red-100 hover:border-red-300 transition-colors"
                variant="outline"
              >
                <XCircle className="w-4 h-4 mr-2" />
                End Interview
              </Button>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default InterviewLayout;
