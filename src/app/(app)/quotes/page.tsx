import { quotes } from "@/lib/data";
import { PageHeader } from "@/components/shared/page-header";
import { QuoteClient } from "./components/client";

export default function QuotesPage() {
  const data = quotes;

  return (
    <div>
      <PageHeader title="Quotes" description="Create and manage quotes for your customers." />
      <QuoteClient data={data} />
    </div>
  );
}
