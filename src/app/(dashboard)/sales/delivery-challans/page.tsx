"use client";

import DeliveryChallanListPage from "@/modules/sales/delivery-challans/components/list/delivery-challan-list-page";

export default function Page() {
  return <DeliveryChallanListPage />;
}



// "use client";

// import { useEffect } from "react";
// import { useGetInventoryItemsQuery } from "@/modules/sales/shared/api/inventory-items.api";

// export default function InventoryPage() {
//   const {
//     data: inventoryItems,
//     isLoading,
//     isError,
//     error,
//   } = useGetInventoryItemsQuery({
//     page: 1,
//     limit: 10,
//   });

//   useEffect(() => {
//     if (inventoryItems) {
//       console.log("Inventory Items Response:", inventoryItems);
//       console.table(inventoryItems.data); // Log the actual inventory items
//     }
//   }, [inventoryItems]);

//   if (isLoading) return <p>Loading inventory items...</p>;

//   if (isError) {
//     console.error("Inventory Items Error:", error);
//     return <p>Failed to load inventory items.</p>;
//   }

//   return (
//     <main>
//       <h1>Inventory Items</h1>
//     </main>
//   );
// }