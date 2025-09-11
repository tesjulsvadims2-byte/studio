"use client";

import { useState } from 'react';
import { DataTable } from "@/components/shared/data-table";
import { Button } from '@/components/ui/button';
import { GenerateQuoteDialog } from './generate-quote-dialog';
import { PlusCircle, Wand2 } from 'lucide-react';
import type { Quote } from "@/lib/types";
import { columns } from "./columns";

interface QuoteClientProps {
  data: Quote[];
}

export const QuoteClient: React.FC<QuoteClientProps> = ({ data }) => {
    const [isDialogOpen, setDialogOpen] = useState(false);
  return (
    <>
    <GenerateQuoteDialog open={isDialogOpen} onOpenChange={setDialogOpen} />
    <div className="flex justify-end gap-2 mb-4">
        <Button>
            <PlusCircle className="mr-2 h-4 w-4" />
            Create Quote
        </Button>
        <Button variant="secondary" onClick={() => setDialogOpen(true)}>
            <Wand2 className="mr-2 h-4 w-4" />
            Generate with AI
        </Button>
    </div>
    <DataTable 
      columns={columns} 
      data={data} 
      title="Quotes"
      searchKey="customerName"
      placeholder="Search by customer name..."
    />
    </>
  )
};
