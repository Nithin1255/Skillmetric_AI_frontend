import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";
import Layout from "./components/Layout";
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import LandingPage from "./pages/LandingPage";
import ProfileSetup from "./pages/ProfileSetup";
import InterviewCustomization from "./pages/InterviewCustomization";
import SchedulingPage from "./pages/SchedulingPage";
import Results from "./pages/Results";
import Profile from "./pages/Profile";
import Settings from "./pages/Settings";
// Import the new separate page
import InterviewPage from "./pages/InterviewPage";

function App() {
  return (
    <Router>
      <div className="min-h-screen bg-gray-50">
        <Routes>
          {/* Public Routes */}
          <Route path="/" element={<Navigate to="/login" replace />} />
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />

          {/* Protected Routes WITH Navbar (Layout) */}
          <Route
            path="/landing-page"
            element={
              <Layout>
                <LandingPage />
              </Layout>
            }
          />
          <Route
            path="/profile-setup"
            element={
              <Layout>
                <ProfileSetup />
              </Layout>
            }
          />
          <Route
            path="/interview-customization"
            element={
              <Layout>
                <InterviewCustomization />
              </Layout>
            }
          />
          <Route
            path="/scheduling"
            element={
              <Layout>
                <SchedulingPage />
              </Layout>
            }
          />
          <Route
            path="/profile"
            element={
              <Layout>
                <Profile />
              </Layout>
            }
          />
          <Route
            path="/settings"
            element={
              <Layout>
                <Settings />
              </Layout>
            }
          />
          <Route
            path="/results"
            element={
              <Layout>
                <Results />
              </Layout>
            }
          />

          {/* Protected Route WITHOUT Navbar (Active Interview) */}
          <Route path="/interview" element={<InterviewPage />} />
        </Routes>
      </div>
    </Router>
  );
}

export default App;
