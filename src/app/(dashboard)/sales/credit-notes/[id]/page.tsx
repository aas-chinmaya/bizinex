import { CreditNoteView } from "@/modules/sales/credit-notes/components/view/credit-note-view";

interface PageProps {
  params: Promise<{ id: string }>;
}

export default async function CreditNoteDetailPage({ params }: PageProps) {
  const { id } = await params;

  return <CreditNoteView id={id} />;
}