"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { RichTextEditor } from "@/components/editor";
import { Button, Card, Input, Label, Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui";
import { FormError, FormField } from "@/components/form";
import { notify } from "@/lib/toast";
import BackButton from "@/modules/items/components/BackButton";
import { variantTypeSchema, VariantTypeFormData } from "../../../validation";
import { variantTypeservice } from "../../../services/variant-type.service";
import { subCategoryservice } from "../../../services/sub-category.service";
import { CreateVariantTypePayload, SubCategoryMasterRow } from "../../../types";
import {
  getCreatedEntityId,
  type CreatedLookupOption,
} from "../../../utils/created-lookup-option";

interface VariantTypeFormProps {
  variantTypeId?: string;
  defaultSubcategoryId?: string;
  onCreated?: (option: CreatedLookupOption) => void;
  onCancel?: () => void;
}

export default function VariantTypeForm({
  variantTypeId,
  defaultSubcategoryId,
  onCreated,
  onCancel,
}: VariantTypeFormProps) {
  const router = useRouter();
  const isEdit = Boolean(variantTypeId);

  const [loading, setLoading] = useState(isEdit);
  const [subCategories, setSubCategories] = useState<SubCategoryMasterRow[]>([]);
  const [isSubmittingAction, setIsSubmittingAction] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    control,
    formState: { errors, isSubmitting },
  } = useForm<VariantTypeFormData>({
    resolver: zodResolver(variantTypeSchema),
    defaultValues: {
      subcategoryId: defaultSubcategoryId ?? "",
      variantTypeCode: "",
      variantTypeName: "",
      description: "",
      
    },
  });

  useEffect(() => {
    async function loadSubCategories() {
      try {
        const response = await subCategoryservice.getSubCategories({
          page: 1,
          limit: 100,
        });
        const list = response?.data?.data?.data ?? response?.data?.data ?? [];
        setSubCategories(list);
      } catch {
        setSubCategories([]);
      }
    }

    loadSubCategories();
  }, []);

  useEffect(() => {
    if (!variantTypeId) {
      return;
    }

    const loadVariantType = async () => {
      try {
        setLoading(true);
        const response = await variantTypeservice.getVariantTypeById(variantTypeId);
        const variantType = response?.data?.data?.data ?? response?.data?.data;

        reset({
          subcategoryId: variantType?.subCategoryId
            ? String(variantType.subCategoryId)
            : variantType?.subCategory?.id
              ? String(variantType.subCategory.id)
              : "",
          variantTypeCode: variantType?.variantTypeCode ?? "",
          variantTypeName: variantType?.variantTypeName ?? "",
          description: variantType?.description ?? "",
        });
      } catch {
        notify.error("Unable to load variant type details.");
      } finally {
        setLoading(false);
      }
    };

    void loadVariantType();
  }, [variantTypeId, reset]);

  const onSubmit = async (data: VariantTypeFormData) => {
    try {
      setIsSubmittingAction(true);

      const payload: CreateVariantTypePayload = {
        subCategoryId: data.subcategoryId,
        variantTypeCode: data.variantTypeCode.trim(),
        variantTypeName: data.variantTypeName.trim(),
        description: data.description?.trim() || "",
       
      };

      if (isEdit && variantTypeId) {
        await variantTypeservice.updateVariantType(variantTypeId, payload);
        notify.success("Variant type updated successfully.");
        router.back();
        return;
      }

      const response = await variantTypeservice.createVariantType(payload);
      if (onCreated) {
        const id = getCreatedEntityId(response, ["id", "variantTypeId"]);
        if (!id) {
          notify.error("Variant type was saved, but its ID was not returned.");
          return;
        }
        onCreated({
          value: id,
          label: payload.variantTypeName,
          parentId: String(payload.subCategoryId),
        });
      }
      notify.success("Variant type created successfully.");
      if (!onCreated) router.push("/items/variant-type");
    } catch (error: unknown) {
      const message =
        typeof error === "object" && error !== null && "response" in error
          ? (error as { response?: { data?: { message?: string } } }).response?.data?.message
          : undefined;

      notify.error(message || "Something went wrong.");
    } finally {
      setIsSubmittingAction(false);
    }
  };

  if (loading) {
    return (
      <Card className="p-6">
        <p className="text-center text-gray-500">Loading variant type...</p>
      </Card>
    );
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      {!isEdit && !onCreated && <div className="mb-4"><BackButton /></div>}
      <Card className="p-6">
        <div className="grid gap-5 md:grid-cols-2">
          <FormField>
            <Label htmlFor="subcategoryId">Sub Category</Label>
            <Controller
              name="subcategoryId"
              control={control}
              render={({ field }) => (
                <Select value={field.value} onValueChange={field.onChange}>
                  <SelectTrigger id="subcategoryId">
                    <SelectValue placeholder="Select sub category" />
                  </SelectTrigger>
                  <SelectContent>
                    {subCategories.map((subCategory) => (
                      <SelectItem key={subCategory.id} value={String(subCategory.id)}>
                        {subCategory.subCategoryName}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            />
            <FormError message={errors.subcategoryId?.message} />
          </FormField>

          <FormField>
            <Label htmlFor="variantTypeCode">Variant Type Code</Label>
            <Input id="variantTypeCode" placeholder="Enter variant type code" {...register("variantTypeCode")} />
            <FormError message={errors.variantTypeCode?.message} />
          </FormField>

          <FormField>
            <Label htmlFor="variantTypeName">Variant Type Name</Label>
            <Input id="variantTypeName" placeholder="Enter variant type name" {...register("variantTypeName")} />
            <FormError message={errors.variantTypeName?.message} />
          </FormField>
 

          <FormField className="md:col-span-2">
            <Label htmlFor="description">Description</Label>
            <Controller
              name="description"
              control={control}
              render={({ field }) => (
                <RichTextEditor value={field.value || ""} onChange={field.onChange} placeholder="Enter variant type description..." />
              )}
            />
            <FormError message={errors.description?.message} />
          </FormField>
        </div>

        <div className="mt-6 flex justify-end gap-3">
          <Button type="button" variant="outline" onClick={() => onCancel ? onCancel() : router.push("/items/variant-type")}>
            Cancel
          </Button>
          <Button type="submit" disabled={isSubmitting || isSubmittingAction}>
            {isSubmitting || isSubmittingAction ? "Saving..." : isEdit ? "Update Variant Type" : "Create Variant Type"}
          </Button>
        </div>
      </Card>
    </form>
  );
}
