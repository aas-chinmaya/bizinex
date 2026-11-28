"use client";

import { useRouter } from "next/navigation";
import { CreditNoteForm } from "./credit-note-form";

export default function CreditNoteCreatePage() {
  const router = useRouter();

  return (
    <CreditNoteForm
      mode="create"
      onSuccess={() => {
        router.push("/sales/credit-notes");
      }}
      onCancel={() => router.push("/sales/credit-notes")}
    />
  );
}
