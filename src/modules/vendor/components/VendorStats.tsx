"use client";

import {
  Users,
  UserCheck,
  IndianRupee,
  Wallet,
} from "lucide-react";

import { Card, CardContent } from "@/components/ui";

interface VendorStatsProps {
  totalVendors: number;
  activeVendors: number;
  totalPurchase: number;
  outstanding: number;
}

const formatCurrency = (amount: number) =>
  new Intl.NumberFormat("en-IN", {
    maximumFractionDigits: 0,
  }).format(amount);

export default function VendorStats({
  totalVendors,
  activeVendors,
  totalPurchase,
  outstanding,
}: VendorStatsProps) {
  const stats = [
    {
      title: "Total Vendors",
      value: totalVendors,
      icon: Users,
      iconBg: "bg-blue-50",
      iconColor: "text-blue-600",
    },
    {
      title: "Active Vendors",
      value: activeVendors,
      icon: UserCheck,
      iconBg: "bg-green-50",
      iconColor: "text-green-600",
    },
    {
      title: "Total Purchase",
      value: `₹${formatCurrency(totalPurchase)}`,
      icon: IndianRupee,
      iconBg: "bg-purple-50",
      iconColor: "text-purple-600",
    },
    {
      title: "Outstanding",
      value: `₹${formatCurrency(outstanding)}`,
      icon: Wallet,
      iconBg: "bg-orange-50",
      iconColor: "text-orange-600",
    },
  ];

  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {stats.map((stat) => {
        const Icon = stat.icon;

        return (
          <Card
            key={stat.title}
            className="rounded-xl border border-slate-200 bg-white shadow-sm"
          >
            <CardContent className="p-5">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-slate-500">
                    {stat.title}
                  </p>
                  <h2 className="mt-1 text-2xl font-semibold text-slate-900">
                    {stat.value}
                  </h2>
                </div>

                <div
                  className={`flex h-10 w-10 items-center justify-center rounded-lg ${stat.iconBg}`}
                >
                  <Icon size={20} className={stat.iconColor} />
                </div>
              </div>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}