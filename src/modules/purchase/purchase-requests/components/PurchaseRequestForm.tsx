"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

import { Button } from "@/components/ui/button";
import {
  useCreatePurchaseRequestMutation,
  useUpdatePurchaseRequestMutation,
  useGetProductsQuery,
} from "@/modules/purchase/purchase-requests/services/purchaseRequestApi";

import type {
  PurchaseRequest,
  PurchaseRequestPriority,
} from "@/modules/purchase/purchase-requests/types/purchaseRequest.types";

interface PurchaseRequestFormProps {
  initialData?: PurchaseRequest;
  requestId?: string;
}

interface FormItem {
  productId: string;
  requiredQty: string;
  requiredDate: string;
  remarks: string;
}

const priorities: PurchaseRequestPriority[] = [
  "LOW",
  "MEDIUM",
  "HIGH",
  "URGENT",
];

export default function PurchaseRequestForm({
  initialData,
  requestId,
}: PurchaseRequestFormProps) {
  const router = useRouter();

  const [createPurchaseRequest, { isLoading: isCreating }] =
    useCreatePurchaseRequestMutation();

  const [updatePurchaseRequest, { isLoading: isUpdating }] =
    useUpdatePurchaseRequestMutation();

  const { data: productsResponse, isLoading: isLoadingProducts } =
    useGetProductsQuery({ page: 1, limit: 100, search: "" });

  const products = productsResponse?.data?.data ?? [];

  const [priority, setPriority] =
    useState<PurchaseRequestPriority>("MEDIUM");

  const [remarks, setRemarks] = useState("");
  const [items, setItems] = useState<FormItem[]>([
    {
      productId: "",
      requiredQty: "1",
      requiredDate: "",
      remarks: "",
    },
  ]);

  const [error, setError] = useState("");

  // Populate the form with the saved request when editing.
  useEffect(() => {
    if (!initialData) {
      setPriority("MEDIUM");
      setRemarks("");
      setItems([
        {
          productId: "",
          requiredQty: "1",
          requiredDate: "",
          remarks: "",
        },
      ]);
      return;
    }

    setPriority(initialData.priority || "MEDIUM");
    setRemarks(initialData.remarks ?? "");

    setItems(
      initialData.items?.length
        ? initialData.items.map((item) => ({
            productId: item.product?.itemCode ?? item.productId ?? "",
            requiredQty: String(item.requiredQty ?? "1"),
            requiredDate: item.requiredDate
              ? item.requiredDate.slice(0, 10)
              : "",
            remarks: item.remarks ?? "",
          }))
        : [
            {
              productId: "",
              requiredQty: "1",
              requiredDate: "",
              remarks: "",
            },
          ]
    );
  }, [initialData]);

  const handleItemChange = (
    index: number,
    field: keyof FormItem,
    value: string
  ) => {
    setItems((currentItems) =>
      currentItems.map((item, itemIndex) =>
        itemIndex === index ? { ...item, [field]: value } : item
      )
    );
  };

  const addItem = () => {
    setItems((currentItems) => [
      ...currentItems,
      {
        productId: "",
        requiredQty: "1",
        requiredDate: "",
        remarks: "",
      },
    ]);
  };

  const removeItem = (index: number) => {
    setItems((currentItems) =>
      currentItems.filter((_, itemIndex) => itemIndex !== index)
    );
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");

    if (!items.length) {
      setError("Add at least one item.");
      return;
    }

    for (const [index, item] of items.entries()) {
      if (!item.productId) {
        setError(`Please select a product for item ${index + 1}.`);
        return;
      }

      const quantity = Number(item.requiredQty);

      if (!Number.isFinite(quantity) || quantity <= 0) {
        setError(`Enter a valid quantity for item ${index + 1}.`);
        return;
      }
    }

    const payload = {
      priority,
      remarks: remarks.trim(),
      items: items.map((item) => ({
        productId: item.productId,
        requiredQty: Number(item.requiredQty),
        ...(item.requiredDate
          ? { requiredDate: item.requiredDate }
          : {}),
        ...(item.remarks.trim()
          ? { remarks: item.remarks.trim() }
          : {}),
      })),
    };

    try {
      if (requestId) {
        await updatePurchaseRequest({
          id: requestId,
          data: payload,
        }).unwrap();
      } else {
        await createPurchaseRequest(payload).unwrap();
      }

      router.push("/purchase/purchase-requests");
    } catch (err) {
      const apiError = err as {
        data?: { message?: string };
        error?: string;
      };

      setError(
        apiError.data?.message ||
          apiError.error ||
          "Unable to save the purchase request."
      );
    }
  };

  const isSaving = isCreating || isUpdating;

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {error && (
        <div
          role="alert"
          className="rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-700"
        >
          {error}
        </div>
      )}

      <section className="space-y-4 rounded-lg border bg-white p-5">
        <h2 className="text-lg font-semibold">Request details</h2>

        <div>
          <label
            htmlFor="priority"
            className="mb-1 block text-sm font-medium"
          >
            Priority <span className="text-red-600">*</span>
          </label>

          <select
            id="priority"
            name="priority"
            value={priority}
            onChange={(event) =>
              setPriority(event.target.value as PurchaseRequestPriority)
            }
            required
            disabled={isSaving}
            className="w-full rounded-md border border-input bg-white px-3 py-2 text-sm"
          >
            {priorities.map((value) => (
              <option key={value} value={value}>
                {value.charAt(0) + value.slice(1).toLowerCase()}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label
            htmlFor="remarks"
            className="mb-1 block text-sm font-medium"
          >
            Remarks
          </label>

          <textarea
            id="remarks"
            value={remarks}
            onChange={(event) => setRemarks(event.target.value)}
            rows={3}
            maxLength={1000}
            disabled={isSaving}
            placeholder="Enter request remarks"
            className="w-full rounded-md border border-input bg-white px-3 py-2 text-sm"
          />
        </div>
      </section>

      <section className="space-y-4 rounded-lg border bg-white p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-lg font-semibold">Required items</h2>

          <Button
            type="button"
            variant="outline"
            onClick={addItem}
            disabled={isSaving}
          >
            Add item
          </Button>
        </div>

        {items.map((item, index) => (
          <div
            key={index}
            className="space-y-4 rounded-md border p-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-medium">Item {index + 1}</h3>

              {items.length > 1 && (
                <Button
                  type="button"
                  variant="danger"
                  onClick={() => removeItem(index)}
                  disabled={isSaving}
                >
                  Remove
                </Button>
              )}
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor={`product-${index}`}
                  className="mb-1 block text-sm font-medium"
                >
                  Product <span className="text-red-600">*</span>
                </label>

                <select
                  id={`product-${index}`}
                  value={item.productId}
                  onChange={(event) =>
                    handleItemChange(index, "productId", event.target.value)
                  }
                  required
                  disabled={isSaving || isLoadingProducts}
                  className="w-full rounded-md border border-input bg-white px-3 py-2 text-sm"
                >
                  <option value="">
                    {isLoadingProducts
                      ? "Loading products..."
                      : "Select product"}
                  </option>

                  {products.map((product) => (
                    <option
                      key={product.itemCode}
                      value={product.itemCode}
                    >
                      {product.itemName}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor={`quantity-${index}`}
                  className="mb-1 block text-sm font-medium"
                >
                  Required quantity <span className="text-red-600">*</span>
                </label>

                <input
                  id={`quantity-${index}`}
                  type="number"
                  min="0.01"
                  step="any"
                  value={item.requiredQty}
                  onChange={(event) =>
                    handleItemChange(index, "requiredQty", event.target.value)
                  }
                  required
                  disabled={isSaving}
                  className="w-full rounded-md border border-input bg-white px-3 py-2 text-sm"
                />
              </div>

              <div>
                <label
                  htmlFor={`requiredDate-${index}`}
                  className="mb-1 block text-sm font-medium"
                >
                  Required date
                </label>

                <input
                  id={`requiredDate-${index}`}
                  type="date"
                  value={item.requiredDate}
                  onChange={(event) =>
                    handleItemChange(index, "requiredDate", event.target.value)
                  }
                  disabled={isSaving}
                  className="w-full rounded-md border border-input bg-white px-3 py-2 text-sm"
                />
              </div>

              <div>
                <label
                  htmlFor={`itemRemarks-${index}`}
                  className="mb-1 block text-sm font-medium"
                >
                  Item remarks
                </label>

                <input
                  id={`itemRemarks-${index}`}
                  type="text"
                  value={item.remarks}
                  onChange={(event) =>
                    handleItemChange(index, "remarks", event.target.value)
                  }
                  disabled={isSaving}
                  placeholder="Optional remarks"
                  className="w-full rounded-md border border-input bg-white px-3 py-2 text-sm"
                />
              </div>
            </div>
          </div>
        ))}
      </section>

      <div className="flex justify-end gap-3">
        <Button
          type="button"
          variant="outline"
          disabled={isSaving}
          onClick={() => router.push("/purchase/purchase-requests")}
        >
          Cancel
        </Button>

        <Button type="submit" disabled={isSaving || isLoadingProducts}>
          {isSaving
            ? "Saving..."
            : requestId
              ? "Update Request"
              : "Create Request"}
        </Button>
      </div>
    </form>
  );
}
