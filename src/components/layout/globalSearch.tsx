export type GlobalSearchResultType =
  | "business"
  | "customer"
  | "vendor"
  | "product"
  | "invoice";

export interface GlobalSearchResult {
  id: string;
  title: string;
  subtitle?: string;
  type: GlobalSearchResultType;
  href: string;
}

interface SearchableRecord {
  id?: string;
  name?: string;
  displayName?: string;
  tradeName?: string;
  legalName?: string;
  itemName?: string;
  customerName?: string;
  vendorName?: string;
  invoiceNumber?: string;
  code?: string;
}

interface SearchData {
  businesses?: SearchableRecord[];
  customers?: SearchableRecord[];
  vendors?: SearchableRecord[];
  products?: SearchableRecord[];
  invoices?: SearchableRecord[];
}

export function globalSearch(
  query: string,
  data: SearchData
): GlobalSearchResult[] {
  const search = query.trim().toLowerCase();

  if (!search) {
    return [];
  }

  const results: GlobalSearchResult[] = [];

  // Businesses
  data.businesses?.forEach((business) => {
    const title =
      business.displayName ||
      business.tradeName ||
      business.legalName ||
      "";

    if (
      title.toLowerCase().includes(search) ||
      business.code?.toLowerCase().includes(search)
    ) {
      results.push({
        id: String(business.id),
        title,
        subtitle: "Business",
        type: "business",
        href: `/business/${business.id}`,
      });
    }
  });

  // Customers
  data.customers?.forEach((customer) => {
    const title =
      customer.customerName ||
      customer.name ||
      "";

    if (
      title.toLowerCase().includes(search) ||
      customer.code?.toLowerCase().includes(search)
    ) {
      results.push({
        id: String(customer.id),
        title,
        subtitle: "Customer",
        type: "customer",
        href: `/customers/${customer.id}`,
      });
    }
  });

  // Vendors
  data.vendors?.forEach((vendor) => {
    const title =
      vendor.vendorName ||
      vendor.name ||
      "";

    if (
      title.toLowerCase().includes(search) ||
      vendor.code?.toLowerCase().includes(search)
    ) {
      results.push({
        id: String(vendor.id),
        title,
        subtitle: "Vendor",
        type: "vendor",
        href: `/vendors/${vendor.id}`,
      });
    }
  });

  // Products
  data.products?.forEach((product) => {
    const title =
      product.itemName ||
      product.name ||
      "";

    if (
      title.toLowerCase().includes(search) ||
      product.code?.toLowerCase().includes(search)
    ) {
      results.push({
        id: String(product.id),
        title,
        subtitle: "Product",
        type: "product",
        href: `/products/${product.id}`,
      });
    }
  });

  // Invoices
  data.invoices?.forEach((invoice) => {
    const title =
      invoice.invoiceNumber ||
      invoice.name ||
      "";

    if (title.toLowerCase().includes(search)) {
      results.push({
        id: String(invoice.id),
        title,
        subtitle: "Invoice",
        type: "invoice",
        href: `/sales/invoices/${invoice.id}`,
      });
    }
  });

  return results.slice(0, 10);
}