import { useState, useEffect, useRef } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import InterviewLayout from "../components/interview/InterviewLayout";
import { API_BASE_URL } from "../services/api";
import useMediaRecorder from "../hooks/useMediaRecorder";
import { Loader2 } from "lucide-react";

const InterviewPage = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { questions, customization } = location.state || {};

  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [interviewState, setInterviewState] = useState("active");
  const [isAiSpeaking, setIsAiSpeaking] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [timeRemaining, setTimeRemaining] = useState(1800);

  const { startRecording, stopRecording, isRecording, shutdown } =
    useMediaRecorder();
  const audioRef = useRef(null);

  // --- FIX 1: THE UPLOAD QUEUE ---
  // We store every upload promise here so we don't lose any data
  const uploadQueue = useRef([]);

  // Safety Check
  useEffect(() => {
    if (!questions || questions.length === 0) navigate("/landing-page");
  }, [questions, navigate]);

  // 1. PLAYBACK
  useEffect(() => {
    const playCurrentAudio = async () => {
      const currentQ = questions[currentQuestionIndex];
      if (
        currentQ?.audioUrl &&
        audioRef.current &&
        interviewState === "active"
      ) {
        try {
          let fullAudioUrl = currentQ.audioUrl;
          if (fullAudioUrl.startsWith("/"))
            fullAudioUrl = `${API_BASE_URL}${fullAudioUrl}`;

          console.log(`▶️ Playing Q${currentQuestionIndex + 1}...`);
          audioRef.current.src = fullAudioUrl;
          setIsAiSpeaking(true);
          await audioRef.current.play();
        } catch (e) {
          console.error("Autoplay failed:", e);
          setIsAiSpeaking(false);
        }
      }
    };
    playCurrentAudio();
  }, [currentQuestionIndex, interviewState, questions]);

  // 2. AUTO-RECORD
  useEffect(() => {
    if (
      !isAiSpeaking &&
      interviewState === "active" &&
      !isUploading &&
      !isRecording
    ) {
      const timer = setTimeout(() => {
        console.log("🎙️ AI done. Starting Recording...");
        startRecording();
      }, 500);
      return () => clearTimeout(timer);
    }
  }, [isAiSpeaking, interviewState, isUploading, isRecording, startRecording]);

  // 3. MANUAL NEXT (Fixed Queue Logic)
  const handleNext = async () => {
    if (isUploading) return;

    // A. Stop AI
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    }
    setIsAiSpeaking(false);

    // B. STOP RECORDING
    setIsUploading(true);
    const videoBlob = await stopRecording();
    const isLastQuestion = currentQuestionIndex === questions.length - 1;

    // C. START UPLOAD & ADD TO QUEUE
    if (videoBlob) {
      console.log(`🚀 Queueing upload for Q${currentQuestionIndex + 1}...`);

      const formData = new FormData();
      formData.append("file", videoBlob);
      formData.append("questionId", questions[currentQuestionIndex].id);
      formData.append("questionText", questions[currentQuestionIndex].content);
      formData.append("jobRole", "Software Engineer");

      // Create the promise but don't await it yet (unless it's the end)
      const uploadPromise = fetch(`${API_BASE_URL}/submit-answer`, {
        method: "POST",
        body: formData,
      }).then((res) => {
        if (res.ok)
          console.log(`✅ Q${currentQuestionIndex + 1} Uploaded Successfully`);
        else console.error(`❌ Q${currentQuestionIndex + 1} Upload Failed`);
      });

      // Add to our tracking queue
      uploadQueue.current.push(uploadPromise);
    }

    // D. NAVIGATION LOGIC
    if (!isLastQuestion) {
      // Move fast! Don't wait for upload.
      setIsUploading(false);
      setCurrentQuestionIndex((prev) => prev + 1);
    } else {
      // END OF INTERVIEW: Wait for EVERYTHING
      console.log(
        `⏳ Waiting for ${uploadQueue.current.length} uploads to finish...`
      );

      try {
        await Promise.all(uploadQueue.current); // <--- THE MAGIC FIX
        console.log("🎉 All uploads complete.");
      } catch (err) {
        console.error("Some uploads failed:", err);
      }

      shutdown(); // Kill camera
      navigate("/results");
    }
  };

  const handlePrev = () => {
    if (currentQuestionIndex > 0) {
      if (audioRef.current) audioRef.current.pause();
      setCurrentQuestionIndex((prev) => prev - 1);
    }
  };

  useEffect(() => {
    let interval = null;
    if (interviewState === "active" && timeRemaining > 0) {
      interval = setInterval(() => setTimeRemaining((t) => t - 1), 1000);
    }
    return () => clearInterval(interval);
  }, [interviewState, timeRemaining]);

  if (!questions) return null;

  return (
    <>
      {isUploading && (
        <div className="fixed inset-0 bg-black/80 z-50 flex flex-col items-center justify-center text-white">
          <Loader2 className="w-12 h-12 animate-spin text-blue-500 mb-4" />
          <h2 className="text-xl font-bold">
            {currentQuestionIndex === questions.length - 1
              ? "Finalizing Interview..."
              : "Saving Answer..."}
          </h2>
          <p className="text-gray-400 mt-2 text-sm">
            Syncing all answers with server...
          </p>
        </div>
      )}

      <InterviewLayout
        currentQuestion={currentQuestionIndex}
        totalQuestions={questions.length}
        questionData={questions[currentQuestionIndex]}
        timeRemaining={timeRemaining}
        interviewMode={customization?.interviewMode || "video"}
        isAiSpeaking={isAiSpeaking}
        isUserSpeaking={isRecording}
        isMicOn={true}
        isCameraOn={customization?.interviewMode === "video"}
        interviewState={interviewState}
        onNext={handleNext}
        onPrev={handlePrev}
        onPause={() => setInterviewState("paused")}
        onResume={() => setInterviewState("active")}
        onComplete={() => navigate("/results")}
      />

      <audio
        ref={audioRef}
        className="hidden"
        onEnded={() => setIsAiSpeaking(false)}
        onError={() => setIsAiSpeaking(false)}
      />
    </>
  );
};

export default InterviewPage;
