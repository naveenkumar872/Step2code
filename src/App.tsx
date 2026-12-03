import { Navigate, Route, Routes } from 'react-router-dom';
import { AppLayout } from '@/components/layout/AppLayout';
import { AdminLayout } from '@/components/layout/AdminLayout';
import { AdminGate, StudentGate } from '@/lib/session';
import { LandingPage } from '@/pages/Landing';
import { LoginPage, RegisterPage } from '@/pages/Login';
import { ForgotPasswordPage, ResetPasswordPage } from '@/pages/ResetPassword';
import { ContactPage, PrivacyPage, RefundPage, ShippingPage, TermsPage } from '@/pages/Legal';
import { AdminAudit, AdminSystem } from '@/pages/admin/Ops';
import { AdminPayments } from '@/pages/admin/Payments';
import { NotFoundPage } from '@/pages/NotFound';
import { DashboardPage } from '@/pages/app/Dashboard';
import { CoursePage } from '@/pages/learn/CoursePage';
import { LogicPage } from '@/pages/app/Logic';
import { LogicDailyPage } from './pages/app/LogicTrack';
import { ProblemsHome } from './pages/solve/Worked';
import { ProblemPage } from '@/pages/solve/ProblemPage';
import { DebugPage } from '@/pages/app/Debug';
import { DebugHome, ZooPage } from '@/pages/debug/DebugLearn';
import { DebugTrackPage } from '@/pages/debug/DebugPractice';
import { AutomataPage, OutputPage } from '@/pages/debug/DebugInterview';
import { ProgressPage } from '@/pages/app/Progress';
import { PlaygroundPage } from '@/pages/app/Playground';
import { CPlaygroundPage } from '@/pages/app/CPlayground';
import { MyProgramsPage } from '@/pages/app/MyPrograms';
import { CheckoutPage, PricingPage } from '@/pages/app/Pricing';
import { AdminDashboard, AdminInsights, AdminPricing, AdminStudents } from '@/pages/admin/Admin';
import { GatedDebugWorked, GatedLesson, GatedLogicTrack, GatedMock, GatedPractice, GatedWorked, GatedZooBug } from '@/pages/gated';

export function App() {
  return (
    <Routes>
      <Route path="/" element={<LandingPage />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<Navigate to="/register/student" replace />} />
      <Route path="/register/student" element={<RegisterPage role="student" />} />
      <Route path="/register/admin" element={<RegisterPage role="admin" />} />
      <Route path="/forgot-password" element={<ForgotPasswordPage />} />
      <Route path="/reset-password" element={<ResetPasswordPage />} />
      <Route path="/privacy" element={<PrivacyPage />} />
      <Route path="/terms" element={<TermsPage />} />
      <Route path="/refund" element={<RefundPage />} />
      <Route path="/shipping" element={<ShippingPage />} />
      <Route path="/contact" element={<ContactPage />} />

      {/* student area: only a signed-in student */}
      <Route
        path="/app"
        element={
          <StudentGate>
            <AppLayout />
          </StudentGate>
        }
      >
        <Route index element={<DashboardPage />} />
        <Route path="learn" element={<CoursePage />} />
        <Route path="learn/:slug" element={<GatedLesson />} />
        <Route path="logic" element={<LogicPage />} />
        <Route path="logic/daily" element={<LogicDailyPage />} />
        <Route path="logic/:track" element={<GatedLogicTrack />} />
        <Route path="problems" element={<ProblemsHome />} />
        <Route path="problems/learn/:slug" element={<GatedWorked />} />
        <Route path="problems/practice/:slug" element={<GatedPractice />} />
        <Route path="problems/canteen-bill" element={<Navigate to="/app/problems/learn/canteen-bill" replace />} />
        <Route path="problems/:slug" element={<ProblemPage />} />
        <Route path="debug" element={<DebugHome />} />
        <Route path="debug/python" element={<DebugPage />} />
        <Route path="debug/learn/:slug" element={<GatedDebugWorked />} />
        <Route path="debug/zoo" element={<ZooPage />} />
        <Route path="debug/zoo/:id" element={<GatedZooBug />} />
        <Route path="debug/output" element={<OutputPage />} />
        <Route path="debug/automata" element={<AutomataPage />} />
        <Route path="debug/mock" element={<GatedMock />} />
        <Route path="debug/:track" element={<DebugTrackPage />} />
        <Route path="progress" element={<ProgressPage />} />
        <Route path="pricing" element={<PricingPage />} />
        <Route path="checkout/:plan" element={<CheckoutPage />} />
        <Route path="playground" element={<CPlaygroundPage />} />
        <Route path="playground/python" element={<PlaygroundPage />} />
        <Route path="programs" element={<MyProgramsPage />} />
        {/* faculty pages moved to the admin area */}
        <Route path="teacher" element={<Navigate to="/app" replace />} />
      </Route>

      {/* admin area: only a signed-in admin; shares nothing with the student area */}
      <Route
        path="/admin"
        element={
          <AdminGate>
            <AdminLayout />
          </AdminGate>
        }
      >
        <Route index element={<AdminDashboard />} />
        <Route path="students" element={<AdminStudents />} />
        <Route path="insights" element={<AdminInsights />} />
        <Route path="pricing" element={<AdminPricing />} />
        <Route path="payments" element={<AdminPayments />} />
        <Route path="audit" element={<AdminAudit />} />
        <Route path="system" element={<AdminSystem />} />
      </Route>

      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}
