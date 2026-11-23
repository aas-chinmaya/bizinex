"use client";

import Link from "next/link";
import { ui } from "../../utils/ui";
import PurchaseEditor from "./PurchaseEditor";

/** Create a purchase entry manually or with Excel import. */
export default function PurchaseEntry() {
  return (
    <div className="mx-auto max-w-[1600px]">
      <header className="mb-6 flex flex-wrap items-start justify-between gap-4">
        <div>
          <h2 className={ui.pageTitle}>New purchase entry</h2>
          <p className={ui.pageSub}>
            Add the invoice, then the items you received. The SKU is generated for each item when you save.
          </p>
        </div>
        <Link href="/purchase/manage" className={ui.btn}>
          View purchases
        </Link>
      </header>
      <PurchaseEditor />
    </div>
  );
}
