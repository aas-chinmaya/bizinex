import ProductVariantForm from "@/modules/items/components/masters/product-variant/productVariantForm";

interface Props {
  params: Promise<{
    productId: string;
  }>;
}

export default async function EditProductVariantsPage({ params }: Props) {
  const { productId } = await params;
  return <ProductVariantForm editProductId={productId} />;
}
