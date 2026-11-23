"use client";

import { useState } from "react";

import Sidebar from "./Sidebar";
import Header from "./Header";
import Breadcrumb from "./Breadcrumb";
import AppFooter from "./AppFooter";

import Container from "@/components/common/Container";
import { useAppSelector } from "@/store/hooks";

interface Props {
  children: React.ReactNode;
}

export default function DashboardShell({ children }: Props) {
  const selectedTenantId = useAppSelector(
    (state) =>
      state.auth.user?.selectedTenantId ??
      state.auth.user?.tenantId ??
      ""
  );

  // Sidebar remains open initially and preserves its state
  // while this component stays mounted.
  const [sidebarOpen, setSidebarOpen] = useState(true);

  const toggleSidebar = () => {
    setSidebarOpen((prev) => !prev);
  };

  const closeSidebar = () => {
    setSidebarOpen(false);
  };

  return (
    <div className="h-dvh overflow-hidden bg-background">
      {/* Mobile backdrop */}
      {sidebarOpen && (
        <button
          type="button"
          aria-label="Close sidebar"
          onClick={closeSidebar}
          className="fixed inset-0 z-40 bg-black/40 lg:hidden"
        />
      )}

      {/* Sidebar */}
      <Sidebar
        open={sidebarOpen}
        onClose={closeSidebar}
      />

      {/* Main content adjusts to sidebar visibility */}
      <div
        className={`flex h-full min-h-0 min-w-0 flex-col transition-[padding] duration-300 ease-in-out ${
          sidebarOpen ? "lg:pl-72" : "pl-0"
        }`}
      >
        {/* Header */}
        <Header
          sidebarOpen={sidebarOpen}
          onMenuClick={toggleSidebar}
        />

        {/* Page content */}
        <main className="min-h-0 min-w-0 flex-1 overflow-y-auto">
          <Container className="py-6">
            <Breadcrumb />

            <div
              key={selectedTenantId}
              className="mt-6 min-w-0"
            >
              {children}
            </div>
          </Container>
        </main>
        <AppFooter />
      </div>
    </div>
  );
}

