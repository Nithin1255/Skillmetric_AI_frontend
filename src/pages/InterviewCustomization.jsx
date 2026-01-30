import { useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { motion } from "framer-motion";
import { Clock, Users, Zap, Video, Mic, ChevronRight } from "lucide-react";
import Card from "../components/ui/Card";
import Button from "../components/ui/Button";
import Modal from "../components/ui/Modal";

const InterviewCustomization = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { profileData, interviewType } = location.state || {};

  // Logic: Map duration (string) to question count (int)
  const durationToQuestions = {
    15: 3,
    30: 5,
    45: 7,
    60: 10,
  };

  const [customization, setCustomization] = useState({
    interviewType: interviewType || "technical",
    duration: "30", // Default string, will be converted to int later
    difficulty: "medium",
    interviewMode: "video",
  });

  const [loading, setLoading] = useState(false);
  const [showSummary, setShowSummary] = useState(false);

  // Derived state for display
  const calculatedQuestionCount = durationToQuestions[customization.duration];

  const handleCustomizationChange = (key, value) => {
    setCustomization({ ...customization, [key]: value });
  };

  const handleStartGeneration = async () => {
    setLoading(true);

    // 1. Prepare Final Payload (Clean Data)
    const interviewPayload = {
      profileData: profileData || {},
      customization: {
        interviewType: customization.interviewType,
        duration: parseInt(customization.duration, 10), // Ensure INT
        difficulty: customization.difficulty,
        interviewMode: customization.interviewMode,
        questionCount: calculatedQuestionCount, // Auto-calculated INT
      },
      resumeUrl: "", // Backend handles this via DB/Auth
    };

    console.log("🚀 Starting Generation Flow:", interviewPayload);

    // Simulate short UI delay for smoothness
    setTimeout(() => {
      setLoading(false);

      // 2. Navigate to Scheduling Page
      // We do NOT pass 'generatedQuestions' here.
      // This forces the Scheduling Page to start a FRESH generation.
      navigate("/scheduling", {
        state: { interviewPayload },
        replace: false,
      });
    }, 500);
  };

  // --- UI Configuration Arrays ---
  const interviewTypes = [
    {
      value: "behavioral",
      label: "Behavioral",
      desc: "Soft skills focus",
      icon: Users,
    },
    {
      value: "technical",
      label: "Technical",
      desc: "Hard skills focus",
      icon: Zap,
    },
    {
      value: "both",
      label: "Mixed",
      desc: "Comprehensive",
      icon: Users,
    },
  ];

  const durations = [
    { value: "15", label: "15 min", desc: "~3 Questions" },
    { value: "30", label: "30 min", desc: "~5 Questions" },
    { value: "45", label: "45 min", desc: "~7 Questions" },
    { value: "60", label: "60 min", desc: "~10 Questions" },
  ];

  const difficulties = [
    { value: "easy", label: "Easy", desc: "Fundamentals", color: "green" },
    { value: "medium", label: "Medium", desc: "Intermediate", color: "yellow" },
    { value: "hard", label: "Hard", desc: "Advanced", color: "red" },
  ];

  const interviewModes = [
    { value: "video", label: "Video", desc: "Camera On", icon: Video },
    { value: "audio", label: "Audio", desc: "Mic Only", icon: Mic },
  ];

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4">
      <div className="max-w-4xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-8"
        >
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Customize Your Interview
          </h1>
          <p className="text-gray-600">
            Configure the parameters for your session
          </p>
        </motion.div>

        <div className="space-y-6">
          {/* 1. Type */}
          <Card>
            <Card.Content className="p-6">
              <div className="flex items-center mb-4">
                <Users className="w-5 h-5 text-blue-600 mr-2" />
                <h3 className="text-lg font-semibold">Interview Type</h3>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {interviewTypes.map((type) => {
                  const Icon = type.icon;
                  return (
                    <button
                      key={type.value}
                      onClick={() =>
                        handleCustomizationChange("interviewType", type.value)
                      }
                      className={`p-4 rounded-lg border-2 text-left transition-all ${
                        customization.interviewType === type.value
                          ? "border-blue-500 bg-blue-50"
                          : "border-gray-200 hover:border-gray-300"
                      }`}
                    >
                      <div className="flex items-center mb-2">
                        <Icon className="w-5 h-5 mr-2" />
                        <div className="font-medium">{type.label}</div>
                      </div>
                      <div className="text-sm text-gray-600">{type.desc}</div>
                    </button>
                  );
                })}
              </div>
            </Card.Content>
          </Card>

          {/* 2. Duration */}
          <Card>
            <Card.Content className="p-6">
              <div className="flex items-center mb-4">
                <Clock className="w-5 h-5 text-blue-600 mr-2" />
                <h3 className="text-lg font-semibold">Duration & Questions</h3>
              </div>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                {durations.map((d) => (
                  <button
                    key={d.value}
                    onClick={() =>
                      handleCustomizationChange("duration", d.value)
                    }
                    className={`p-4 rounded-lg border-2 text-left transition-all ${
                      customization.duration === d.value
                        ? "border-blue-500 bg-blue-50"
                        : "border-gray-200 hover:border-gray-300"
                    }`}
                  >
                    <div className="font-medium">{d.label}</div>
                    <div className="text-sm text-gray-600">{d.desc}</div>
                  </button>
                ))}
              </div>
            </Card.Content>
          </Card>

          {/* 3. Difficulty */}
          <Card>
            <Card.Content className="p-6">
              <div className="flex items-center mb-4">
                <Zap className="w-5 h-5 text-orange-600 mr-2" />
                <h3 className="text-lg font-semibold">Difficulty</h3>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                {difficulties.map((diff) => (
                  <button
                    key={diff.value}
                    onClick={() =>
                      handleCustomizationChange("difficulty", diff.value)
                    }
                    className={`p-4 rounded-lg border-2 text-left transition-all ${
                      customization.difficulty === diff.value
                        ? `border-${diff.color}-500 bg-${diff.color}-50`
                        : "border-gray-200 hover:border-gray-300"
                    }`}
                  >
                    <div className="font-medium">{diff.label}</div>
                    <div className="text-sm text-gray-600">{diff.desc}</div>
                  </button>
                ))}
              </div>
            </Card.Content>
          </Card>

          {/* 4. Mode */}
          <Card>
            <Card.Content className="p-6">
              <div className="flex items-center mb-4">
                <Video className="w-5 h-5 text-purple-600 mr-2" />
                <h3 className="text-lg font-semibold">Mode</h3>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {interviewModes.map((mode) => {
                  const Icon = mode.icon;
                  return (
                    <button
                      key={mode.value}
                      onClick={() =>
                        handleCustomizationChange("interviewMode", mode.value)
                      }
                      className={`p-4 rounded-lg border-2 text-left transition-all ${
                        customization.interviewMode === mode.value
                          ? "border-purple-500 bg-purple-50"
                          : "border-gray-200 hover:border-gray-300"
                      }`}
                    >
                      <div className="flex items-center mb-2">
                        <Icon className="w-5 h-5 mr-2" />
                        <div className="font-medium">{mode.label}</div>
                      </div>
                      <div className="text-sm text-gray-600">{mode.desc}</div>
                    </button>
                  );
                })}
              </div>
            </Card.Content>
          </Card>

          {/* Navigation */}
          <div className="flex justify-between pt-6">
            <Button
              variant="outline"
              onClick={() => navigate("/profile-setup")}
              className="px-8"
            >
              Back
            </Button>

            <Button
              onClick={() => setShowSummary(true)}
              size="lg"
              className="px-8"
            >
              Preview
              <ChevronRight className="w-5 h-5 ml-2" />
            </Button>
          </div>
        </div>

        {/* Summary Modal */}
        <Modal
          isOpen={showSummary}
          onClose={() => setShowSummary(false)}
          title="Confirm Interview Details"
          size="lg"
        >
          <div className="space-y-6">
            {profileData && (
              <div className="bg-gray-50 p-4 rounded-lg border border-gray-100">
                <h3 className="text-sm font-semibold text-gray-900 uppercase tracking-wider mb-4 border-b border-gray-200 pb-2">
                  Profile Details
                </h3>
                <div className="grid grid-cols-2 gap-y-4 gap-x-6 text-sm">
                  <div>
                    <span className="block text-xs text-gray-500 uppercase">
                      Job Title
                    </span>
                    <p className="font-medium text-gray-900">
                      {profileData.jobTitle}
                    </p>
                  </div>
                  <div>
                    <span className="block text-xs text-gray-500 uppercase">
                      Experience
                    </span>
                    <p className="font-medium text-gray-900">
                      {profileData.experience}
                    </p>
                  </div>
                  <div className="col-span-2">
                    <span className="block text-xs text-gray-500 uppercase">
                      Skills
                    </span>
                    <p className="font-medium text-gray-900 truncate">
                      {profileData.skills}
                    </p>
                  </div>
                </div>
              </div>
            )}

            <div className="bg-blue-50 p-4 rounded-lg border border-blue-100">
              <h3 className="text-sm font-semibold text-blue-900 uppercase tracking-wider mb-4 border-b border-blue-200 pb-2">
                Session Configuration
              </h3>
              <div className="grid grid-cols-2 gap-y-4 gap-x-6 text-sm">
                <div>
                  <span className="block text-xs text-blue-500 uppercase">
                    Type
                  </span>
                  <p className="font-medium text-blue-900 capitalize">
                    {customization.interviewType}
                  </p>
                </div>
                <div>
                  <span className="block text-xs text-blue-500 uppercase">
                    Duration
                  </span>
                  <p className="font-medium text-blue-900">
                    {customization.duration} Minutes
                  </p>
                </div>
                <div>
                  <span className="block text-xs text-blue-500 uppercase">
                    Questions
                  </span>
                  <p className="font-medium text-blue-900">
                    {calculatedQuestionCount} Questions
                  </p>
                </div>
                <div>
                  <span className="block text-xs text-blue-500 uppercase">
                    Mode
                  </span>
                  <p className="font-medium text-blue-900 capitalize">
                    {customization.interviewMode}
                  </p>
                </div>
              </div>
            </div>

            <div className="flex justify-end space-x-3 mt-6 pt-6 border-t">
              <Button variant="outline" onClick={() => setShowSummary(false)}>
                Cancel
              </Button>
              <Button onClick={handleStartGeneration} loading={loading}>
                Start Generation
                <ChevronRight className="w-4 h-4 ml-2" />
              </Button>
            </div>
          </div>
        </Modal>
      </div>
    </div>
  );
};

export default InterviewCustomization;
