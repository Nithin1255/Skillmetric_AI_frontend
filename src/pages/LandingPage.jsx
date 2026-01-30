import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { Brain, ChevronRight } from "lucide-react";
import Button from "../components/ui/Button";

const LandingPage = () => {
  const navigate = useNavigate();

  const handleCreateInterview = () => {
    navigate("/profile-setup");
  };

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center py-12 px-4">
      <div className="max-w-4xl mx-auto text-center">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-12"
        >
          <div className="flex justify-center mb-8">
            <Brain className="w-24 h-24 text-blue-600" />
          </div>
          <h1 className="text-5xl font-bold text-gray-900 mb-6">
            Welcome to Skill Metric AI
          </h1>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto mb-8">
            Prepare for your next interview with our AI-powered assessment
            platform. Get personalized feedback, practice with real-world
            scenarios, and improve your skills with intelligent analysis and
            recommendations.
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.4 }}
        >
          <Button onClick={handleCreateInterview} size="lg" className="px-8">
            Create New Interview
            <ChevronRight className="w-5 h-5 ml-2" />
          </Button>
        </motion.div>
      </div>
    </div>
  );
};

export default LandingPage;
