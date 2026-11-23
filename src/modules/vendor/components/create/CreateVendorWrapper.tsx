"use client";
 
import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
 
import { notify } from "@/lib/toast";
 
import { vendorApi } from "@/modules/vendor/api/vendor.api";
import VendorForm from "@/modules/vendor/components/VendorsForm/VendorForm";
 
import type {
  VendorBusinessRecord,
  VendorFormValues,
  CreateVendorBasicPayload,
} from "@/modules/vendor/types/vendor.types";
 
import { selectBusinessRecords } from "@/modules/business/store/businessSlice";
import { useMasterData } from "@/modules/business/setup/hooks/useMasterData";
import { useAppSelector } from "@/store/hooks";
 
interface CreateVendorWrapperProps {
  onCancel?: () => void;
  onVendorSaved?: (vendor: { value: string; label: string }) => void;
  onCreated?: (vendor: { value: string; label: string }) => void;
}

export default function CreateVendorWrapper({
  onCancel,
  onVendorSaved,
  onCreated,
}: CreateVendorWrapperProps) {
  const router = useRouter();
 
  const businessRecords = useAppSelector(selectBusinessRecords);
  const selectedTenantId = useAppSelector(
    (state) =>
      state.auth.user?.selectedTenantId ??
      state.auth.user?.tenantId ??
      null
  );
  const { businessCategories } = useMasterData();
  const [loading, setLoading] = useState(false);
  const [formKey, setFormKey] = useState(0); // force remount when business is ready
 
  /**
   * Resolve the current business.
   * Prefer the business matching selectedTenantId.
   */
  const business = useMemo<VendorBusinessRecord | null>(() => {
    if (!businessRecords) return null;
 
    const records = (
      Array.isArray(businessRecords)
        ? businessRecords
        : [businessRecords]
    ) as VendorBusinessRecord[];
 
    if (records.length === 0) return null;
 
    if (selectedTenantId) {
      const matched = records.find(
        (record) =>
          String(record.tenantId) === String(selectedTenantId)
      );
 
      if (matched) return matched;
    }
 
    return records[0] ?? null;
  }, [businessRecords, selectedTenantId]);
 
  /**
   * Resolve business category from supported API structures.
   */
  const businessCategory = useMemo(() => {
    if (!business) return "";
 
    if (business.category?.categoryName) {
      return business.category.categoryName;
    }
 
    const category = business.businessCategory;
 
    if (typeof category === "string") {
      return category;
    }
 
    if (category && typeof category === "object") {
      return category.categoryName ?? "";
    }
 
    if (business.businessCategoryName) {
      return business.businessCategoryName;
    }
 
    if (business.businessCategoryId) {
      return (
        businessCategories.find(
          (item) => item.id === String(business.businessCategoryId)
        )?.name ?? ""
      );
    }
 
    return "";
  }, [business, businessCategories]);
 
  /**
   * Default values for VendorForm.
   */
  const vendorDefaults = useMemo(
    () => ({
      tenantId: business?.tenantId ? String(business.tenantId) : "",
      businessCategory,
      createdBy: business?.createdBy ?? "",
      currencyId:
        business?.currencyId ??
        business?.currency?.id ??
        "",
    }),
    [business, businessCategory]
  );
 
  // Force form to re-mount once business data is available
  // This fixes the "category becomes empty on refresh" issue
  useEffect(() => {
    if (business?.tenantId) {
      setFormKey((prev) => prev + 1);
    }
  }, [business?.tenantId, businessCategory]);
 
  /**
   * Create vendor basic information.
   */
  const handleSubmit = async (data: VendorFormValues) => {
    const tenantId = business?.tenantId
      ? String(business.tenantId)
      : "";
 
    if (!tenantId) {
      notify.error(
        "Complete business onboarding before adding a vendor"
      );
      return;
    }
 
    setLoading(true);
 
    try {
      const payload: CreateVendorBasicPayload = {
        tenantId,
 
        createdBy:
          data.createdBy ??
          business?.createdBy ??
          undefined,
 
        vendorType: data.vendorType ?? null,
 
        vendorName: data.vendorName,
 
        legalName: data.legalName ?? "",
 
        displayName:
          data.displayName ?? data.vendorName,
 
        businessCategory:
          data.businessCategory ?? businessCategory,
 
        status: data.status ?? "ACTIVE",
 
        remarks: data.remarks ?? "",
 
        vendorEmail: data.email || undefined,
 
        vendorPhone: data.phone || undefined,
 
        websiteLink: data.websiteLink ?? undefined,
 
        currencyId:
          data.currencyId ||
          business?.currencyId ||
          business?.currency?.id ||
          undefined,
      };
 
      if (data.logo) {
        payload.logo = data.logo;
      }
 
      console.log("Create Vendor Payload:", payload);
 
      const response =
        await vendorApi.createBasicInformation(payload);
 
      const createdVendorId =
        response?.data?.data?.id ??
        response?.data?.id ??
        undefined;
 
      console.log("Created Vendor ID:", createdVendorId);
 
      notify.success("Vendor saved successfully");
      router.push("/vendors");
    } catch (error: unknown) {
      console.error(
        "Vendor basic-information failed:",
        error
      );
 
      const message =
        typeof error === "object" && error !== null
          ? (
              error as {
                response?: {
                  data?: { message?: string };
                };
              }
            ).response?.data?.message
          : undefined;
 
      notify.error(
        message ?? "Failed to save vendor basic information"
      );
    } finally {
      setLoading(false);
    }
  };
 
  // Optional: show loading while business is not ready
  if (!business) {
    return (
      <div className="flex items-center justify-center min-h-[300px]">
        <p className="text-muted-foreground">Loading business information...</p>
      </div>
    );
  }
 
  return (
    <VendorForm
      key={formKey} // forces re-init with correct defaults
      loading={loading}
      mode="add"
      onCancel={onCancel ?? (() => router.push("/vendors"))}
      onSubmit={handleSubmit}
      onVendorSaved={onVendorSaved}
      onComplete={(values, vendorId) => {
        if (onCreated) {
          if (!vendorId) {
            notify.error("Vendor was saved, but its ID could not be determined.");
            return;
          }
          onCreated({ value: vendorId, label: values.vendorName });
          return;
        }
        router.push("/vendors");
      }}
      defaultValues={vendorDefaults}
    />
  );
}










// "use client";

// import { useMemo, useState } from "react";
// import { useRouter } from "next/navigation";

// import { notify } from "@/lib/toast";

// import { vendorApi } from "@/modules/vendor/api/vendor.api";
// import VendorForm from "@/modules/vendor/components/VendorsForm/VendorForm";
// import {   VendorBusinessRecord,VendorFormValues,CreateVendorBasicPayload,  } from "@/modules/vendor/types/vendor.types";
// import { selectBusinessRecords } from "@/modules/business/store/businessSlice";
// import { useAppSelector } from "@/store/hooks";

// /**
//  * CREATE VENDOR WRAPPER
//  * Same behaviour as original create page.
//  * Form is always shown; business / tenantId is checked on submit.
//  */
// export default function CreateVendorWrapper() {
//   const router = useRouter();

//   const businessRecords = useAppSelector(selectBusinessRecords);

//   /**
//    * Current business from Redux.
//    * Prefer the business whose tenantId matches the user's selectedTenantId
//    * (found on creator / primaryAdmin). Fall back to first record if needed.
//    */
//   const business = useMemo(() => {
//     if (!businessRecords) return null;
 
//     const records = Array.isArray(businessRecords)
//       ? businessRecords
//       : [businessRecords];
 
//     if (records.length === 0) return null;
 
//     // Get selectedTenantId from any record (creator / primaryAdmin)
//     const selectedTenantId =
//       records[0]?.creator?.selectedTenantId ??
//       records[0]?.primaryAdmin?.selectedTenantId ??
//       null;
 
//     if (selectedTenantId) {
//       const matched = records.find(
//         (b: any) => String(b.tenantId) === String(selectedTenantId)
//       );
//       if (matched) return matched;
//     }
 
//     // Fallback: first record
//     return records[0] ?? null;
//   }, [businessRecords]);

//   const [loading, setLoading] = useState(false);

//   /**
//    * Resolve Business Category
//    *
//    * Supported API structures:
//    * 1. category.categoryName
//    * 2. businessCategory.categoryName
//    * 3. businessCategory as string
//    * 4. businessCategoryName
//    */
//   const businessCategory = useMemo(() => {
//     if (!business) return "";

//     if (
//       business.category &&
//       typeof business.category === "object" &&
//       "categoryName" in business.category
//     ) {
//       return business.category.categoryName ?? "";
//     }

//     if (
//       business.businessCategory &&
//       typeof business.businessCategory === "object" &&
//       "categoryName" in business.businessCategory
//     ) {
//       return business.businessCategory.categoryName ?? "";
//     }

//     if (typeof business.businessCategory === "string") {
//       return business.businessCategory;
//     }

//     if (typeof business.businessCategoryName === "string") {
//       return business.businessCategoryName;
//     }

//     return "";
//   }, [business]);

//   const vendorDefaults = useMemo(
//     () => ({
//       tenantId: business?.tenantId ? String(business.tenantId) : "",
//       businessCategory,
//       createdBy: business?.createdBy ?? "",
//       currencyId: business?.currencyId
//         ? String(business.currencyId)
//         : business?.currency?.id
//           ? String(business.currency.id)
//           : "",
//     }),
//     [business, businessCategory]
//   );

//   const handleSubmit = async (data: any) => {
//     const tenantId =
//       data?.tenantId ||
//       (business?.tenantId ? String(business.tenantId) : "");

//     if (!tenantId) {
//       notify.error(
//         "Complete business onboarding before adding a vendor"
//       );
//       return;
//     }

//     setLoading(true);

//     try {
//       const payload: Record<string, any> = {
//         tenantId: String(tenantId),

//         createdBy:
//           data.createdBy ??
//           business?.createdBy ??
//           "user001",

//         vendorType: data.vendorType ?? null,

//         vendorName: data.vendorName ?? "",

//         legalName: data.legalName ?? "",

//         displayName:
//           data.displayName ?? data.vendorName ?? "",

//         businessCategory:
//           data.businessCategory ?? businessCategory ?? "",

//         status: data.status ?? "ACTIVE",

//         remarks: data.remarks ?? "",

//         vendorEmail:
//           data.email ?? data.vendorEmail ?? undefined,

//         vendorPhone:
//           data.phone ?? data.vendorPhone ?? undefined,

//         websiteLink: data.websiteLink ?? undefined,

//         currencyId:
//           data.currencyId ??
//           business?.currencyId ??
//           undefined,
//       };

//       if (data.logo) {
//         payload.logo = data.logo;
//       }

//       console.log("Create Vendor Payload:", payload);

//       const response =
//         await vendorApi.createBasicInformation(payload);

//       const createdVendorId =
//         response?.data?.data?.id ??
//         response?.data?.id ??
//         undefined;

//       console.log("Created Vendor ID:", createdVendorId);

//       notify.success("Vendor saved successfully");
//       router.push("/vendors");
//     } catch (error: any) {
//       console.error("Vendor basic-information failed:", error);
//       notify.error(
//         error?.response?.data?.message ??
//           "Failed to save vendor basic information"
//       );
//     } finally {
//       setLoading(false);
//     }
//   };
//   return (
//     <VendorForm
//       loading={loading}
//       mode="add"
//       onCancel={() => router.push("/vendors")}
//       onSubmit={handleSubmit}
//       onComplete={() => router.push("/vendors")}
//       defaultValues={vendorDefaults}
//     />
//   );
// }
