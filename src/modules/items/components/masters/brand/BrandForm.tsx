"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { RichTextEditor } from "@/components/editor";
import { Button, Card, Input, Label } from "@/components/ui";
import { FormError, FormField } from "@/components/form";
import { notify } from "@/lib/toast";
import BackButton from "@/modules/items/components/BackButton";
import { brandSchema, BrandFormData } from "../../../validation";
import { brandservice } from "../../../services/brand.service";
import {
  getCreatedEntityId,
  type CreatedLookupOption,
} from "../../../utils/created-lookup-option";

interface BrandFormProps {
  brandId?: string;
  onCreated?: (option: CreatedLookupOption) => void;
  onCancel?: () => void;
}

export default function BrandForm({ brandId, onCreated, onCancel }: BrandFormProps) {
  const router = useRouter();
  const isEdit = Boolean(brandId);

  const [loading, setLoading] = useState(isEdit);
  const [isSubmittingAction, setIsSubmittingAction] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    control,
    formState: { errors, isSubmitting },
  } = useForm<BrandFormData>({
    resolver: zodResolver(brandSchema),
    defaultValues: {
      brandName: "",
      description: "",
      
    },
  });

  useEffect(() => {
    if (!brandId) {
      return;
    }

    const loadBrand = async () => {
      try {
        setLoading(true);
        const response = await brandservice.getBrandById(brandId);
        const brand = response?.data?.data;

        reset({
          brandName: brand?.brandName ?? "",
          description: brand?.description ?? "",
        });
      } catch {
        notify.error("Unable to load brand details.");
      } finally {
        setLoading(false);
      }
    };

    void loadBrand();
  }, [brandId, reset]);

  const onSubmit = async (data: BrandFormData) => {
    try {
      setIsSubmittingAction(true);

      const payload = {
        brandName: data.brandName.trim(),
        description: data.description?.trim() || "",
        
      };

      if (isEdit && brandId) {
        await brandservice.updateBrand(brandId, payload);
        notify.success("Brand updated successfully.");
        router.back();
        return;
      }

      const response = await brandservice.createBrand(payload);
      if (onCreated) {
        const id = getCreatedEntityId(response, ["id", "brandId"]);
        if (!id) {
          notify.error("Brand was saved, but its ID was not returned.");
          return;
        }
        onCreated({ value: id, label: payload.brandName });
      }
      notify.success("Brand created successfully.");
      if (!onCreated) router.push("/items/brands");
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
        <p className="text-center text-gray-500">Loading brand...</p>
      </Card>
    );
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      {!isEdit && !onCreated && <div className="mb-4"><BackButton /></div>}
      <Card className="p-6">
        <div className="grid gap-5 md:grid-cols-2">
          <FormField>
            <Label htmlFor="brandName">Brand Name</Label>
            <Input id="brandName" placeholder="Enter brand name" {...register("brandName")} />
            <FormError message={errors.brandName?.message} />
          </FormField>

          <FormField className="md:col-span-2">
            <Label htmlFor="description">Description</Label>
            <Controller
              name="description"
              control={control}
              render={({ field }) => (
                <RichTextEditor value={field.value || ""} onChange={field.onChange} placeholder="Enter brand description..." />
              )}
            />
            <FormError message={errors.description?.message} />
          </FormField>
        </div>

        <div className="mt-6 flex justify-end gap-3">
          <Button type="button" variant="outline" onClick={() => onCancel ? onCancel() : router.push("/items/brands")}>
            Cancel
          </Button>
          <Button type="submit" disabled={isSubmitting || isSubmittingAction}>
            {isSubmitting || isSubmittingAction ? "Saving..." : isEdit ? "Update Brand" : "Create Brand"}
          </Button>
        </div>
      </Card>
    </form>
  );
}
