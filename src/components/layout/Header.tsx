

"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import type { KeyboardEvent } from "react";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import {
  Building2,
  Check,
  ChevronDown,
  FileText,
  LayoutDashboard,
  Loader2,
  Menu,
  Search,
  X,
} from "lucide-react";
import { useDispatch, useSelector } from "react-redux";

import { Button, Input } from "@/components/ui";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import NotificationBell from "./NotificationBell";
import UserMenu from "./UserMenu";

import { businessService } from "@/modules/business/services/business.service";
import {
  fetchUserProfile,
} from "@/modules/auth/store/authSlice";
import {
  fetchBusinesses,
  selectBusinessRecords,
  selectBusinessStatus,
} from "@/modules/business/store/businessSlice";
import type { AccessRoute } from "@/modules/roleAccess/types";
import { loadAccessRoutes } from "@/modules/roleAccess/store/roleAccessSlice";

import type { AppDispatch, RootState } from "@/store/store";
import { notify } from "@/lib/toast";
import type {
  BusinessApiRecord,
  BusinessBranchApiRecord,
} from "@/modules/business/types";
import { baseApi } from "@/services/baseApi";

interface SearchResult {
  id: string;
  title: string;
  description: string;
  route: string;
  type: "Route" | "Business";
  routeType?: "MODULE" | "SUB_MODULE";
}

interface HeaderProps {
  sidebarOpen: boolean;
  onMenuClick: () => void;
}

const normalize = (value: unknown): string =>
  typeof value === "string" ? value.trim() : "";

const normalizeRole = (value: unknown): string =>
  normalize(value).toUpperCase();

const normalizeId = (value: unknown): string => {
  if (typeof value === "string") return value.trim();
  return typeof value === "number" && Number.isFinite(value)
    ? String(value)
    : "";
};

interface BusinessOption {
  tenantId: string;
  name: string;
  logo: string;
  isPrimary: boolean;
  branches: BranchOption[];
}

interface BranchOption {
  id: string;
  name: string;
  isPrimary: boolean;
}

const toBusinessOptions = (
  records: BusinessApiRecord[]
): BusinessOption[] =>
  records.flatMap((record) => {
    const tenantId = normalizeId(record.tenantId);
    const name =
      normalize(record.displayName) ||
      normalize(record.name) ||
      normalize(record.businessName) ||
      normalize(record.legalName) ||
      normalize(record.tradeName);

    if (!tenantId || !name) return [];

    return [{
      tenantId,
      name,
      logo: normalize(record.logo),
      isPrimary:
        record.isPrimary === true ||
        record.isPrimaryBusiness === true,
      branches: (record.branches ?? []).flatMap(
        (branch: BusinessBranchApiRecord) => {
          const id = normalizeId(branch.id);
          if (!id) return [];

          return [{
            id,
            name: normalize(branch.branchName) || "Branch",
            isPrimary: branch.isPrimary === true,
          }];
        }
      ),
    }];
  });

const formatRouteTitle = (path: string): string => {
  const segment = path.split("/").filter(Boolean).pop();

  if (!segment) return "Dashboard";

  return segment
    .replace(/[-_]/g, " ")
    .replace(/\b\w/g, (char) => char.toUpperCase());
};

export default function Header({
  sidebarOpen,
  onMenuClick,
}: HeaderProps) {
  const dispatch = useDispatch<AppDispatch>();
  const router = useRouter();
  const pathname = usePathname();

  const user = useSelector(
    (state: RootState) => state.auth.user
  );

  const businesses = useSelector(selectBusinessRecords);
  const businessStatus = useSelector(selectBusinessStatus);

  const {
    accessRoutes,
    accessRoutesLoaded,
    accessRoutesLoading,
    accessRoutesError,
    roles,
  } = useSelector((state: RootState) => state.roleAccess);

  const [search, setSearch] = useState("");
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const [switchingTenantId, setSwitchingTenantId] = useState("");
  const [switchingBranchId, setSwitchingBranchId] = useState("");
  const searchContainerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const isSuperAdmin =
    normalizeRole(user?.role) === "SUPER ADMIN";

  const businessOptions = useMemo(
    () => toBusinessOptions(businesses),
    [businesses]
  );

  const serverTenantId =
    normalizeId(user?.selectedTenantId) ||
    normalizeId(user?.tenantId);
  const selectedTenantId =
    serverTenantId ||
    businessOptions[0]?.tenantId ||
    "";

  const activeBusiness =
    businessOptions.find(
      (business) => business.tenantId === selectedTenantId
    ) ?? businessOptions[0];
  const selectedBranchId = normalizeId(user?.selectedBranchId);
  const activeBranch =
    activeBusiness?.branches.find(
      (branch) => branch.id === selectedBranchId
    ) ??
    activeBusiness?.branches.find((branch) => branch.isPrimary) ??
    activeBusiness?.branches[0];
  const hasBusinessChoices =
    businessOptions.length > 1 ||
    businessOptions.some((business) => business.branches.length > 0);

  const handleBranchSwitch = async (tenantId: string, branchId: string) => {
    const isActiveBusiness = tenantId === serverTenantId;
    if (
      !user?.id ||
      !businessOptions.some((business) => business.tenantId === tenantId) ||
      (isActiveBusiness && branchId === activeBranch?.id) ||
      switchingBranchId ||
      switchingTenantId
    ) {
      return;
    }

    setSwitchingBranchId(branchId);
    let didSwitchBusiness = false;
    try {
      if (!isActiveBusiness) {
        setSwitchingTenantId(tenantId);
        const businessResult = await businessService.switchChosenAccount(tenantId);
        const confirmedTenantId = normalize(businessResult.selectedTenantId);

        if (confirmedTenantId !== tenantId) {
          throw new Error("The server did not confirm the requested business.");
        }

        didSwitchBusiness = true;
      }

      const result = await businessService.switchChosenBranch(branchId);

      if (result.selectedTenantId !== tenantId) {
        throw new Error(
          "The server selected a branch for a different business."
        );
      }

      const updatedUser = await dispatch(fetchUserProfile()).unwrap();
      dispatch(baseApi.util.resetApiState());
      window.dispatchEvent(
        new CustomEvent("biznex:selected-branch-changed", {
          detail: {
            tenantId,
            branchId: normalizeId(updatedUser.selectedBranchId),
            branch: result.branch,
          },
        })
      );
    } catch (error) {
      notify.error(
        error instanceof Error
          ? error.message
          : "Unable to switch branches. Please try again."
      );
      if (didSwitchBusiness) {
        try {
          const updatedUser = await dispatch(fetchUserProfile()).unwrap();
          dispatch(baseApi.util.resetApiState());
          window.dispatchEvent(
            new CustomEvent("biznex:selected-branch-changed", {
              detail: {
                tenantId: normalizeId(updatedUser.selectedTenantId) || tenantId,
                branchId: normalizeId(updatedUser.selectedBranchId),
              },
            })
          );
        } catch (profileError) {
          notify.error(
            profileError instanceof Error
              ? `Business switched, but the session could not be refreshed: ${profileError.message}`
              : "Business switched, but the session could not be refreshed."
          );
        }
      }
    } finally {
      setSwitchingBranchId("");
      setSwitchingTenantId("");
    }
  };

  const handleBusinessSwitch = async (tenantId: string) => {
    if (
      !user?.id ||
      tenantId === serverTenantId ||
      switchingTenantId
    ) {
      return;
    }

    setSwitchingTenantId(tenantId);

    let selectedTenantId: string;
    try {
      const result = await businessService.switchChosenAccount(tenantId);
      selectedTenantId = normalize(result.selectedTenantId);

      if (selectedTenantId !== tenantId) {
        throw new Error(
          "The server did not confirm the requested business."
        );
      }
    } catch (error) {
      notify.error(
        error instanceof Error
          ? error.message
          : "Unable to switch businesses. Please try again."
      );
      setSwitchingTenantId("");
      return;
    }

    try {
      const updatedUser = await dispatch(fetchUserProfile()).unwrap();
      dispatch(baseApi.util.resetApiState());
      window.dispatchEvent(
        new CustomEvent("biznex:selected-branch-changed", {
          detail: {
            tenantId:
              normalizeId(updatedUser.selectedTenantId) || selectedTenantId,
            branchId: normalizeId(updatedUser.selectedBranchId),
          },
        })
      );
    } catch (error) {
      notify.error(
        error instanceof Error
          ? `Business switched, but the session could not be refreshed: ${error.message}`
          : "Business switched, but the session could not be refreshed."
      );
      setSwitchingTenantId("");
      return;
    }
    setSwitchingTenantId("");
  };

  // ---------------------------------------------------------
  // Load businesses
  // ---------------------------------------------------------

  useEffect(() => {
    if (businessStatus === "idle") {
      dispatch(fetchBusinesses());
    }
  }, [dispatch, businessStatus]);

  // ---------------------------------------------------------
  // Resolve the current role
  // ---------------------------------------------------------

  const currentRole = useMemo(() => {
    const userRole = normalizeRole(user?.role);

    if (!userRole) return undefined;

    return roles.find(
      (role) => normalizeRole(role.name) === userRole
    );
  }, [roles, user?.role]);

  const roleId = currentRole?.id;

  // ---------------------------------------------------------
  // Load permitted routes
  // ---------------------------------------------------------

  useEffect(() => {
    if (isSuperAdmin || roleId == null) return;
    if (accessRoutesLoading || accessRoutesLoaded) return;

    dispatch(loadAccessRoutes(roleId));
  }, [
    dispatch,
    isSuperAdmin,
    roleId,
    accessRoutesLoading,
    accessRoutesLoaded,
  ]);

  // ---------------------------------------------------------
  // Convert permitted route strings to search results
  // ---------------------------------------------------------

const routeResults = useMemo<SearchResult[]>(() => {
  return (accessRoutes ?? [])
    .map((item, index): SearchResult | null => {
      // Handle string-based routes
      if (typeof item === "string") {
        const path = normalize(item);

        if (!path.startsWith("/")) return null;

        return {
          id: `route-${index}-${path}`,
          title: formatRouteTitle(path),
          description: path,
          route: path,
          type: "Route",
        };
      }

      // Handle object-based routes
      if (
        item.type !== "MODULE" &&
        item.type !== "SUB_MODULE"
      ) {
        return null;
      }

      const path = normalize(item.route);
      const title = normalize(item.name);

      if (!path.startsWith("/") || !title) {
        return null;
      }

      return {
        id: item.id,
        title: title
          .toLowerCase()
          .replace(/\b\w/g, (char) => char.toUpperCase()),
        description: normalize(item.description) || path,
        route: path,
        type: "Route",
        routeType: item.type,
      };
    })
    .filter(
      (item): item is SearchResult => item !== null
    );
}, [accessRoutes]);

  // ---------------------------------------------------------
  // Convert businesses to search results
  // ---------------------------------------------------------

  const businessResults = useMemo<SearchResult[]>(() => {
    return (businesses ?? [])
      .map((business, index): SearchResult | null => {
        const record = business as unknown as Record<
          string,
          unknown
        >;

        const title =
          normalize(record.displayName) ||
          normalize(record.name) ||
          normalize(record.businessName) ||
          normalize(record.legalName);

        const id = normalize(record.id);

        if (!title || !id) return null;

        return {
          id: `business-${id || index}`,
          title,
          description: normalize(record.tenantId) || "Business",
          route: "/dashboard",
          type: "Business",
        };
      })
      .filter(
        (item): item is SearchResult => item !== null
      );
  }, [businesses]);

  // ---------------------------------------------------------
  // Filter results
  // ---------------------------------------------------------

  const results = useMemo(() => {
    const query = search.trim().toLowerCase();

    if (!query) return [];

    return [...routeResults, ...businessResults]
      .filter((item) => {
        return (
          item.title.toLowerCase().includes(query) ||
          item.description.toLowerCase().includes(query) ||
          item.route.toLowerCase().includes(query) ||
          item.type.toLowerCase().includes(query)
        );
      })
      .slice(0, 10);
  }, [search, routeResults, businessResults]);

  // Keep the selected index valid when the result list changes.
  useEffect(() => {
    setActiveIndex((current) =>
      results.length === 0
        ? 0
        : Math.min(current, results.length - 1)
    );
  }, [results.length]);

  // ---------------------------------------------------------
  // Search handlers
  // ---------------------------------------------------------

  const closeSearch = useCallback(() => {
    setIsSearchOpen(false);
    setActiveIndex(0);
  }, []);

  const navigateToResult = useCallback(
    (result: SearchResult) => {
      router.push(result.route);
      setSearch("");
      closeSearch();
    },
    [router, closeSearch]
  );

  useEffect(() => {
    const handleOutsideClick = (event: MouseEvent) => {
      if (
        searchContainerRef.current &&
        !searchContainerRef.current.contains(
          event.target as Node
        )
      ) {
        closeSearch();
      }
    };

    document.addEventListener(
      "mousedown",
      handleOutsideClick
    );

    return () => {
      document.removeEventListener(
        "mousedown",
        handleOutsideClick
      );
    };
  }, [closeSearch]);

  useEffect(() => {
    closeSearch();
  }, [pathname, closeSearch]);

  const handleSearchKeyDown = (
    event: KeyboardEvent<HTMLInputElement>
  ) => {
    if (event.key === "Escape") {
      closeSearch();
      inputRef.current?.blur();
      return;
    }

    if (event.key === "ArrowDown") {
      event.preventDefault();

      setActiveIndex((current) =>
        results.length
          ? (current + 1) % results.length
          : 0
      );

      return;
    }

    if (event.key === "ArrowUp") {
      event.preventDefault();

      setActiveIndex((current) =>
        results.length
          ? (current - 1 + results.length) %
            results.length
          : 0
      );

      return;
    }

    if (event.key === "Enter" && results.length > 0) {
      event.preventDefault();

      const selected = results[activeIndex] ?? results[0];

      if (selected) navigateToResult(selected);
    }
  };

  // ---------------------------------------------------------
  // Header UI
  // ---------------------------------------------------------

  return (
    <header className="sticky top-0 z-30 border-b border-gray-100 bg-white">
      <div className="flex h-16 shrink-0 items-center justify-between border-b border-gray-100 px-5">
        {/* Left: sidebar toggle and brand */}
        <div className="flex min-w-0 shrink-0 items-center gap-3">
          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={onMenuClick}
            aria-label={
              sidebarOpen ? "Close sidebar" : "Open sidebar"
            }
            aria-expanded={sidebarOpen}
            aria-controls="app-sidebar"
            className="shrink-0 text-gray-700 hover:bg-primary/5 hover:text-primary"
          >
            <Menu className="size-5" />
          </Button>

          {isSuperAdmin ? (
            <div className="flex min-w-0 items-center gap-2">
              <Building2 className="size-5 shrink-0 text-primary" />
              <span className="truncate text-sm font-semibold text-gray-900 sm:text-base">
                Super Admin
              </span>
            </div>
          ) : businessOptions.length > 0 && activeBusiness ? (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button
                  type="button"
                  disabled={Boolean(switchingTenantId)}
                  className="flex min-w-0 items-center gap-2 rounded-lg px-1.5 py-1 text-left transition-colors hover:bg-gray-50 disabled:cursor-wait"
                  aria-label={`Current business: ${activeBusiness.name}`}
                >
                  <span className="flex size-8 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-primary/10 text-primary">
                    {activeBusiness.logo ? (
                      <Image
                        src={activeBusiness.logo}
                        alt=""
                        width={32}
                        height={32}
                        unoptimized
                        className="size-full object-cover"
                      />
                    ) : (
                      <Building2 className="size-4" />
                    )}
                  </span>
                  <span className="min-w-0">
                    <span className="block max-w-[150px] truncate text-sm font-semibold text-gray-900 sm:max-w-[190px]">
                      {activeBusiness.name}
                    </span>
                    {activeBranch ? (
                      <span className="block max-w-[150px] truncate text-[10px] text-gray-500 sm:max-w-[190px]">
                        {activeBranch.name}
                      </span>
                    ) : activeBusiness.isPrimary ? (
                      <span className="block text-[10px] font-medium uppercase tracking-wide text-primary">
                        Primary business
                      </span>
                    ) : null}
                  </span>
                  {hasBusinessChoices &&
                    (switchingTenantId ? (
                      <Loader2 className="size-4 shrink-0 animate-spin text-gray-500" />
                    ) : (
                      <ChevronDown className="size-4 shrink-0 text-gray-500" />
                    ))}
                </button>
              </DropdownMenuTrigger>
              {hasBusinessChoices && (
                <DropdownMenuContent align="start" className="w-72">
                  {businessOptions.map((business) => (
                    <div key={business.tenantId}>
                      <DropdownMenuItem
                        disabled={
                          Boolean(switchingTenantId) ||
                          business.tenantId === activeBusiness.tenantId
                        }
                        onSelect={() =>
                          void handleBusinessSwitch(business.tenantId)
                        }
                        className="gap-3 py-2.5"
                      >
                        <span className="flex size-8 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-primary/10 text-primary">
                          {business.logo ? (
                            <Image
                              src={business.logo}
                              alt=""
                              width={32}
                              height={32}
                              unoptimized
                              className="size-full object-cover"
                            />
                          ) : (
                            <Building2 className="size-4" />
                          )}
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block truncate font-medium text-gray-900">
                            {business.name}
                          </span>
                          {business.isPrimary && (
                            <span className="mt-0.5 block text-xs text-primary">
                              Primary business
                            </span>
                          )}
                        </span>
                        {business.tenantId === activeBusiness.tenantId && (
                          <Check className="size-4 shrink-0 text-primary" />
                        )}
                      </DropdownMenuItem>
                      {business.branches.length > 0 && (
                        <DropdownMenuSub>
                          <DropdownMenuSubTrigger className="gap-2 pl-5">
                            <Building2 className="size-4 text-gray-500" />
                            <span className="min-w-0 flex-1 truncate">
                              {business.name} branches
                            </span>
                          </DropdownMenuSubTrigger>
                          <DropdownMenuSubContent className="w-60">
                            <DropdownMenuLabel>
                              <span className="text-xs font-medium text-gray-500">
                                Select branch
                              </span>
                            </DropdownMenuLabel>
                            {business.branches.map((branch) => (
                              <DropdownMenuItem
                                key={branch.id}
                                disabled={
                                  Boolean(switchingBranchId) ||
                                  Boolean(switchingTenantId)
                                }
                                onSelect={() =>
                                  void handleBranchSwitch(
                                    business.tenantId,
                                    branch.id
                                  )
                                }
                                className="gap-2"
                              >
                                <span className="min-w-0 flex-1 truncate">
                                  {branch.name}
                                </span>
                                {switchingBranchId === branch.id ? (
                                  <Loader2 className="size-4 shrink-0 animate-spin text-primary" />
                                ) : business.tenantId === activeBusiness.tenantId &&
                                  branch.id === activeBranch?.id ? (
                                  <Check className="size-4 shrink-0 text-primary" />
                                ) : null}
                              </DropdownMenuItem>
                            ))}
                          </DropdownMenuSubContent>
                        </DropdownMenuSub>
                      )}
                    </div>
                  ))}
                </DropdownMenuContent>
              )}
            </DropdownMenu>
          ) : (
            <div className="flex min-w-0 items-center gap-2">
              <Building2 className="size-5 shrink-0 text-primary" />
              <span className="truncate text-sm font-semibold text-gray-900 sm:text-base">
                Biznex
              </span>
            </div>
          )}
        </div>

        {/* Center: global search */}
        <div
          ref={searchContainerRef}
          className="relative mx-auto hidden w-full max-w-xl md:block"
        >
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-gray-400" />

            <Input
              ref={inputRef}
              value={search}
              placeholder="Search pages, modules, businesses..."
              className="h-10 border-gray-200 bg-gray-50/70 pl-9 pr-9 text-sm text-gray-900 placeholder:text-gray-400 focus-visible:border-primary/50 focus-visible:ring-0 focus-visible:ring-offset-0"
              onFocus={() => setIsSearchOpen(true)}
              onChange={(event) => {
                setSearch(event.target.value);
                setActiveIndex(0);
                setIsSearchOpen(true);
              }}
              onKeyDown={handleSearchKeyDown}
              aria-label="Global search"
              aria-expanded={isSearchOpen}
              aria-controls="global-search-results"
              autoComplete="off"
            />

            {search && (
              <button
                type="button"
                onClick={() => {
                  setSearch("");
                  setActiveIndex(0);
                  setIsSearchOpen(true);
                  inputRef.current?.focus();
                }}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 transition-colors hover:text-primary"
                aria-label="Clear search"
              >
                <X className="size-4" />
              </button>
            )}
          </div>

          {/* Search results dropdown */}
          {isSearchOpen && search.trim() && (
            <div
              id="global-search-results"
              className="absolute left-0 right-0 top-full z-[9999] mt-3 overflow-hidden rounded-xl border border-primary/15 bg-white text-gray-900 shadow-xl shadow-primary/5"
              role="listbox"
              aria-label="Global search results"
            >
              <div className="flex items-center justify-between border-b border-gray-100 px-4 py-3">
                <div>
                  <p className="text-sm font-semibold text-gray-900">
                    Search results
                  </p>

                  <p className="mt-0.5 text-xs text-gray-500">
                    Find a page or business in Biznex
                  </p>
                </div>

                {results.length > 0 && (
                  <span className="rounded-full bg-primary/10 px-2.5 py-1 text-xs font-medium text-primary">
                    {results.length} results
                  </span>
                )}
              </div>

              {accessRoutesLoading && !isSuperAdmin ? (
                <div className="flex items-center gap-3 px-4 py-8">
                  <Loader2 className="size-5 animate-spin text-primary" />

                  <div>
                    <p className="text-sm font-medium text-gray-800">
                      Finding relevant results
                    </p>

                    <p className="mt-1 text-xs text-gray-500">
                      Please wait a moment...
                    </p>
                  </div>
                </div>
              ) : results.length > 0 ? (
                <div className="max-h-[380px] overflow-y-auto p-2">
                  {results.map((result, index) => (
                    <button
                      key={result.id}
                      type="button"
                      role="option"
                      aria-selected={index === activeIndex}
                      onMouseEnter={() => setActiveIndex(index)}
                      onClick={() => navigateToResult(result)}
                      className={`group flex w-full items-center gap-3 rounded-lg px-3 py-3 text-left transition-colors ${
                        index === activeIndex
                          ? "bg-primary/8"
                          : "bg-white hover:bg-primary/5"
                      }`}
                    >
                      <span
                        className={`flex size-10 shrink-0 items-center justify-center rounded-lg transition-colors ${
                          index === activeIndex
                            ? "bg-primary text-white"
                            : "bg-primary/8 text-primary group-hover:bg-primary/12"
                        }`}
                      >
                        {result.type === "Business" ? (
                          <Building2 className="size-[18px]" />
                        ) : result.route === "/dashboard" ? (
                          <LayoutDashboard className="size-[18px]" />
                        ) : (
                          <FileText className="size-[18px]" />
                        )}
                      </span>

                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-sm font-semibold text-gray-900">
                          {result.title}
                        </span>

                        <span className="mt-1 block truncate text-xs text-gray-500">
                          {result.description}
                        </span>
                      </span>

                      <span
                        className={`shrink-0 rounded-md px-2 py-1 text-[10px] font-semibold uppercase tracking-wide ${
                          index === activeIndex
                            ? "bg-primary/10 text-primary"
                            : "bg-gray-100 text-gray-500"
                        }`}
                      >
                        {result.type === "Business"
                          ? "Business"
                          : "Page"}
                      </span>
                    </button>
                  ))}
                </div>
              ) : (
                <div className="flex flex-col items-center px-4 py-10 text-center">
                  <span className="flex size-12 items-center justify-center rounded-full bg-primary/8 text-primary">
                    <Search className="size-5" />
                  </span>

                  <p className="mt-3 text-sm font-semibold text-gray-900">
                    {accessRoutesError && !isSuperAdmin
                      ? "Unable to load search results"
                      : "No matching results"}
                  </p>

                  <p className="mt-1 max-w-xs text-xs leading-5 text-gray-500">
                    {accessRoutesError && !isSuperAdmin
                      ? "Please try again after your accessible pages have loaded."
                      : `We couldn't find anything matching "${search.trim()}". Try another keyword.`}
                  </p>
                </div>
              )}

              <div className="flex items-center justify-between border-t border-gray-100 bg-gray-50/70 px-4 py-2.5">
                <span className="text-[11px] text-gray-500">
                  Select a result to continue
                </span>

                <div className="flex items-center gap-1.5 text-[11px] text-gray-500">
                  <kbd className="rounded border border-gray-200 bg-white px-1.5 py-0.5 font-medium text-gray-600">
                    ↑
                  </kbd>

                  <kbd className="rounded border border-gray-200 bg-white px-1.5 py-0.5 font-medium text-gray-600">
                    ↓
                  </kbd>

                  <span className="ml-1">Navigate</span>

                  <kbd className="ml-1 rounded border border-gray-200 bg-white px-1.5 py-0.5 font-medium text-gray-600">
                    ↵
                  </kbd>

                  <span>Open</span>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Right: notifications and user menu */}
        <div className="flex shrink-0 items-center gap-2">
          <NotificationBell />
          <UserMenu />
        </div>
      </div>
    </header>
  );
}
