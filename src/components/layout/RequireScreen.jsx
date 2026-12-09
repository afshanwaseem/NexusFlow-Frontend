import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { canAccess, homePath } from "../../config/roles";

/*
  Route guard. Not signed in → /login (and come back afterwards).
  Signed in without access to this screen → the role's home screen.
*/
export default function RequireScreen({ screen, children }) {
  const { user } = useAuth();
  const location = useLocation();

  if (!user) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }

  if (screen && !canAccess(user.role, screen)) {
    return <Navigate to={homePath(user.role)} replace state={{ denied: screen }} />;
  }

  return children;
}
