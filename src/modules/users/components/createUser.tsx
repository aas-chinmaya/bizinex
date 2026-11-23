"use client";
 
import { useEffect, useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
 
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
 
import {
  Modal,
  ModalBody,
  ModalContent,
  ModalFooter,
  ModalHeader,
  ModalTitle,
} from "@/components/ui/modal";
 
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
 
import {
  FormField,
  PasswordInput,
} from "@/components/form";
 
import type { CreateUserPayload } from "@/modules/users/types";
import { useBranchByUser } from "@/modules/business/hooks/useBranchByUser";
 
import {
  createUserSchema,
  type CreateUserFormData,
} from "@/modules/users/validation";
 
import { fetchRoles } from "@/modules/masters/store/masterSlice";
import { fetchCountries } from "@/modules/masters/store/countryState.slice";
 
import type {
  AppDispatch,
  RootState,
} from "@/store/store";
import { CountryCodeSelect } from "./CountryCodeSelect";
 
interface CreateUserProps {
  open: boolean;
 
  onClose: () => void;
 
  onSubmit: (
    payload: CreateUserPayload
  ) => Promise<void>;
 
  loading?: boolean;
}
 
/* =========================================================
   Default Form Values
========================================================= */
 
const defaultValues: CreateUserFormData = {
  fullName: "",
  email: "",
  password: "",
  role: "",
  branchId: "",
  contact: "",
};
 
/* =========================================================
   Component
========================================================= */
 
export default function CreateUser({
  open,
  onClose,
  onSubmit,
  loading = false,
}: CreateUserProps) {
  const dispatch = useDispatch<AppDispatch>();
 
  const {
    roles,
    rolesLoading,
  } = useSelector(
    (state: RootState) => state.masters
  );
  const { countries, countriesLoading, countryError } = useSelector(
    (state: RootState) => state.countryState
  );
  const [contactCountryId, setContactCountryId] = useState("");
  const selectedContactCountry = countries.find(
    (country) => country.id === contactCountryId
  );
  const {
    data: branchData,
    loading: branchesLoading,
    error: branchesError,
  } = useBranchByUser();
  const branchOptions = useMemo(
    () => (branchData?.branches ?? []).filter(
      (branch): branch is typeof branch & { id: string } => Boolean(branch.id)
    ),
    [branchData?.branches]
  );
 
  /* =======================================================
     Form
  ======================================================= */
 
  const {
    register,
    control,
    watch,
    setValue,
    handleSubmit,
    reset,
    formState: {
      errors,
      isSubmitting,
    },
  } = useForm<CreateUserFormData>({
    resolver: zodResolver(createUserSchema),
    defaultValues,
    mode: "onBlur",
  });
  const selectedRole = watch("role");
  const selectedBranchId = watch("branchId");
  const isAdminRole = selectedRole.trim().toUpperCase() === "ADMIN";
  const showBranchField = Boolean(selectedRole) && !isAdminRole;
  const selectableRoles = roles.filter(
    (role) => role.name.trim().toUpperCase() !== "SUPER ADMIN"
  );
 
  /* =======================================================
     Load Roles
  ======================================================= */
 
  useEffect(() => {
    if (
      open &&
      roles.length === 0 &&
      !rolesLoading
    ) {
      dispatch(
        fetchRoles({
          search: "",
        })
      );
    }
  }, [
    dispatch,
    open,
    roles.length,
    rolesLoading,
  ]);
 
  useEffect(() => {
    if (open) {
      dispatch(fetchCountries());
    } else {
      setContactCountryId("");
    }
  }, [dispatch, open]);
 
  /* =======================================================
     Reset Form
  ======================================================= */
 
  useEffect(() => {
    if (open) {
      reset(defaultValues);
    }
  }, [open, reset]);
 
  useEffect(() => {
    if (!showBranchField) {
      if (selectedBranchId) {
        setValue("branchId", "", { shouldValidate: true });
      }
      return;
    }
 
    if (branchesLoading || branchesError) {
      return;
    }
 
    if (branchOptions.length === 1) {
      setValue("branchId", branchOptions[0].id, { shouldValidate: true });
    } else if (
      selectedBranchId &&
      !branchOptions.some((branch) => branch.id === selectedBranchId)
    ) {
      setValue("branchId", "", { shouldValidate: true });
    }
  }, [
    branchOptions,
    branchesError,
    branchesLoading,
    showBranchField,
    selectedBranchId,
    setValue,
  ]);
 
  /* =======================================================
     Submit
  ======================================================= */
 
  const handleFormSubmit = async (
    data: CreateUserFormData
  ) => {
    /*
     * Form data has already been validated by Zod.
     *
     * Convert it to the API payload here.
     */
    const payload: CreateUserPayload = {
      fullName: data.fullName.trim(),
 
      email: data.email.trim(),
 
      password: data.password,
 
      role: data.role,
 
      contact: selectedContactCountry
        ? `+${selectedContactCountry.code.replace(/^\+/, "")}${data.contact.trim()}`
        : data.contact.trim(),
 
      ...(isAdminRole ? {} : { branchId: data.branchId }),
    };
 
    await onSubmit(payload);
  };
 
  /* =======================================================
     Render
  ======================================================= */
 
  return (
    <Modal
      open={open}
      onOpenChange={(value) => {
        if (!value) {
          onClose();
        }
      }}
    >
      <ModalContent className="max-w-xl">
        {/* =================================================
            Header
        ================================================= */}
 
        <ModalHeader>
          <ModalTitle>
            Add User
          </ModalTitle>
        </ModalHeader>
 
        {/* =================================================
            Body
        ================================================= */}
 
        <ModalBody>
          <form
            id="create-user-form"
            onSubmit={handleSubmit(handleFormSubmit)}
            className="space-y-4"
          >
            {/* =============================================
                Full Name
            ============================================= */}
 
            <FormField
              label="Full Name"
              required
              error={errors.fullName?.message}
            >
              <Input
                id="fullName"
                placeholder="Enter full name"
                autoComplete="name"
                {...register("fullName")}
              />
            </FormField>
 
            {/* =============================================
                Email
            ============================================= */}
 
            <FormField
              label="Email"
              required
              error={errors.email?.message}
            >
              <Input
                id="email"
                type="email"
                placeholder="name@example.com"
                autoComplete="email"
                {...register("email")}
              />
            </FormField>
 
            {/* =============================================
                Contact
            ============================================= */}
 
            <FormField
              label="Contact"
              required
              error={errors.contact?.message ?? countryError ?? undefined}
            >
              <div className="flex">
                <CountryCodeSelect
                  countries={countries}
                  countryId={contactCountryId}
                  loading={countriesLoading}
                  onCountryChange={setContactCountryId}
                />
                <Input
                  id="contact"
                  type="tel"
                  inputMode="numeric"
                  placeholder="Enter contact number"
                  autoComplete="tel-national"
                  className="rounded-l-none"
                  {...register("contact")}
                />
              </div>
            </FormField>
 
            {/* =============================================
                Role
            ============================================= */}
 
            <FormField
              label="Role"
              required
              error={errors.role?.message}
            >
              <Controller
                name="role"
                control={control}
                render={({ field }) => (
                  <Select
                    value={field.value}
                    onValueChange={field.onChange}
                    disabled={rolesLoading}
                  >
                    <SelectTrigger>
                      <SelectValue
                        placeholder={
                          rolesLoading
                            ? "Loading roles..."
                            : "Select role"
                        }
                      />
                    </SelectTrigger>
 
                    <SelectContent>
                      {selectableRoles.length > 0 ? (
                        selectableRoles.map((role) => (
                          <SelectItem
                            key={role.id}
                            value={role.name}
                          >
                            {role.name}
                          </SelectItem>
                        ))
                      ) : (
                        <div className="px-3 py-2 text-sm text-gray-500">
                          {rolesLoading
                            ? "Loading roles..."
                            : "No roles found"}
                        </div>
                      )}
                    </SelectContent>
                  </Select>
                )}
              />
            </FormField>
 
            {showBranchField && (
              <FormField
                label="Branch"
                required
                error={
                  errors.branchId?.message ??
                  (branchesError
                    ? "Unable to load branches. Please try again later."
                    : branchOptions.length === 0 && !branchesLoading
                      ? "No branches are available."
                      : undefined)
                }
              >
                <Controller
                  name="branchId"
                  control={control}
                  render={({ field }) => (
                    <Select
                      value={field.value}
                      onValueChange={field.onChange}
                      disabled={
                        branchesLoading ||
                        Boolean(branchesError) ||
                        branchOptions.length <= 1
                      }
                    >
                      <SelectTrigger>
                        <SelectValue
                          placeholder={
                            branchesLoading
                              ? "Loading branches..."
                              : branchesError
                                ? "Unable to load branches"
                                : branchOptions.length === 0
                                  ? "No branches available"
                                  : "Select branch"
                          }
                        />
                      </SelectTrigger>
 
                      <SelectContent>
                        {branchOptions.map((branch) => (
                          <SelectItem key={branch.id} value={branch.id}>
                            {branch.branchName || branch.branchCode || branch.id}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  )}
                />
              </FormField>
            )}
 
            {/* =============================================
                Password
            ============================================= */}
 
            <FormField
              label="Password"
              required
              error={errors.password?.message}
            >
              <PasswordInput
                id="password"
                placeholder="Enter password"
                autoComplete="new-password"
                {...register("password")}
              />
            </FormField>
          </form>
        </ModalBody>
 
        {/* =================================================
            Footer
        ================================================= */}
 
        <ModalFooter>
          <Button
            variant="secondary"
            onClick={onClose}
            type="button"
            disabled={loading || isSubmitting}
          >
            Cancel
          </Button>
 
          <Button
            type="submit"
            form="create-user-form"
            disabled={
              loading ||
              isSubmitting
            }
          >
            {loading || isSubmitting
              ? "Saving..."
              : "Create User"}
          </Button>
        </ModalFooter>
      </ModalContent>
    </Modal>
  );
}
 