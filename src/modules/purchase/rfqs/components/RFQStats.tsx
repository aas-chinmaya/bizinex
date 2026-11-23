import { FileText, Send, CheckCircle2 } from "lucide-react";

interface Props {
  total: number;
  readyToSend: number;
  sent: number;
  loading: boolean;
}

export default function RFQStats({
  total,
  readyToSend,
  sent,
  loading,
}: Props) {
  const cards = [
    {
      label: "Total RFQs",
      value: total,
      icon: FileText,
      iconBg: "bg-primary/10",
      iconColor: "text-primary",
      accent: "border-l-blue-500",
    },
    {
      label: "Ready to send",
      value: readyToSend,
      icon: Send,
      iconBg: "bg-primary/10",
      iconColor: "text-primary",
      accent: "border-l-amber-500",
    },
    {
      label: "Sent",
      value: sent,
      icon: CheckCircle2,
      iconBg: "bg-primary/10",
      iconColor: "text-primary",
      accent: "border-l-emerald-500",
    },
  ];

  return (
    <div className="grid gap-4 sm:grid-cols-3">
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