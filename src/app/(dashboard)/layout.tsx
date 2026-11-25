

import "../globals.css";

import type { Metadata } from "next";

import ProtectedRoute from "@/components/auth/ProtectedRoute";
import RoutePermissionGate from "@/components/auth/RoutePermissionGate";
import AuthInitializer from "@/components/auth/AuthInitializer";
import DashboardShell from "@/components/layout/DashboardShell";

export const metadata: Metadata = {
  robots: {
    index: false,
    follow: false,
    googleBot: {
      index: false,
      follow: false,
    },
  },
};

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <AuthInitializer>
      <ProtectedRoute>
        <RoutePermissionGate>
          <DashboardShell>{children}</DashboardShell>
        </RoutePermissionGate>
      </ProtectedRoute>
    </AuthInitializer>
  );
}
