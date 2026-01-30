import { useState, useEffect, useRef } from "react";
import { motion } from "framer-motion";
import {
  User,
  Mail,
  FileText,
  ExternalLink,
  Upload,
  CheckCircle,
  AlertCircle,
} from "lucide-react";
import { authAPI, interviewAPI } from "../services/api";
import Card from "../components/ui/Card";
import Button from "../components/ui/Button";

const Profile = () => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState({ type: "", text: "" });
  const fileInputRef = useRef(null);

  // 1. Fetch User Data on Load
  useEffect(() => {
    fetchUserProfile();
  }, []);

  const fetchUserProfile = async () => {
    try {
      const userData = await authAPI.getCurrentUser();
      setUser(userData);
    } catch (err) {
      console.error("Profile fetch error:", err);
      setMessage({ type: "error", text: "Failed to load profile details." });
    } finally {
      setLoading(false);
    }
  };

  // 2. Handle File Selection
  const handleFileChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    // Validate type
    const validTypes = [
      "application/pdf",
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    ];
    if (!validTypes.includes(file.type)) {
      setMessage({ type: "error", text: "Please upload a PDF or DOCX file." });
      return;
    }

    // Auto-upload when file is selected
    handleUpload(file);
  };

  // 3. Upload Logic
  const handleUpload = async (file) => {
    setUploading(true);
    setMessage({ type: "", text: "" });

    try {
      // Call the API endpoint defined in your api.js
      // This hits POST /upload-resume with multipart/form-data
      const updatedUser = await interviewAPI.uploadResume(file);

      // Update local state immediately with the new resume_url
      setUser(updatedUser);
      setMessage({ type: "success", text: "Resume uploaded successfully!" });
    } catch (error) {
      console.error("Upload error:", error);
      setMessage({
        type: "error",
        text: "Failed to upload resume. Please try again.",
      });
    } finally {
      setUploading(false);
      // Reset input so user can re-upload same file if needed
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  // Trigger the hidden file input
  const onUploadClick = () => {
    fileInputRef.current.click();
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-blue-600 animate-pulse">Loading Profile...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-3xl mx-auto"
      >
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">My Profile</h1>
          <p className="mt-2 text-gray-600">
            Manage your account and documents
          </p>
        </div>

        {message.text && (
          <div
            className={`mb-6 p-4 rounded-md flex items-center ${
              message.type === "success"
                ? "bg-green-50 text-green-700"
                : "bg-red-50 text-red-700"
            }`}
          >
            {message.type === "success" ? (
              <CheckCircle className="w-5 h-5 mr-2" />
            ) : (
              <AlertCircle className="w-5 h-5 mr-2" />
            )}
            {message.text}
          </div>
        )}

        <div className="space-y-6">
          {/* User Info Card */}
          <Card>
            <Card.Header>
              <h2 className="text-xl font-semibold text-gray-900">
                Personal Information
              </h2>
            </Card.Header>
            <Card.Content className="space-y-6">
              {/* Username */}
              <div className="flex items-start">
                <div className="flex-shrink-0">
                  <User className="h-6 w-6 text-gray-400" />
                </div>
                <div className="ml-4 flex-1">
                  <label className="text-sm font-medium text-gray-500">
                    Username
                  </label>
                  <p className="mt-1 text-lg text-gray-900">
                    {user?.username || "N/A"}
                  </p>
                </div>
              </div>

              {/* Email */}
              <div className="flex items-start">
                <div className="flex-shrink-0">
                  <Mail className="h-6 w-6 text-gray-400" />
                </div>
                <div className="ml-4 flex-1">
                  <label className="text-sm font-medium text-gray-500">
                    Email Address
                  </label>
                  <p className="mt-1 text-lg text-gray-900">{user?.email}</p>
                </div>
              </div>
            </Card.Content>
          </Card>

          {/* Resume Section */}
          <Card>
            <Card.Header>
              <h2 className="text-xl font-semibold text-gray-900">Resume</h2>
            </Card.Header>
            <Card.Content>
              <div className="flex items-start">
                <div className="flex-shrink-0">
                  <FileText className="h-6 w-6 text-gray-400" />
                </div>
                <div className="ml-4 flex-1">
                  <label className="text-sm font-medium text-gray-500">
                    Current Resume
                  </label>

                  {user?.resume_url ? (
                    <div className="mt-3 flex items-center space-x-4">
                      <a
                        href={user.resume_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center px-4 py-2 border border-gray-300 shadow-sm text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                      >
                        <ExternalLink className="mr-2 h-4 w-4" />
                        View Document
                      </a>
                      <span className="text-xs text-green-600 flex items-center">
                        <CheckCircle className="w-3 h-3 mr-1" />
                        Active
                      </span>
                    </div>
                  ) : (
                    <p className="mt-1 text-gray-500 italic">
                      No resume uploaded yet.
                    </p>
                  )}

                  {/* Upload Area */}
                  <div className="mt-6 pt-6 border-t border-gray-100">
                    <label className="text-sm font-medium text-gray-900 block mb-2">
                      {user?.resume_url ? "Update Resume" : "Upload Resume"}
                    </label>
                    <p className="text-xs text-gray-500 mb-4">
                      Accepted formats: PDF, DOCX (Max 5MB)
                    </p>

                    <input
                      type="file"
                      ref={fileInputRef}
                      onChange={handleFileChange}
                      accept=".pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                      className="hidden"
                    />

                    <Button
                      onClick={onUploadClick}
                      disabled={uploading}
                      className="inline-flex items-center"
                    >
                      {uploading ? (
                        <>Processing...</>
                      ) : (
                        <>
                          <Upload className="mr-2 h-4 w-4" />
                          {user?.resume_url ? "Replace File" : "Select File"}
                        </>
                      )}
                    </Button>
                  </div>
                </div>
              </div>
            </Card.Content>
          </Card>
        </div>
      </motion.div>
    </div>
  );
};

export default Profile;
