import React, { Suspense } from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Header from "./components/Header";
import EmailAccessBar from "./components/EmailAccessBar";
import FeedbackWidget from "./components/FeedbackWidget";
import ScrollToTop from "./components/ScrollToTop";
import SeoManager from "./components/SeoManager";
import Footer from "./components/Footer";
import ProtectedRoute from "./ProtectedRoute";
import conclusionData from "./modules/conclusion";
import "./loader.css";
import logo from "./assets/scaffolders-logo.png";
import PrivacyPolicy from "./pages/PrivacyPolicy";
import Terms from "./pages/Terms";
import RefundPolicy from "./pages/RefundPolicy";
import ErrorBoundary from "./components/ErrorBoundary";
import { lazyWithRetry } from "./utils/lazyWithRetry";

import HomePage from "./pages/HomePage";

// src/App.js



const Login = lazyWithRetry(() => import("./pages/Login"));
const Signup = lazyWithRetry(() => import("./pages/Signup"));
const Dashboard = lazyWithRetry(() => import("./pages/Dashboard"));
const Quiz = lazyWithRetry(() => import("./pages/Quiz"));
const Certificate = lazyWithRetry(() => import("./pages/Certificate"));
const PaymentPage = lazyWithRetry(() => import("./pages/PaymentPage"));
const PaymentSuccess = lazyWithRetry(() => import("./pages/PaymentSuccess"));
const ModulePage = lazyWithRetry(() => import("./pages/ModulePage"));
const CTETPage = lazyWithRetry(() => import("./pages/CTETPage"));
const CTETMastery = lazyWithRetry(() => import("./pages/CTETMastery"));
const MathWorksheetGenerator = lazyWithRetry(() =>
  import("./pages/MathWorksheetGenerator")
);
const TeacherMathWorksheetGenerator = lazyWithRetry(() =>
  import("./pages/TeacherMathWorksheetGenerator")
);
const LessonPlanGenerator = lazyWithRetry(() =>
  import("./pages/LessonPlanGenerator")
);
const MathLabGenerator = lazyWithRetry(() =>
  import("./pages/MathLabGenerator")
);
const EnglishOmrMaster = lazyWithRetry(() =>
  import("./pages/EnglishOmrMaster")
);
const MathBlueprintGenerator = lazyWithRetry(() =>
  import("./pages/MathBlueprintGenerator")
);
const IndianGkPractice = lazyWithRetry(() =>
  import("./pages/IndianGkPractice")
);
const ScienceMastery = lazyWithRetry(() =>
  import("./pages/ScienceMastery")
);
const MathMastery = lazyWithRetry(() =>
  import("./pages/MathMastery")
);
const JeeMainsPractice = lazyWithRetry(() =>
  import("./pages/JeeMainsPractice")
);
const CareerCompass = lazyWithRetry(() =>
  import("./pages/CareerCompass")
);
const AptitudePage = lazyWithRetry(() => import("./pages/AptitudePage"));
const SainikSchoolPage = lazyWithRetry(() => import("./pages/SainikSchoolPage"));
const SainikSchoolMastery = lazyWithRetry(() =>
  import("./pages/SainikSchoolMastery")
);


const AdminUpload = lazyWithRetry(() => import("./AdminUpload"));
const OwnerAnalytics = lazyWithRetry(() => import("./pages/OwnerAnalytics"));
const EnglishStoryStudio = lazyWithRetry(() =>
  import("./pages/EnglishStoryStudio")
);
const StoryGeneratorAdmin = lazyWithRetry(() =>
  import("./pages/StoryGeneratorAdmin")
);
const MathGamesLab = lazyWithRetry(() => import("./pages/MathGamesLab"));
const NeetPractice = lazyWithRetry(() => import("./pages/NeetPractice"));
const ModuleWrapper = lazyWithRetry(() => import("./pages/ModuleWrapper"));
const TestLogin = lazyWithRetry(() => import("./TestLogin"));

// Pages
const Courses = lazyWithRetry(() => import("./pages/Courses"));
const TeacherPortal = lazyWithRetry(() => import("./pages/TeacherPortal"));
const StudentPortal = lazyWithRetry(() => import("./pages/StudentPortal"));
const SchoolLeadership = lazyWithRetry(() => import("./pages/SchoolLeadership"));
const About = lazyWithRetry(() => import("./pages/About"));
const Contact = lazyWithRetry(() => import("./pages/Contact"));

// Policies

// ✅ Dynamic Blog System
const Blog = lazyWithRetry(() => import("./blogs/Blog"));
const BlogPost = lazyWithRetry(() => import("./blogs/BlogPost"));

function App() {
  return (
    <Router>
      <ScrollToTop />
      <SeoManager />
      <Header />
      <EmailAccessBar />
      <FeedbackWidget />

      <ErrorBoundary>
      <Suspense
        fallback={
          <div className="loader-container">
            <img
              src={logo}
              alt="Scaffolders Education Logo"
              style={{ width: "120px", marginBottom: "20px" }}
            />

            <h2>Scaffolders Education</h2>

            <div className="spinner"></div>

            <p>Loading your learning experience...</p>
          </div>
        }
      >
        <Routes>

          {/* ⭐ Home & Two Main Entrances */}
          <Route path="/" element={<HomePage />} />
          <Route path="/teachers" element={<TeacherPortal />} />
          <Route
            path="/teachers/lesson-plan-generator"
            element={<LessonPlanGenerator />}
          />
          <Route
            path="/teachers/worksheet-generator"
            element={<TeacherMathWorksheetGenerator />}
          />
          <Route
            path="/teacher-math-worksheet-generator"
            element={<TeacherMathWorksheetGenerator />}
          />
          <Route
            path="/teachers/math-lab-generator"
            element={<MathLabGenerator />}
          />
          <Route
            path="/teachers/blueprint-generator"
            element={<MathBlueprintGenerator />}
          />
          <Route path="/students" element={<StudentPortal />} />
          <Route
            path="/students/mathematics"
            element={<MathWorksheetGenerator />}
          />
          <Route
            path="/students/math-mastery"
            element={<MathMastery />}
          />
          <Route
            path="/students/jee-mains"
            element={<JeeMainsPractice />}
          />
          <Route
            path="/students/career-compass"
            element={<CareerCompass />}
          />

          <Route
            path="/student/english-story-studio"
            element={<EnglishStoryStudio />}
          />
          <Route
            path="/english-story-studio"
            element={<EnglishStoryStudio />}
          />
          <Route
            path="/admin/story-generator"
            element={<StoryGeneratorAdmin />}
          />
          <Route
            path="/students/science"
            element={<ScienceMastery />}
          />
          <Route
            path="/students/english-omr"
            element={<EnglishOmrMaster />}
          />
          <Route
            path="/students/indian-gk"
            element={<IndianGkPractice />}
          />
          <Route path="/school-leadership" element={<SchoolLeadership />} />

          {/* ✅ Blog System */}
          <Route path="/blog" element={<Blog />} />

          <Route
            path="/blog/:slug"
            element={<BlogPost />}
          />

          {/* ⭐ Public Pages */}
          <Route path="/courses" element={<Courses />} />
          <Route path="/about" element={<About />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/courses/ctet" element={<CTETPage />} />
          <Route path="/ctet" element={<CTETPage />} />
          <Route path="/ctet-mastery" element={<CTETMastery />} />
          <Route path="/courses/ctet/mastery" element={<CTETMastery />} />
          <Route
            path="/math-worksheet-generator"
            element={<MathWorksheetGenerator />}
          />
          <Route
            path="/lesson-plan-generator"
            element={<LessonPlanGenerator />}
          />
          <Route
            path="/math-lab-generator"
            element={<MathLabGenerator />}
          />
          <Route
            path="/english-omr-master"
            element={<EnglishOmrMaster />}
          />
          <Route
            path="/math-blueprint-generator"
            element={<MathBlueprintGenerator />}
          />
          <Route
            path="/indian-gk"
            element={<IndianGkPractice />}
          />
          <Route
            path="/science-mastery"
            element={<ScienceMastery />}
          />
          <Route
            path="/math-mastery"
            element={<MathMastery />}
          />
          <Route
            path="/jee-mains-practice"
            element={<JeeMainsPractice />}
          />
          <Route
            path="/career-compass"
            element={<CareerCompass />}
          />
          <Route
            path="/math-games"
            element={<MathGamesLab />}
          />
          <Route
            path="/students/math-games"
            element={<MathGamesLab />}
          />
          <Route
            path="/neet-practice"
            element={<NeetPractice />}
          />
          <Route
            path="/students/neet-practice"
            element={<NeetPractice />}
          />

          <Route
            path="/courses/aptitude"
            element={<AptitudePage />}
          />
          <Route
            path="/aptitude"
            element={<AptitudePage />}
          />

          <Route
            path="/courses/sainik-school"
            element={<SainikSchoolPage />}
          />
          <Route
            path="/sainik-school"
            element={<SainikSchoolPage />}
          />
          <Route
            path="/sainik-school-mastery"
            element={<SainikSchoolMastery />}
          />
          <Route
            path="/courses/sainik-school/mastery"
            element={<SainikSchoolMastery />}
          />
          {/* ⭐ Policies */}
          <Route
            path="/privacy-policy"
            element={<PrivacyPolicy />}
          />

          <Route
            path="/terms"
            element={<Terms />}
          />

          <Route
            path="/refund-policy"
            element={<RefundPolicy />}
          />

          {/* ⭐ Auth */}
          <Route path="/login" element={<Login />} />

          <Route path="/signup" element={<Signup />} />

          <Route
            path="/admin-upload"
            element={<AdminUpload />}
          />
          <Route
            path="/owner-analytics"
            element={<OwnerAnalytics />}
          />

          <Route
            path="/test-login"
            element={<TestLogin />}
          />

          {/* ⭐ Public Module Preview */}
          <Route
            path="/preview-module/:moduleId"
            element={<ModuleWrapper />}
          />

          {/* ⭐ Payments */}
          <Route
            path="/payment"
            element={<PaymentPage />}
          />

          <Route
            path="/payment-success"
            element={<PaymentSuccess />}
          />

          {/* ⭐ Protected Routes */}
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute>
                <Dashboard />
              </ProtectedRoute>
            }
          />

          <Route
            path="/module/:id"
            element={
              <ProtectedRoute>
                <ModulePage />
              </ProtectedRoute>
            }
          />

          <Route
            path="/quiz/:id"
            element={
              <ProtectedRoute>
                <Quiz />
              </ProtectedRoute>
            }
          />

          <Route
            path="/conclusion"
            element={
              <ProtectedRoute>
                <ModulePage moduleData={conclusionData} />
              </ProtectedRoute>
            }
          />

          <Route
            path="/certificate-payment"
            element={
              <ProtectedRoute>
                <PaymentPage />
              </ProtectedRoute>
            }
          />

          <Route
            path="/certificate"
            element={
              <ProtectedRoute>
                <Certificate />
              </ProtectedRoute>
            }
          />

          {/* ⭐ Fallback */}
          <Route path="*" element={<HomePage />} />

        </Routes>
      </Suspense>
      </ErrorBoundary>

      <Footer />
    </Router>
  );
}

export default App;


