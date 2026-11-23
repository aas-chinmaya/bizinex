interface Props {
  total: number;
  pending: number;
  loading: boolean;
}

export default function PurchaseRequestStats({ total, pending, loading }: Props) {
  const cards = [
    { label: "Total requests", value: total },
    { label: "Pending approval", value: pending },
  ];

  return (
    <div className="grid gap-3 sm:grid-cols-2">
      {cards.map((card) => (
        <div key={card.label} className="rounded-lg border bg-white p-4">
          <p className="text-sm text-muted">{card.label}</p>
          <p className="mt-1 text-2xl font-semibold">
            {loading ? "—" : card.value}
          </p>
        </div>
      ))}
    </div>
  );
}