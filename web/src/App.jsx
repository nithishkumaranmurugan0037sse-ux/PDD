import React from 'react';
import { HashRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import MedicalDisclaimerBanner from './components/MedicalDisclaimerBanner';
import MobileBottomNav from './components/MobileBottomNav';
import ProtectedRoute from './components/ProtectedRoute';

// 16 Application Pages
import LandingPage from './pages/LandingPage';
import RegisterPage from './pages/RegisterPage';
import LoginPage from './pages/LoginPage';
import PasswordResetPage from './pages/PasswordResetPage';
import DashboardPage from './pages/DashboardPage';
import ProfilePage from './pages/ProfilePage';
import LifestyleQuestionnairePage from './pages/LifestyleQuestionnairePage';
import FamilyHistoryPage from './pages/FamilyHistoryPage';
import VcfUploadPage from './pages/VcfUploadPage';
import AnalysisStatusPage from './pages/AnalysisStatusPage';
import RiskResultsPage from './pages/RiskResultsPage';
import DiseaseLibraryPage from './pages/DiseaseLibraryPage';
import DiseaseDetailPage from './pages/DiseaseDetailPage';
import AssessmentHistoryPage from './pages/AssessmentHistoryPage';
import PrivacyManagementPage from './pages/PrivacyManagementPage';
import ContactHelpPage from './pages/ContactHelpPage';

export default function App() {
  return (
    <AuthProvider>
      <HashRouter>
        <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900 font-sans selection:bg-teal-100 selection:text-teal-900 pb-14 md:pb-0">
          <MedicalDisclaimerBanner />
          <Navbar />

          <main className="flex-1">
            <Routes>
              {/* Public Routes */}
              <Route path="/" element={<LandingPage />} />
              <Route path="/register" element={<RegisterPage />} />
              <Route path="/login" element={<LoginPage />} />
              <Route path="/password-reset" element={<PasswordResetPage />} />
              <Route path="/diseases" element={<DiseaseLibraryPage />} />
              <Route path="/diseases/:diseaseId" element={<DiseaseDetailPage />} />
              <Route path="/help" element={<ContactHelpPage />} />

              {/* Authenticated Protected Routes */}
              <Route path="/dashboard" element={<ProtectedRoute><DashboardPage /></ProtectedRoute>} />
              <Route path="/profile" element={<ProtectedRoute><ProfilePage /></ProtectedRoute>} />
              <Route path="/lifestyle" element={<ProtectedRoute><LifestyleQuestionnairePage /></ProtectedRoute>} />
              <Route path="/family-history" element={<ProtectedRoute><FamilyHistoryPage /></ProtectedRoute>} />
              <Route path="/upload-vcf" element={<ProtectedRoute><VcfUploadPage /></ProtectedRoute>} />
              <Route path="/analysis-status/:fileId" element={<ProtectedRoute><AnalysisStatusPage /></ProtectedRoute>} />
              <Route path="/results" element={<ProtectedRoute><RiskResultsPage /></ProtectedRoute>} />
              <Route path="/history" element={<ProtectedRoute><AssessmentHistoryPage /></ProtectedRoute>} />
              <Route path="/privacy" element={<ProtectedRoute><PrivacyManagementPage /></ProtectedRoute>} />

              {/* Fallback */}
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </main>

          <Footer />
          <MobileBottomNav />
        </div>
      </HashRouter>
    </AuthProvider>
  );
}
