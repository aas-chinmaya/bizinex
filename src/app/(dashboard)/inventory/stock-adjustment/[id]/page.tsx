import StockAdjustmentDetails from "@/modules/inventory/components/stockAdjustment/StockAdjustmentDetails";

interface Props {
  params: Promise<{
    id: string;
  }>;
}

export default async function StockAdjustmentDetailsPage({ params }: Props) {
  const { id } = await params;

  return <StockAdjustmentDetails adjustmentId={id} />;
}
