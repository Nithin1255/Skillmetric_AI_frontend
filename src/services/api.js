import axios from "axios";

// EXPORT THIS CONSTANT so other files can use it if needed
export const API_BASE_URL =
  "https://8001-01ke29vz3g9191033jtb3c2p68.cloudspaces.litng.ai";

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 600000, // 10 Minutes
});

api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("token");
    if (token) config.headers.Authorization = `Bearer ${token}`;
    return config;
  },
  (error) => Promise.reject(error)
);

export const authAPI = {
  login: async (creds) => (await api.post("/login", creds)).data,
  signup: async (data) => (await api.post("/register", data)).data,
  getCurrentUser: async () => (await api.get("/users/me")).data,
  logout: () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
  },
};

export const interviewAPI = {
  uploadResume: async (f) =>
    (
      await api.post("/upload-resume", f, {
        headers: { "Content-Type": "multipart/form-data" },
      })
    ).data,

  transcribeAudio: async (f) =>
    (
      await api.post("/transcribe", f, {
        headers: { "Content-Type": "multipart/form-data" },
      })
    ).data,

  generateQuestions: async (payload) => {
    const formattedPayload = {
      profileData: payload.profileData || {},
      customization: {
        ...payload.customization,
        duration: parseInt(payload.customization.duration || 30),
        questionCount: parseInt(payload.customization.questionCount || 5),
      },
      resumeUrl: payload.resumeUrl || "",
    };
    const response = await api.post("/generate-interview", formattedPayload);
    return response.data.questions;
  },

  // --- NEW: Submit Answer Video ---
  submitAnswer: async (formData) => {
    // Axios automatically sets the correct Content-Type for FormData
    const response = await api.post("/submit-answer", formData);
    return response.data;
  },

  // --- NEW: Fetch Analysis Results ---
  getResults: async () => {
    const response = await api.get("/get-results");
    return response.data;
  },
};

export default { authAPI, interviewAPI };
