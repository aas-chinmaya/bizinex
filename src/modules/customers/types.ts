export interface CustomerRewardConfig {
  id?: string;
  businessId: string;
  branchId?: string | null;
  isEnabled: boolean;
  pointsPerCurrency: number;
  currencyPerPoint: number;
  minimumInvoiceAmount: number;
  redemptionEnabled: boolean;
  pointValue: number;
  minimumRedeemPoints: number;
  maximumRedeemPoints?: number | null;
  maximumRedeemPercentage: number;
  expiryEnabled: boolean;
  expiryDays?: number | null;
  createdBy: string;
  updatedBy?: string | null;
}

export type CustomerType =
  | "WALK_IN"
  | "REGULAR"
  | "WHOLESALE";

export interface CustomerAddress {
  id?: string;
  tenantId?: string;
  customerId?: string;
  type?: string;
  label?: string;
  contactPerson?: string;
  contactNumber?: string;
  addressLine1?: string;
  addressLine2?: string;
  landmark?: string;
  city?: string;
  district?: string;
  state?: string;
  stateCode?: string;
  country?: string;
  pincode?: string;
  isDefault: boolean;
  isActive: boolean;
}

export interface Customer {
  id: string;
  tenantId: string;
  branchId?: string | null;
  customerCode?: string | null;
  customerType: CustomerType;
  name: string;
  mobile: string;
  alternateMobile?: string | null;
  email?: string | null;
  gstin?: string | null;
  pan?: string | null;
  companyName?: string | null;
  creditLimit: number | string;
  creditDays: number;
  openingBalance: number | string;
  outstandingBalance: number | string;
  rewardPoints: number;
  isActive: boolean;
  notes?: string | null;
  createdBy: string;
  updatedBy?: string | null;
  createdAt: string;
  updatedAt: string;
  deletedAt?: string | null;
  addresses?: CustomerAddress[];
}

export interface CustomerDashboardSummary {
  totalInvoices: number;
  totalPurchaseAmount: number;
  totalPaidAmount: number;
  totalOutstanding: number;
  totalQuantityPurchased: number;
  averageInvoiceValue: number;
  firstPurchaseDate: string | null;
  lastPurchaseDate: string | null;
}

export interface CustomerDashboardTopProduct {
  productId: string;
  itemName: string;
  quantity: number;
  amount: number;
}

export interface CustomerDashboardAging {
  current: number;
  days1To30: number;
  days31To60: number;
  days61To90: number;
  days90Plus: number;
  totalOverdue: number;
  overdueInvoiceCount: number;
  overdueInvoices: Array<{
    id: string;
    invoiceNumber: string;
    invoiceDate: string;
    grandTotal: number | string;
    paidAmount: number | string;
    pendingAmount: number | string;
    overdueDays: number;
    dueDate: string;
  }>;
}

export interface CustomerDashboardCredit {
  creditLimit: number;
  availableCredit: number;
  creditUtilization: number;
}

export interface CustomerDashboardAnalytics {
  purchaseFrequency: number | string;
  averageDaysBetweenPurchases: number;
  monthlyPurchases: Array<{
    month: string;
    invoices: number;
    amount: number;
  }>;
  topProducts: CustomerDashboardTopProduct[];
  aging: CustomerDashboardAging;
  credit: CustomerDashboardCredit;
}

export interface CustomerPurchaseItem {
  id: string;
  invoiceNumber: string | null;
  invoiceDate: string;
  invoiceStatus: string;
  invoiceType: string;
  grandTotal: number | string;
  paidAmount: number | string;
  pendingAmount: number | string;
}

export interface CustomerTransactionItem {
  id: string;
  transactionDate: string;
  documentType: string;
  documentId: string | null;
  documentNumber: string | null;
  debit: number | string;
  credit: number | string;
  balance: number | string;
  remarks: string;
}

export interface CustomerDashboardResponse {
  customer: Customer;
  summary: CustomerDashboardSummary;
  analytics: CustomerDashboardAnalytics;
  recentPurchases: CustomerPurchaseItem[];
  recentTransactions: CustomerTransactionItem[];
}

export interface CustomerOverviewRanking {
  customerId?: string;
  customerName?: string;
  name?: string;
  totalSales?: number | string;
  sales?: number | string;
  totalPurchaseAmount?: number | string;
  purchaseCount?: number | string;
  totalPurchaseCount?: number | string;
  totalInvoices?: number | string;
  outstanding?: number | string;
  totalOutstanding?: number | string;
}

export interface CustomerOverviewSalesTrendPoint {
  period?: string;
  date?: string;
  month?: string;
  sales?: number | string;
  totalSales?: number | string;
}

export interface CustomerOverviewDashboard {
  filters: {
    period: string;
    startDate: string;
    endDate: string;
    branchId: string;
  };
  customerOverview: {
    totalCustomers: number;
    activeCustomers: number;
    inactiveCustomers: number;
    customersWithOutstanding: number;
  };
  salesPerformance: {
    totalSales: number;
    totalInvoices: number;
    averageInvoiceValue: number;
    salesGrowth: number | null;
  };
  receivables: {
    totalOutstanding: number;
  };
  customerActivity: {
    dormantCustomers: number;
  };
  rankings: {
    bySales: CustomerOverviewRanking[];
    byPurchaseCount: CustomerOverviewRanking[];
    byOutstanding: CustomerOverviewRanking[];
  };
  salesTrend: CustomerOverviewSalesTrendPoint[];
}

export interface CustomerOverviewDashboardApiResponse {
  success: boolean;
  message?: string;
  data: CustomerOverviewDashboard;
}
