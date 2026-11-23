"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button, Card, Input, Label, Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui";
import { FormError, FormField } from "@/components/form";
import { notify } from "@/lib/toast";
import BackButton from "@/modules/items/components/BackButton";
import { variantValueSchema, VariantValueFormData } from "../../../validation";
import { variantValueservice } from "../../../services/variant-value.service";
import { variantTypeservice } from "../../../services/variant-type.service";
import { VariantTypeMasterRow } from "../../../types";
import {
  getCreatedEntityId,
  type CreatedLookupOption,
} from "../../../utils/created-lookup-option";

interface VariantValueFormProps {
  variantValueId?: string;
  defaultVariantTypeId?: string;
  onCreated?: (option: CreatedLookupOption) => void;
  onCancel?: () => void;
}

export default function VariantValueForm({
  variantValueId,
  defaultVariantTypeId,
  onCreated,
  onCancel,
}: VariantValueFormProps) {
  const router = useRouter();
  const isEdit = Boolean(variantValueId);

  const [loading, setLoading] = useState(isEdit);
  const [variantTypes, setVariantTypes] = useState<VariantTypeMasterRow[]>([]);
  const [isSubmittingAction, setIsSubmittingAction] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    control,
    formState: { errors, isSubmitting },
  } = useForm<VariantValueFormData>({
    resolver: zodResolver(variantValueSchema),
    defaultValues: {
      variantTypeId: defaultVariantTypeId ?? "",
      value: "",
      shortName: "",
      displayOrder: 0,

    },
  });

  useEffect(() => {
    async function loadVariantTypes() {
      try {
        const response = await variantTypeservice.getVariantTypes({
          page: 1,
          limit: 100,
        });

        const list = response?.data?.data?.data ?? response?.data?.data ?? [];
        setVariantTypes(list);
      } catch {
        setVariantTypes([]);
      }
    }

    loadVariantTypes();
  }, []);

  useEffect(() => {
    if (!variantValueId) {
      return;
    }

    const loadVariantValue = async () => {
      try {
        setLoading(true);
        const response = await variantValueservice.getVariantValueById(variantValueId);
        const variantValue = response?.data?.data;

        reset({
          variantTypeId: variantValue?.variantTypeId ? String(variantValue.variantTypeId) : "",
          value: variantValue?.value ?? "",
          shortName: variantValue?.shortName ?? "",
          displayOrder: variantValue?.displayOrder ?? 0,
        });
      } catch {
        notify.error("Unable to load variant value details.");
      } finally {
        setLoading(false);
      }
    };

    void loadVariantValue();
  }, [variantValueId, reset]);

  const onSubmit = async (data: VariantValueFormData) => {
    try {
      setIsSubmittingAction(true);

      const payload = {
        variantTypeId: data.variantTypeId,
        value: data.value.trim(),
        shortName: data.shortName.trim(),
        displayOrder: Number(data.displayOrder),
      };

      if (isEdit && variantValueId) {
        await variantValueservice.updateVariantValue(
          variantValueId,
          payload
        );

        notify.success("Variant value updated successfully.");
        router.back();
        return;
      }

      const response = await variantValueservice.createVariantValue(payload);
      if (onCreated) {
        const id = getCreatedEntityId(response, ["id", "variantValueId"]);
        if (!id) {
          notify.error("Variant value was saved, but its ID was not returned.");
          return;
        }
        onCreated({
          value: id,
          label: payload.value,
          parentId: String(payload.variantTypeId),
        });
      }

      notify.success("Variant value created successfully.");
      if (!onCreated) router.push("/items/variant-value");
    } catch (error: unknown) {
      const message =
        typeof error === "object" &&
          error !== null &&
          "response" in error
          ? (error as {
            response?: {
              data?: {
                message?: string;
              };
            };
          }).response?.data?.message
          : undefined;

      notify.error(message || "Something went wrong.");
    } finally {
      setIsSubmittingAction(false);
    }
  };

  if (loading) {
    return (
      <Card className="p-6">
        <p className="text-center text-gray-500">Loading variant value...</p>
      </Card>
    );
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      {!isEdit && !onCreated && <div className="mb-4"><BackButton /></div>}
      <Card className="p-6">
        <div className="grid gap-5 md:grid-cols-2">
          <FormField>
            <Label htmlFor="variantTypeId">Variant Type</Label>
            <Controller
              name="variantTypeId"
              control={control}
              render={({ field }) => (
                <Select value={field.value} onValueChange={field.onChange}>
                  <SelectTrigger id="variantTypeId">
                    <SelectValue placeholder="Select variant type" />
                  </SelectTrigger>
                  <SelectContent>
                    {variantTypes.map((variantType) => (
                      <SelectItem key={variantType.id} value={String(variantType.id)}>
                        {variantType.variantTypeName}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            />
            <FormError message={errors.variantTypeId?.message} />
          </FormField>

          <FormField>
            <Label htmlFor="value">Value</Label>
            <Input id="value" placeholder="Enter variant value" {...register("value")} />
            <FormError message={errors.value?.message} />
          </FormField>

          <FormField>
            <Label htmlFor="shortName">Short Name</Label>
            <Input id="shortName" placeholder="Enter short name" {...register("shortName")} />
            <FormError message={errors.shortName?.message} />
          </FormField>

          <FormField>
            <Label htmlFor="displayOrder">Display Order</Label>
            <Input id="displayOrder" type="number" placeholder="Enter display order" {...register("displayOrder", { valueAsNumber: true })} />
            <FormError message={errors.displayOrder?.message} />
          </FormField>

        </div>

        <div className="mt-6 flex justify-end gap-3">
          <Button type="button" variant="outline" onClick={() => onCancel ? onCancel() : router.push("/items/variant-value")}>
            Cancel
          </Button>
          <Button type="submit" disabled={isSubmitting || isSubmittingAction}>
            {isSubmitting || isSubmittingAction ? "Saving..." : isEdit ? "Update Variant Value" : "Create Variant Value"}
          </Button>
        </div>
      </Card>
    </form>
  );
}
