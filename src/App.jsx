import { lazy, Suspense } from "react";
import { Toaster } from "react-hot-toast";
import { BrowserRouter, Route, Routes } from "react-router";
import Layout from "./components/layout/Layout";
import ProtectedRoute from "./components/layout/ProtectedRoute";
import LoadingState from "./components/ui/LoadingState";
import { AuthProvider } from "./contexts/AuthContext";

const LandingPage = lazy(() => import("./pages/LandingPage"));
const LoginPage = lazy(() => import("./pages/LoginPage"));
const RegisterPage = lazy(() => import("./pages/RegisterPage"));
const CreatePollPage = lazy(() => import("./pages/CreatePollPage"));
const MyPollsPage = lazy(() => import("./pages/MyPollsPage"));
const PollParticipationPage = lazy(
  () => import("./pages/PollParticipationPage"),
);
const PollResultsPage = lazy(() => import("./pages/PollResultsPage"));
const NotFoundPage = lazy(() => import("./pages/NotFoundPage"));

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Toaster
          position="top-right"
          toastOptions={{
            duration: 3000,
            style: {
              fontSize: "14px",
              borderRadius: "8px",
            },
          }}
        />
        <Suspense fallback={<LoadingState />}>
          <Routes>
            <Route element={<Layout />}>
              <Route path="/" element={<LandingPage />} />
              <Route path="/login" element={<LoginPage />} />
              <Route path="/register" element={<RegisterPage />} />
              <Route
                path="/create"
                element={
                  <ProtectedRoute>
                    <CreatePollPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/my-polls"
                element={
                  <ProtectedRoute>
                    <MyPollsPage />
                  </ProtectedRoute>
                }
              />
              <Route path="/poll/:pollId" element={<PollParticipationPage />} />
              <Route
                path="/poll/:pollId/results"
                element={
                  <ProtectedRoute>
                    <PollResultsPage />
                  </ProtectedRoute>
                }
              />
              <Route path="*" element={<NotFoundPage />} />
            </Route>
          </Routes>
        </Suspense>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
