"use client";

import { useEffect, useRef, useState } from "react";
import { useAppDispatch } from "@/store/hooks";
import {
  checkAuth,
  fetchUserProfile,
} from "@/modules/auth/store/authSlice";
import {
  loadAccessRoutes,
  loadRoleAccess,
  loadRolePermissions,
  setAccessRoutesError,
} from "@/modules/roleAccess/store/roleAccessSlice";
import { fetchBusinesses } from "@/modules/business/store/businessSlice";

interface AuthInitializerProps {
  children: React.ReactNode;
}

export default function AuthInitializer({
  children,
}: AuthInitializerProps) {
  const dispatch = useAppDispatch();

  const initializedRef = useRef(false);

  const [initialized, setInitialized] =
    useState(false);

  useEffect(() => {
    if (initializedRef.current) {
      return;
    }

    initializedRef.current = true;

    const initializeApp = async () => {
      try {
        /*
         * ============================================
         * 1. CHECK AUTHENTICATION
         * ============================================
         */

        const authResult =
          await dispatch(checkAuth()).unwrap();

        /*
         * ============================================
         * 2. CHECK IF USER IS AUTHENTICATED
         * ============================================
         */

        if (
          !authResult?.isAuthenticated ||
          !authResult?.data
        ) {
          return;
        }

        const user = await dispatch(fetchUserProfile()).unwrap();

        void dispatch(fetchBusinesses())
          .unwrap()
          .catch((error) => {
            console.error("BUSINESS INITIALIZATION ERROR:", error);
          });

        /*
         * ============================================
         * 3. GET USER ROLE
         * ============================================
         */

        const userRole = user.role;

        /*
         * ============================================
         * 4. SUPER ADMIN
         * ============================================
         *
         * SUPER ADMIN does not need permission API.
         *
         */

        if (
          userRole?.toUpperCase() ===
          "SUPER ADMIN"
        ) {

          return;
        }

        /*
         * ============================================
         * 5. LOAD ALL ROLES
         * ============================================
         */

        const roleAccessResult =
          await dispatch(
            loadRoleAccess()
          ).unwrap();

        /*
         * ============================================
         * 6. FIND CURRENT USER ROLE
         * ============================================
         */

        const currentRole =
          roleAccessResult.roles.find(
            (role) =>
              role.name?.trim().toUpperCase() ===
              userRole?.trim().toUpperCase()
          );

        /*
         * ============================================
         * 7. VALIDATE ROLE ID
         * ============================================
         */

        if (currentRole?.id == null || currentRole.id === "") {
          const message = userRole
            ? `Could not find a role record for "${userRole}".`
            : "The authenticated user does not have a role.";
          dispatch(setAccessRoutesError(message));
          console.error(message);
          return;
        }

        /*
         * ============================================
         * 8. LOAD ROLE PERMISSIONS
         * ============================================
         */
        await Promise.all([
          dispatch(loadRolePermissions(currentRole.id)).unwrap(),
          dispatch(loadAccessRoutes(currentRole.id)).unwrap(),
        ]);
     } catch (error) {
  console.error("APPLICATION INITIALIZATION ERROR:", error);

  if (error instanceof Error) {
    console.error("ERROR MESSAGE:", error.message);
    console.error("ERROR STACK:", error.stack);
  }

  console.error("AUTH REDUX STATE:", error);
} finally {
  setInitialized(true);
}
    };

    initializeApp();
  }, [dispatch]);

  /*
   * ================================================
   * WAIT UNTIL AUTH + PERMISSION INITIALIZATION
   * IS FINISHED
   * ================================================
   */

  if (!initialized) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="text-sm text-gray-500">
          Loading...
        </div>
      </div>
    );
  }

  return <>{children}</>;
}