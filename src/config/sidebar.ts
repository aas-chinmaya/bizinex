import {
  LayoutDashboard,
  Package,
  Boxes,
  ShoppingCart,
  Receipt,
  Users,
  File,
  Truck,
  BarChart3,
  Settings,
  Bell,

  //business
  GitBranch,
  Factory,
  Coins,
  Map,

  //role
  UsersRound,

  // item
  PackageSearch,
  FolderTree,
  Folder,
  Tags,
  Ruler,
  Layers3,
  List,

  // Inventory
  Warehouse,
  SlidersHorizontal,
  ArrowRightLeft,

  // Sales
  FileText,
  FileCheck,
  RotateCcw,
  CreditCard,
  FilePlus,

  // Purchase
  ClipboardList,
  FileSearch,
  FileSpreadsheet,
  PackageCheck,
  ReceiptText,

  // Reports
  ChartColumn,
  ChartPie,
  Archive,
  Landmark,
  TrendingUp,

  //masters
  ShieldCheck,
  Blocks,
  Component,
  Webhook,

  // Settings
  Building2,
  UserCog,
  Shield,
  Percent,
  FileCog,
  DatabaseBackup,
  BadgeCheck,
  UserRound,
  FileMinus,
  Contact,
  
} from "lucide-react";
import { Doc } from "zod/v4/core";

export interface SidebarChild {
  title: string;
  href: string;
  icon: any;
  badge?: string;
}

export interface SidebarItem {
  title: string;
  icon: any;
  href?: string;
  badge?: string;
  children?: SidebarChild[];
}

export const sidebarItems: SidebarItem[] = [
  {
    title: "Dashboard",
    href: "/dashboard",
    icon: LayoutDashboard,
  },

  {
    title: "Business Masters",
    icon: Package,
    children: [
      {
        title: "Registration Type",
        href: "/business-setup/masters/registration-type",
        icon: Building2,
      },
      {
        title: "License Type",
        href: "/business-setup/masters/license",
        icon: ShieldCheck,
      },
      {
        title: "Category",
        href: "/business-setup/masters/category",
        icon: Tags,
      },
      {
        title: "Sub Category",
        href: "/business-setup/masters/subcategory",
        icon: GitBranch,
      },
      {
        title: "Industry",
        href: "/business-setup/masters/industry",
        icon: Factory,
      },
      {
        title: "Currency",
        href: "/business-setup/masters/currency",
        icon: Coins,
      },
      {
        title: "Country & State",
        href: "/masters/countryState",
        icon: Map,
      },
    ],
  },

  {
    title: "Role Access",
    icon: Shield,
    children: [
      {
        title: "Access Management",
        href: "/role-access",
        icon: ShieldCheck,
      },
      {
        title: "Roles",
        href: "/masters/roleManagement",
        icon: UsersRound,
      },
      {
        title: "Module & Submodule",
        href: "/masters/muduleAndSubmodule",
        icon: Blocks,
      },
      {
        title: "Features",
        href: "/masters/featureManagement",
        icon: Component,
      },
      {
        title: "APIs",
        href: "/masters/apiManagement",
        icon: Webhook,
      },
    ],
  },

  {
    title: "Users",
    href: "/users",
    icon: Users,
  },

  {
    title: "Vendors / Suppliers",
    icon: Truck,
    children: [
      {
        title: "Manage Vendors",
        href: "/vendors",
        icon: List,
      },
      {
        title: "Document Type",
        href: "/vendors/masters/document-types",
        icon: File,
      },
      {
        title: "Vendor Category",
        href: "/vendors/masters/vendor-categories",
        icon: Tags
      }
    ]
  },

  {
    title: "Items",
    icon: Package,
    children: [
      {
        title: "All Items",
        href: "/items",
        icon: PackageSearch,
      },
      {
        title: "Category",
        href: "/items/category-master",
        icon: FolderTree,
      },
      {
        title: "Sub Category",
        href: "/items/sub-category",
        icon: Folder,
      },
      {
        title: "Brands",
        href: "/items/brands",
        icon: Tags,
      },
      {
        title: "Units",
        href: "/items/units",
        icon: Ruler,
      },
      {
        title: "Variant Type",
        href: "/items/variant-type",
        icon: Layers3,
      },
      {
        title: "Variant Value",
        href: "/items/variant-value",
        icon: List,
      },
      {
        title: "HSN/SAC Master",
        href: "/items/hsn-sac-master",
        icon: FileSpreadsheet,
      },
      {
        title: "Tax",
        href: "/items/tax-master",
        icon: Percent,
      },
      {
        title: "Product Variant",
        href: "/items/product-variant",
        icon: Layers3 ,
      },
    ],
  },

  {
    title: "Purchase",
    icon: Receipt,
    children: [
      {
        title: "Purchase Requests",
        href: "/purchase/purchase-requests",
        icon: ClipboardList,
      },
       {
        title: "Purchase Entry",
        href: "/purchase/purchase-entry",
        icon: ReceiptText,
      },
      {
        title: "Rack Allocation",
        href: "/purchase/rack-allocation",
        icon: Boxes,
      },
       {
         title: "Manage Bills",
         href: "/purchase/manage-bills",
         icon: FileText,
       },
      {
        title: "RFQ",
        href: "/purchase/rfqs",
        icon: FileSearch,
      },
      {
        title: "Vendor Quotations",
        href: "/purchase/quotations",
        icon: FileSpreadsheet,
      },
      {
        title: "Purchase Orders",
        href: "/purchase/purchase-orders",
        icon: ReceiptText,
      },
      {
        title: "Goods Received Note",
        href: "/purchase/grn",
        icon: PackageCheck,
      },
      {
        title: "Purchase Invoice",
        href: "/purchase/invoices",
        icon: FileText,
      },
      {
        title: "Debit Notes",
        href: "/purchase/debit-notes",
        icon: FileText,
      },
    ],
  },

  {
    title: "Warehouse",
    icon: Warehouse,
    children: [
      {
        title: "Rack Manage",
        href: "/warehouse/rack-manage",
        icon: Boxes,
      },
    ],
  },

  {
    title: "Inventory",
    icon: Boxes,
    children: [
      {
        title: "Inventory Overview",
        href: "/inventory",
        icon: LayoutDashboard,
      },
      {
        title: "Stock Overview",
        href: "/inventory/stock-overview",
        icon: Warehouse,
      },
      {
        title: "Stock Adjustment",
        href: "/inventory/stock-adjustment",
        icon: SlidersHorizontal,
      },
    ],
  },

  {
    title: "Sales & Billing",
    icon: ShoppingCart,
    children: [
      {
      title: "Overview",
      href: "/sales/overview",
      icon: LayoutDashboard,
    },
      {
        title: "Quotations",
        href: "/sales/quotations",
        icon: FileCheck,
      },
      {
        title: "Delivery Challans",
        href: "/sales/delivery-challans",
        icon: Truck,
      },
      {
        title: "Invoices",
        href: "/sales/invoices",
        icon: FileText,
      },
      {
        title: "Payment Receipts",
        href: "/sales/payment-receipts",
        icon: CreditCard,
      },
      {
        title: "Credit Notes",
        href: "/sales/credit-notes",
        icon: FileMinus,
      },
      {
        title: "Return policies",
        href: "/sales/return-policies",
        icon: FileMinus,
      },
    ],
  },

  {
    title: "Customers",
    icon: Users,
    children: [
       {
        title: "Customer Overview",
        href: "/customers",
        icon: Contact,
      },
      {
        title: "All Customers",
        href: "/customers/all-customers",
        icon: UserRound,
      },
      {
        title: "Loyalty Points",
        href: "/customers/loyalty",
        icon: BadgeCheck,
      },
    ],
  },

  // {
  //   title: "Reports",
  //   icon: BarChart3,
  //   children: [
  //     {
  //       title: "Sales Report",
  //       href: "/reports/sales",
  //       icon: ChartColumn,
  //     },
  //     {
  //       title: "Purchase Report",
  //       href: "/reports/purchase",
  //       icon: ChartPie,
  //     },
  //     {
  //       title: "Inventory Report",
  //       href: "/reports/inventory",
  //       icon: Archive,
  //     },
  //     {
  //       title: "GST Report",
  //       href: "/reports/gst",
  //       icon: Landmark,
  //     },
  //     {
  //       title: "Profit & Loss",
  //       href: "/reports/profit-loss",
  //       icon: TrendingUp,
  //     },
  //   ],
  // },

  {
  title: "Reports",
  href: "/reports/report-master",
  icon: BarChart3,
  },

  {
    title: "Settings",
    icon: Settings,
    children: [
      {
        title: "Manage Business",
        href: "/business-setup/manage-business",
        icon: Building2,
      },
      {
        title: "Taxes",
        href: "/settings/taxes",
        icon: Percent,
      },
      {
        title: "Invoice Settings",
        href: "/settings/invoice",
        icon: FileCog,
      },
      {
        title: "Backup & Restore",
        href: "/settings/backup",
        icon: DatabaseBackup,
      },
    ],
  },
];