import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import AddCustomers from "@/modules/customers/components/addCustomers";

export default function Page() {
  return (
    <div className="space-y-6">
      <Link
        href="/customers/all-customers"
        className="inline-flex h-11 items-center gap-2 rounded-lg px-5 font-medium text-gray-900 transition-all duration-200  focus:outline-none focus:ring-2 focus:ring-primary/30"
      >
        <ArrowLeft size={16} aria-hidden="true" />
        Back to all customers
      </Link>

      <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-3xl font-bold">Add Customer</h1>
          <p className="text-gray-500">Create a new customer profile.</p>
        </div>
      </div>

      <AddCustomers />
    </div>
  );
}
