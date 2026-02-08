import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import { ProtectedRoute } from './components/ProtectedRoute';

// Public Pages
import { LandingPage } from './pages/Public/LandingPage';
import { FeaturesPage } from './pages/Public/FeaturesPage';
import { PricingPage } from './pages/Public/PricingPage';
import { LoginPage } from './pages/Public/LoginPage';
import { RegisterPage } from './pages/Public/RegisterPage';

// App Pages
import { DashboardPage } from './pages/App/DashboardPage';
import { ConversationsPage } from './pages/App/ConversationsPage';
import { ConversationDetailPage } from './pages/App/ConversationDetailPage';
import { CustomersPage } from './pages/App/CustomersPage';
import { SettingsPage } from './pages/App/SettingsPage';
import { WebhooksPage } from './pages/App/WebhooksPage';
import { SubscriptionPage } from './pages/App/SubscriptionPage';
import { ReportsPage } from './pages/App/ReportsPage';
import { AgentsPage } from './pages/App/AgentsPage';
import { BranchesPage } from './pages/App/BranchesPage';
import { ClinicsPage } from './pages/App/ClinicsPage';

// Admin Pages
import { AdminDashboardPage } from './pages/Admin/AdminDashboardPage';
import { AdminClinicsPage } from './pages/Admin/AdminClinicsPage';
import { SeedDataPage } from './pages/Admin/SeedDataPage';

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          {/* Public Routes */}
          <Route path="/" element={<LandingPage />} />
          <Route path="/features" element={<FeaturesPage />} />
          <Route path="/pricing" element={<PricingPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />

          {/* App Routes (Protected) */}
          <Route
            path="/app/dashboard"
            element={
              <ProtectedRoute requireSubscription>
                <DashboardPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/app/conversations"
            element={
              <ProtectedRoute requireSubscription>
                <ConversationsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/app/conversations/:conversationId"
            element={
              <ProtectedRoute requireSubscription>
                <ConversationDetailPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/app/customers"
            element={
              <ProtectedRoute requireSubscription>
                <CustomersPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/app/settings"
            element={
              <ProtectedRoute requireSubscription>
                <SettingsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/app/webhooks"
            element={
              <ProtectedRoute requireSubscription>
                <WebhooksPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/app/subscription"
            element={
              <ProtectedRoute requireSubscription>
                <SubscriptionPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/app/reports"
            element={
              <ProtectedRoute requireSubscription>
                <ReportsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/app/agents"
            element={
              <ProtectedRoute requireSubscription>
                <AgentsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/app/branches"
            element={
              <ProtectedRoute requireSubscription>
                <BranchesPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/app/clinics"
            element={
              <ProtectedRoute requireSubscription>
                <ClinicsPage />
              </ProtectedRoute>
            }
          />

          {/* Admin Routes */}
          <Route
            path="/admin/dashboard"
            element={
              <ProtectedRoute>
                <AdminDashboardPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/clinics"
            element={
              <ProtectedRoute>
                <AdminClinicsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/seed"
            element={
              <ProtectedRoute requireSubscription={false}>
                <SeedDataPage />
              </ProtectedRoute>
            }
          />

          {/* Default redirect */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
