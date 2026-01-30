import { useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { motion } from "framer-motion";
import { Briefcase, FileText, ChevronRight } from "lucide-react";
import Card from "../components/ui/Card";
import Input from "../components/ui/Input";
import Button from "../components/ui/Button";

const ProfileSetup = () => {
  const navigate = useNavigate();
  const location = useLocation();
  // Default to 'technical' if not provided
  const interviewType = location.state?.interviewType || "technical";

  const [formData, setFormData] = useState({
    jobTitle: "",
    company: "",
    experience: "",
    skills: "",
    jobDescription: "",
  });

  const [errors, setErrors] = useState({});

  const experienceLevels = [
    { value: "Entry Level", label: "0-2 years (Entry Level)" },
    { value: "Mid Level", label: "3-5 years (Mid Level)" },
    { value: "Senior Level", label: "6-10 years (Senior Level)" },
    { value: "Lead", label: "10+ years (Lead/Principal)" },
  ];

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    if (errors[e.target.name]) {
      setErrors({ ...errors, [e.target.name]: "" });
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    // Validation
    const newErrors = {};
    if (!formData.jobTitle.trim()) newErrors.jobTitle = "Job title is required";
    if (!formData.experience)
      newErrors.experience = "Experience level is required";
    if (!formData.skills.trim()) newErrors.skills = "Skills are required";

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    // Navigate to Customization
    // We pass ONLY the clean profile data needed by the backend
    navigate("/interview-customization", {
      state: {
        interviewType, // Pass this through so we can set default in next screen
        profileData: {
          jobTitle: formData.jobTitle,
          company: formData.company,
          experience: formData.experience,
          skills: formData.skills,
          jobDescription: formData.jobDescription,
        },
      },
    });
  };

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4">
      <div className="max-w-2xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-8"
        >
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Create Your Interview Profile
          </h1>
          <p className="text-gray-600">
            Tell us about yourself to customize your interview experience
          </p>
        </motion.div>

        <Card>
          <Card.Content className="p-8">
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Basic Info */}
              <div>
                <h2 className="text-xl font-semibold text-gray-900 mb-4">
                  Basic Information
                </h2>
                <div className="grid md:grid-cols-2 gap-6">
                  <Input
                    label="Job Title"
                    name="jobTitle"
                    value={formData.jobTitle}
                    onChange={handleChange}
                    error={errors.jobTitle}
                    placeholder="e.g. Python Developer"
                    icon={Briefcase}
                  />
                  <Input
                    label="Company (Optional)"
                    name="company"
                    value={formData.company}
                    onChange={handleChange}
                    placeholder="e.g. Google"
                  />
                </div>
              </div>

              {/* Skills & Experience */}
              <div>
                <h2 className="text-xl font-semibold text-gray-900 mb-4">
                  Experience & Skills
                </h2>
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Experience Level
                    </label>
                    <select
                      name="experience"
                      value={formData.experience}
                      onChange={handleChange}
                      className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                        errors.experience ? "border-red-300" : "border-gray-300"
                      }`}
                    >
                      <option value="">Select your experience level</option>
                      {experienceLevels.map((level) => (
                        <option key={level.value} value={level.value}>
                          {level.label}
                        </option>
                      ))}
                    </select>
                    {errors.experience && (
                      <p className="mt-1 text-sm text-red-600">
                        {errors.experience}
                      </p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Key Skills
                    </label>
                    <textarea
                      name="skills"
                      value={formData.skills}
                      onChange={handleChange}
                      rows={3}
                      className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                        errors.skills ? "border-red-300" : "border-gray-300"
                      }`}
                      placeholder="e.g. Python, FastAPI, React, SQL"
                    />
                    {errors.skills && (
                      <p className="mt-1 text-sm text-red-600">
                        {errors.skills}
                      </p>
                    )}
                  </div>
                </div>
              </div>

              {/* Additional Info */}
              <div>
                <label className="flex items-center text-sm font-medium text-gray-700 mb-2">
                  <FileText className="w-4 h-4 mr-2" />
                  Job Description (Optional)
                </label>
                <textarea
                  name="jobDescription"
                  value={formData.jobDescription}
                  onChange={handleChange}
                  rows={4}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  placeholder="Paste the job description here..."
                />
              </div>

              <div className="flex justify-between pt-6">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => navigate("/landing-page")}
                >
                  Back
                </Button>
                <Button type="submit" className="px-8">
                  Continue to Customization
                  <ChevronRight className="w-4 h-4 ml-2" />
                </Button>
              </div>
            </form>
          </Card.Content>
        </Card>
      </div>
    </div>
  );
};

export default ProfileSetup;
