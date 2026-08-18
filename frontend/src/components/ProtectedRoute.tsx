// ============================================================================
// ProtectedRoute: gates a route to a specific role, redirecting to the
// appropriate demo login page if the user isn't authenticated as that role.
// ============================================================================

import React from "react";
import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { UserRole } from "../api/types";
import { LoadingState } from "./ui";

const loginPathByRole: Record<UserRole, string> = {
  seller: "/seller/login",
  buyer: "/buyer/login",
  admin: "/admin/login",
};

export function ProtectedRoute({
  role,
  children,
}: {
  role: UserRole;
  children: React.ReactNode;
}) {
  const { user, isLoading } = useAuth();

  if (isLoading) return <LoadingState label="Checking session..." />;

  if (!user || user.role !== role) {
    return <Navigate to={loginPathByRole[role]} replace />;
  }

  return <>{children}</>;
}
