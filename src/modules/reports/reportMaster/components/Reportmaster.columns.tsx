"use client";

import type { ColumnDef } from "@tanstack/react-table";
import { Pencil } from "lucide-react";
import { Switch } from "@/components/ui/switch";
import type { ReportMaster } from "../types/Reportmaster.types";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";

interface ColumnActions {
  onEdit: (report: ReportMaster) => void;
  onToggleActive: (report: ReportMaster) => void;
}

export const getReportMasterColumns = ({
  onEdit,
  onToggleActive,
}: ColumnActions): ColumnDef<ReportMaster>[] => [
    {
      accessorKey: "name",
      header: "Report",
      cell: ({ row }) => {
        const r = row.original;
        return (
          <div>
            <div className="font-medium text-gray-900">{r.name}</div>
            <div className="font-mono text-xs text-gray-500">{r.reportKey}</div>
            {r.description && (
              <div className="mt-0.5 max-w-md truncate text-xs text-gray-500">
                {r.description}
              </div>
            )}
          </div>
        );
      },
    },
    {
      accessorKey: "category",
      header: "Category",
    },
    {
      accessorKey: "supportedFormats",
      header: "Formats",
      cell: ({ row }) => (
        <div className="flex gap-1">
          {row.original.supportedFormats.map((f) => (
            <span key={f} className="rounded bg-secondary px-1.5 py-0.5 text-xs text-muted">
              {f === "EXCEL" ? "Excel" : "PDF"}
            </span>
          ))}
        </div>
      ),
    },
    {
      accessorKey: "displayOrder",
      header: "Order",
    },
    {
      accessorKey: "isActive",
      header: "Status",
      cell: ({ row }) => {
        const r = row.original;
        return (
          <div
            className="flex items-center gap-2"
            onClick={(e) => e.stopPropagation()}
          >
            <Switch
              checked={r.isActive}
              onCheckedChange={() => onToggleActive(r)}
              aria-label={`${r.isActive ? "Deactivate" : "Activate"} ${r.name}`}
            />
            <span
              className={`text-xs font-medium ${r.isActive ? "text-[#73a942]" : "text-[#e5383b]"
                }`}
            >
              {r.isActive ? "Active" : "Inactive"}
            </span>
          </div>
        );
      },
    },
    {
      id: "actions",
      header: () => <div className="text-right">Actions</div>,
      enableSorting: false,
      cell: ({ row }) => {
        const r = row.original;
        return (
          <div className="flex justify-end gap-1">
            <Tooltip>
              <TooltipTrigger
                render={
                  <button
                    type="button"
                    aria-label={`Edit ${r.name}`}
                    onClick={() => onEdit(r)}
                    className="rounded p-2 text-gray-600 hover:bg-secondary hover:text-primary"
                  />
                }
              >
                <Pencil className="h-4 w-4 text-primary" />
              </TooltipTrigger>
              <TooltipContent>Edit</TooltipContent>
            </Tooltip>
          </div>
        );
      },
    },
  ];