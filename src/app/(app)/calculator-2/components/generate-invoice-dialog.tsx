
"use client";

import { useState, useMemo, useEffect } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { useToast } from '@/hooks/use-toast';
import { useBusinessSettings } from '@/hooks/use-business-settings';
import type { Customer, QuoteItem } from '@/lib/types';
import Image from 'next/image';
import { Loader2, Download } from 'lucide-react';
import { getFunctions, httpsCallable } from 'firebase/functions';
import { addDoc, collection, doc, serverTimestamp, setDoc } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import { ChevronDown } from 'lucide-react';

interface GenerateInvoiceDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  quoteItems: QuoteItem[];
  customer: Customer | null;
  initialDiscount: number;
}

export function GenerateInvoiceDialog({
  open,
  onOpenChange,
  quoteItems,
  customer,
  initialDiscount,
}: GenerateInvoiceDialogProps) {
  const { toast } = useToast();
  const { settings: businessSettings, loading: settingsLoading } = useBusinessSettings();
  const [discount, setDiscount] = useState(initialDiscount);
  const [isGenerating, setIsGenerating] = useState(false);

  useEffect(() => {
    setDiscount(initialDiscount);
  }, [initialDiscount]);

  const { subtotal, vat, total } = useMemo(() => {
    const sub = quoteItems.reduce((sum, item) => sum + (item.totalPrice || 0), 0);
    const vatAmount = sub * 0.21;
    const totalWithVat = sub + vatAmount;
    const finalTotal = totalWithVat - (totalWithVat * (discount / 100));
    return { subtotal: sub, vat: vatAmount, total: finalTotal };
  }, [quoteItems, discount]);

  const handleGenerate = async () => {
    if (!customer || !businessSettings) {
        toast({ variant: "destructive", title: "Kļūda", description: "Klienta vai uzņēmuma dati nav pilnībā ielādēti." });
        return;
    }
    setIsGenerating(true);

    const invoiceNumber = `INV-${Date.now()}`;
    const invoiceData = {
        quoteId: 'N/A', // Will be linked if quote is saved
        customerId: customer.id,
        businessSettingsSnapshot: businessSettings,
        customerSnapshot: customer,
        quoteItems,
        discount,
        vatRate: 0.21,
        subtotal,
        total,
        invoiceNumber,
        createdAt: serverTimestamp(),
        pdfUrl: null,
    };

    try {
        // 1. Generate PDF
        toast({ title: "Ģenerēju rēķina PDF..."});
        const functions = getFunctions();
        const generateInvoicePdf = httpsCallable(functions, 'generateInvoice');
        const pdfResult: any = await generateInvoicePdf({
            calculation: {
                items: quoteItems.map(item => ({
                    description: Object.entries(item.description).map(([key, value]) => `${key}: ${value}`).join('\n'),
                    quantity: item.quantity,
                    price: item.unitPrice,
                })),
                totalWithVat: total,
                subtotal: subtotal,
                vat: vat,
                vatPercent: 21,
                currency: 'EUR',
            },
            customerName: customer.name,
            customerEmail: customer.email,
        });

        if (!pdfResult.data.invoiceUrl) {
            throw new Error("PDF URL nav saņemts no funkcijas.");
        }
        
        // 2. Save invoice to Firestore
        toast({ title: "Saglabāju rēķinu datubāzē..." });
        const invoiceRef = await addDoc(collection(db, "invoices"), {
            ...invoiceData,
            pdfUrl: pdfResult.data.invoiceUrl,
            invoiceNumber: pdfResult.data.invoiceId, // Use ID from function
        });
        
        toast({ title: "Rēķins izveidots!", description: `Rēķins ${pdfResult.data.invoiceId} ir veiksmīgi saglabāts.`});
        
        // 3. Open PDF
        window.open(pdfResult.data.invoiceUrl, '_blank');
        onOpenChange(false);

    } catch (error) {
        console.error("Invoice generation failed:", error);
        toast({ variant: 'destructive', title: "Rēķina izveide neizdevās", description: "Lūdzu, mēģiniet vēlreiz."});
    } finally {
        setIsGenerating(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl h-[90vh] flex flex-col">
        <DialogHeader>
          <DialogTitle>Rēķins</DialogTitle>
          <DialogDescription>
            Rēķina priekšskatījums. Pārbaudiet datus pirms apstiprināšanas.
          </DialogDescription>
        </DialogHeader>
        <div className="flex-1 overflow-y-auto p-2 pr-4 space-y-6">
          {/* Header */}
          <div className="flex justify-between items-start pb-6 border-b">
            <div>
              {businessSettings?.logoUrl && (
                <Image src={businessSettings.logoUrl} alt="Company Logo" width={150} height={75} className="object-contain mb-4" />
              )}
              <h3 className="font-bold">{businessSettings?.companyName || 'Ielādē...'}</h3>
              <p className="text-sm text-muted-foreground whitespace-pre-wrap">{businessSettings?.address}</p>
              <p className="text-sm text-muted-foreground">PVN: {businessSettings?.vatNumber}</p>
              <p className="text-sm text-muted-foreground">Tālr: {businessSettings?.phone}</p>
              <p className="text-sm text-muted-foreground">E-pasts: {businessSettings?.email}</p>
            </div>
            <div className="text-right">
              <h2 className="text-2xl font-bold mb-2">RĒĶINS</h2>
              <p className="text-sm"><span className="font-semibold text-muted-foreground">Nr:</span> <span className="font-mono">INV-{Date.now()}</span></p>
              <p className="text-sm"><span className="font-semibold text-muted-foreground">Datums:</span> {new Date().toLocaleDateString('lv-LV')}</p>
              <div className="mt-4 text-left">
                <p className="text-sm font-semibold text-muted-foreground">Bankas Rekvizīti:</p>
                <p className="text-sm text-muted-foreground whitespace-pre-wrap">{businessSettings?.bankDetails}</p>
              </div>
            </div>
          </div>

          {/* Customer Info */}
          <div className="pb-6 border-b">
             <h3 className="text-sm font-semibold text-muted-foreground mb-2">PIRCĒJS:</h3>
             <p className="font-bold">{customer?.name}</p>
             <p className="text-sm text-muted-foreground">{customer?.address}</p>
             <p className="text-sm text-muted-foreground">{customer?.phone}</p>
             <p className="text-sm text-muted-foreground">{customer?.email}</p>
             <p className="text-sm text-muted-foreground">Klienta ID: {customer?.id}</p>
          </div>

          {/* Items Table */}
          <div>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-[50%]">Apraksts</TableHead>
                  <TableHead className="text-center">Skaits</TableHead>
                  <TableHead className="text-right">Cena</TableHead>
                  <TableHead className="text-right">Summa</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {quoteItems.map(item => (
                  <TableRow key={item.id}>
                    <TableCell>
                      <div className="flex gap-4 items-start">
                        <Image src={item.image} alt="Produkta attēls" width={50} height={50} className="rounded-md object-cover" />
                        <div>
                          <p className="font-medium">Logs ({item.width} x {item.height}mm)</p>
                          <ul className="text-xs text-muted-foreground list-disc pl-4">
                            {Object.entries(item.description).map(([key, value]) => (
                                <li key={key}>{key}: {value as string}</li>
                            ))}
                          </ul>
                          <Collapsible>
                            <CollapsibleTrigger asChild>
                               <Button variant="link" className="p-0 h-auto text-xs mt-2">
                                    Skatīt komponentes <ChevronDown className="ml-1 h-3 w-3" />
                                </Button>
                            </CollapsibleTrigger>
                            <CollapsibleContent className="py-2 px-4 bg-slate-50 rounded-md mt-1">
                                <Table>
                                    <TableHeader><TableRow><TableHead>Komponents</TableHead><TableHead className="text-right">Cena</TableHead></TableRow></TableHeader>
                                    <TableBody>
                                    {(item.priceBreakdown || []).map((breakdownItem, index) => (
                                        <TableRow key={index}>
                                            <TableCell className="text-xs">{breakdownItem.name}</TableCell>
                                            <TableCell className="text-xs text-right">€{breakdownItem.cost.toFixed(2)}</TableCell>
                                        </TableRow>
                                    ))}
                                    </TableBody>
                                </Table>
                            </CollapsibleContent>
                          </Collapsible>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className="text-center">{item.quantity}</TableCell>
                    <TableCell className="text-right">€{item.unitPrice.toFixed(2)}</TableCell>
                    <TableCell className="text-right font-semibold">€{item.totalPrice.toFixed(2)}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>

          {/* Totals */}
          <div className="flex justify-end pt-6 border-t">
            <div className="w-full max-w-sm space-y-2">
                <div className="flex justify-between"><span>Summa bez PVN:</span><span>€{subtotal.toFixed(2)}</span></div>
                <div className="flex justify-between"><span>PVN (21%):</span><span>€{vat.toFixed(2)}</span></div>
                <div className="flex justify-between items-center pt-2"><Label htmlFor="discount-invoice">Atlaide (%):</Label><Input id="discount-invoice" type="number" value={discount} onChange={(e) => setDiscount(Number(e.target.value))} className="w-24 h-8"/></div>
                <div className="flex justify-between font-bold text-xl text-primary pt-2"><span>Galvenā summa:</span><span>€{total.toFixed(2)}</span></div>
            </div>
          </div>
           {/* Footer */}
           <div className="text-xs text-muted-foreground pt-6 border-t">
            <p className="font-bold">Apmaksas nosacījumi:</p>
            <p>Maksājums veicams 14 dienu laikā no rēķina izrakstīšanas datuma. Paldies par sadarbību!</p>
           </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>Atcelt</Button>
          <Button onClick={handleGenerate} disabled={isGenerating}>
            {isGenerating ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Download className="mr-2 h-4 w-4" />}
            Apstiprināt un lejupielādēt
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
