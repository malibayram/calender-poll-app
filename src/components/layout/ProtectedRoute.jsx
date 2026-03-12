import { Navigate, useLocation } from "react-router";
import { useAuth } from "../../contexts/AuthContext";
import LoadingState from "../ui/LoadingState";

export default function ProtectedRoute({ children }) {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return <LoadingState />;
  }

  if (!user) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return children;
}
