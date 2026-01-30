import { useState, useEffect, useRef } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { interviewAPI } from "../services/api";
import Card from "../components/ui/Card";
import Button from "../components/ui/Button";
import { Play, Settings, AlertCircle, Loader2 } from "lucide-react";

const SchedulingPage = () => {
  const location = useLocation();
  const navigate = useNavigate();

  // 1. Retrieve Data
  const { interviewPayload, generatedQuestions } = location.state || {};

  // 2. Initialize State
  const [questions, setQuestions] = useState(generatedQuestions || []);
  // If we don't have questions yet, we are loading.
  const [isLoading, setIsLoading] = useState(!generatedQuestions);
  const [error, setError] = useState(null);

  // Prevent double-firing
  const isFetchingRef = useRef(false);

  useEffect(() => {
    // A. Safety Check: Redirect if no data
    if (!interviewPayload) {
      navigate("/profile-setup", { replace: true });
      return;
    }

    // B. If questions already exist (Back button case), don't fetch again.
    if (questions.length > 0) {
      setIsLoading(false);
      return;
    }

    // C. Prevent Double Call
    if (isFetchingRef.current) return;
    isFetchingRef.current = true;

    const fetchQuestions = async () => {
      try {
        setIsLoading(true);
        console.log("🚀 Requesting Full Interview (Text + Audio)...");

        // The API timeout is set to 10 mins in api.js to handle this
        const result = await interviewAPI.generateQuestions(interviewPayload);

        // Filter errors
        const validQuestions = result.filter((q) => q.type !== "error");

        if (!validQuestions || validQuestions.length === 0) {
          throw new Error("AI returned invalid questions.");
        }

        setQuestions(validQuestions);

        // Save to history so "Back" button works nicely
        navigate(location.pathname, {
          state: { interviewPayload, generatedQuestions: validQuestions },
          replace: true,
        });
      } catch (err) {
        // Ignore "Canceled" errors caused by Strict Mode/Unmount
        if (err.code === "ERR_CANCELED") {
          console.log("Ignored canceled request");
          return;
        }
        console.error("Fetch Error:", err);
        setError(
          "Failed to generate interview. The server might be busy or timed out."
        );
        isFetchingRef.current = false; // Allow retry
      } finally {
        setIsLoading(false);
      }
    };

    fetchQuestions();

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleStartInterview = () => {
    navigate("/interview", {
      state: {
        questions: questions,
        // The backend now attaches 'audioUrl' to each question in the 'questions' array
        customization: interviewPayload.customization,
      },
    });
  };

  // --- RENDER ---

  if (error) {
    return (
      <div className="min-h-full flex flex-col items-center justify-center p-8">
        <div className="bg-red-50 p-6 rounded-lg border border-red-200 text-center max-w-md w-full">
          <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-4" />
          <h2 className="text-xl font-bold text-red-700 mb-2">
            Generation Failed
          </h2>
          <p className="text-red-600 mb-6">{error}</p>
          <Button
            onClick={() => navigate("/interview-customization")}
            variant="outline"
            className="w-full"
          >
            Try Again
          </Button>
        </div>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center">
        <Loader2 className="w-12 h-12 text-blue-600 animate-spin mb-4" />
        <h2 className="text-xl font-semibold text-gray-800">
          Preparing Interview Session...
        </h2>
        <div className="mt-4 max-w-xs text-center space-y-2">
          <p className="text-gray-600 text-sm font-medium">
            Step 1: Generating Questions... ✅
          </p>
          <p className="text-gray-600 text-sm font-medium animate-pulse">
            Step 2: Generating Audio Files... ⏳
          </p>
          <p className="text-gray-400 text-xs mt-4 border-t pt-2">
            Please wait. This process takes <strong>60-90 seconds</strong> to
            ensure high-quality audio.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center justify-center py-10 px-4">
      <Card className="max-w-2xl w-full shadow-lg border-t-4 border-t-blue-600">
        <Card.Content className="p-10 text-center">
          <div className="w-20 h-20 bg-blue-50 rounded-full flex items-center justify-center mx-auto mb-6">
            <Settings className="w-10 h-10 text-blue-600" />
          </div>

          <h1 className="text-3xl font-bold mb-3 text-gray-900">
            Interview Ready
          </h1>

          <p className="text-gray-600 mb-8 text-lg">
            We have prepared{" "}
            <span className="font-bold text-blue-600">
              {questions.length} questions
            </span>{" "}
            with full audio.
          </p>

          <Button
            onClick={handleStartInterview}
            size="lg"
            className="w-full py-4 text-lg font-semibold shadow-md hover:shadow-lg transition-all"
          >
            Start Interview Now <Play className="ml-2 w-5 h-5" />
          </Button>
        </Card.Content>
      </Card>
    </div>
  );
};

export default SchedulingPage;
