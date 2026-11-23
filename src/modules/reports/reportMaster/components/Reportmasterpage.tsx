"use client";

import { useAppSelector } from "@/store/hooks";
import ReportMasterAdminPage from "./ReportMasterAdminPage";
import ReportUserPage from "./ReportUserPage";

export default function ReportMasterPage() {
  const role = useAppSelector((state) => state.auth.user?.role);

  return role?.trim().toUpperCase() === "SUPER ADMIN" ? (
    <ReportMasterAdminPage />
  ) : (
    <ReportUserPage />
  );
}
