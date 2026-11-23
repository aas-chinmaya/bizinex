import StockOverviewDetails from "@/modules/inventory/components/stockOverview/StockOverviewDetails";

interface Props {
  params: Promise<{
    id: string;
  }>;
}

export default async function StockOverviewDetailsPage({ params }: Props) {
  const { id } = await params;

  return <StockOverviewDetails inventoryId={id} />;
}
