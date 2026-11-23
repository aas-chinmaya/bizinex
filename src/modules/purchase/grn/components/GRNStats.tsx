import { ClipboardCheck, FilePen, Clock, CircleCheckBig } from "lucide-react";

interface Props {
  total: number;
  draft: number;
  pendingApproval: number;
  approved: number;
  loading: boolean;
}

export default function GRNStats({
  total,
  draft,
  pendingApproval,
  approved,
  loading,
}: Props) {
  const cards = [
    {
      label: "Total GRNs",
      value: total,
      icon: ClipboardCheck,
      iconBg: "bg-primary/10",
      iconColor: "text-primary",
      accent: "border-l-blue-500",
    },
    {
      label: "Draft",
      value: draft,
      icon: FilePen,
      iconBg: "bg-primary/10",
      iconColor: "text-primary",
      accent: "border-l-slate-400",
    },
    {
      label: "Pending approval",
      value: pendingApproval,
      icon: Clock,
      iconBg: "bg-primary/10",
      iconColor: "text-primary",
      accent: "border-l-amber-500",
    },
    {
      label: "Approved",
      value: approved,
      icon: CircleCheckBig,
      iconBg: "bg-primary/10",
      iconColor: "text-primary",
      accent: "border-l-emerald-500",
    },
  ];

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {cards.map((card) => {
        const Icon = card.icon;

        return (
          <div
            key={card.label}
            className={`rounded-xl border bg-white p-5 border-l-4 ${card.accent}`}
          >
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">
                  {card.label}
                </p>
                <p className="mt-2 text-3xl font-bold tracking-tight text-gray-900">
                  {loading ? (
                    <span className="inline-block h-8 w-12 animate-pulse rounded bg-gray-200" />
                  ) : (
                    card.value
                  )}
                </p>
              </div>

              <div
                className={`flex h-10 w-10 items-center justify-center rounded-lg ${card.iconBg}`}
              >
                <Icon className={`h-5 w-5 ${card.iconColor}`} />
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}