import type { ReportPreviewData } from "../types/Reportmaster.types";

interface Props {
  preview: ReportPreviewData;
}

const formatCell = (value: unknown) => {
  if (value === null || value === undefined || value === "") return "—";
  if (typeof value === "object") return JSON.stringify(value);
  return String(value);
};

export default function ReportPreviewGrid({ preview }: Props) {
  if (preview.columns.length === 0 || preview.rows.length === 0) {
    return (
      <div className="rounded-xl border bg-white p-12 text-center">
        <p className="font-medium text-gray-800">No report data on this page</p>
        <p className="mt-1 text-sm text-gray-500">
          Try another page or check the report’s date range.
        </p>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto rounded-xl border bg-white shadow-sm">
      <table className="w-full border-collapse text-left text-sm">
        <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-600">
          <tr>
            {preview.columns.map((column) => (
              <th
                key={column.key}
                scope="col"
                className="whitespace-nowrap border border-slate-200 px-4 py-3 font-semibold"
              >
                {column.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {preview.rows.map((row, rowIndex) => (
            <tr
              key={rowIndex}
              className="odd:bg-white even:bg-slate-50/60 hover:bg-blue-50/60"
            >
              {preview.columns.map((column) => (
                <td
                  key={column.key}
                  className="whitespace-nowrap border border-slate-200 px-4 py-3 text-slate-700"
                >
                  {formatCell(row[column.key])}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
