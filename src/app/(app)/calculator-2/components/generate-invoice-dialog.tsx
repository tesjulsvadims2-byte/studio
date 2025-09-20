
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

        const itemsForPdf = quoteItems.map(item => {
            const descriptionString = `Logs (${item.width} x ${item.height}mm)\n` + 
                Object.entries(item.description).map(([key, value]) => `${key}: ${value}`).join('\n') + '\n\n' +
                'Komponentes:\n' +
                (item.priceBreakdown || []).map(pb => `${pb.name}: €${pb.cost.toFixed(2)}`).join('\n');
            
            return {
                description: descriptionString,
                quantity: item.quantity,
                price: item.unitPrice,
            };
        });

        const pdfResult: any = await generateInvoicePdf({
            calculation: {
                items: itemsForPdf,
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
      <DialogContent className="max-w-6xl h-[90vh] flex flex-col">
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
            <div className="grid grid-cols-12 items-center gap-4 border-b pb-2 font-semibold text-sm">
                <div className="col-span-4">PVC konstrukcija</div>
                <div className="col-span-3">Apraksts</div>
                <div className="col-span-1 text-center">Skaits</div>
                <div className="col-span-2 text-right">Cena</div>
                <div className="col-span-2 text-right">Summa</div>
            </div>
            <div className="space-y-4">
            {quoteItems.map(item => {
                const itemRightInputs = (item.divisionConfig?.inputs || []).filter((i: any) => i.position === 'right');
                const itemBottomInputs = (item.divisionConfig?.inputs || []).filter((i: any) => i.position === 'bottom');

                return (
                    <div key={item.id} className="grid grid-cols-12 items-start gap-4 border-b py-4">
                       <div className="col-span-4 relative pb-8">
                          <div className="relative w-full h-full min-h-[300px] flex items-center justify-center">
                            {/* Self-contained preview block */}
                            <div className="relative w-[300px] h-[300px]">
                                {/* Width Indicator */}
                                <div className="absolute top-[-25px] left-1/2 -translate-x-1/2 w-[200px] flex flex-col items-center">
                                    <div className="flex justify-between w-full items-center"><div className="border-l border-t h-2 border-gray-600"></div><div className="flex-grow border-t border-dashed border-gray-600"></div><div className="border-r border-t h-2 border-gray-600"></div></div>
                                    <div className="bg-slate-700 text-white text-xs font-semibold px-2 py-0.5 rounded -mt-0.5">{item.width} mm</div>
                                </div>
                                {/* Height Indicator */}
                                <div className="absolute left-[15px] top-1/2 -translate-y-1/2 h-[250px] flex items-center">
                                    <div className="flex flex-col justify-between h-full items-center"><div className="border-t border-l w-2 border-gray-600"></div><div className="flex-grow border-l border-dashed border-gray-600"></div><div className="border-b border-l w-2 border-gray-600"></div></div>
                                    <div className="bg-slate-700 text-white text-xs font-semibold py-1 px-1 rounded -ml-0.5" style={{ writingMode: 'vertical-rl', transform: 'rotate(180deg)' }}>{item.height} mm</div>
                                </div>
                                {/* Main Image */}
                                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[200px] h-[250px]">
                                    <Image src={item.image} alt="Window" fill style={{ objectFit: 'contain' }} />
                                </div>
                                 {/* Right Side Inputs */}
                                <div className="absolute left-[265px] top-1/2 -translate-y-1/2 h-[250px] flex flex-col justify-around">
                                    {itemRightInputs.map((input: any, index: number) => (
                                        <div key={input.id} className="space-y-1" style={{ position: 'absolute', top: `${(index / (itemRightInputs.length || 1)) * 90 + 5}%` }}>
                                            <Label className="text-xs">{input.label}</Label>
                                            <Input type="number" value={item.sashDimensions[input.id] || 0} readOnly className="w-20 text-center h-8 bg-gray-100 border-gray-300"/>
                                        </div>
                                    ))}
                                </div>
                                {/* Bottom Side Inputs */}
                                <div className="absolute top-[280px] left-1/2 -translate-x-1/2 w-[200px] pt-2 grid" style={{ gridTemplateColumns: `repeat(${itemBottomInputs.length || 1}, 1fr)`}}>
                                    {itemBottomInputs.map((input: any) => (
                                    <div key={input.id} className="space-y-1 text-center">
                                        <Label className="text-xs text-center block">{input.label}</Label>
                                        <Input type="number" value={item.sashDimensions[input.id] || 0} readOnly className="w-20 text-center h-8 mx-auto bg-gray-100 border-gray-300"/>
                                    </div>
                                    ))}
                                </div>
                            </div>
                          </div>
                        </div>
                        <div className="col-span-3 pt-2">
                            <p className="font-semibold">Logs ({item.width} x {item.height}mm)</p>
                            <ul className="text-xs text-muted-foreground list-disc pl-4 mt-1">
                                {Object.entries(item.description).map(([key, value]) => (
                                    <li key={key}>{key}: {value as string}</li>
                                ))}
                            </ul>
                            <div className="py-2 mt-2">
                                <p className="text-xs font-semibold mb-1">Komponentes:</p>
                                <Table>
                                    <TableBody>
                                    {(item.priceBreakdown || []).map((breakdownItem, index) => (
                                        <TableRow key={index} className="border-0">
                                            <TableCell className="text-xs py-1 px-1">{breakdownItem.name}</TableCell>
                                            <TableCell className="text-xs text-right py-1 px-1">€{breakdownItem.cost.toFixed(2)}</TableCell>
                                        </TableRow>
                                    ))}
                                    </TableBody>
                                </Table>
                            </div>
                        </div>
                        <div className="col-span-1 text-center pt-2">{item.quantity}</div>
                        <div className="col-span-2 text-right pt-2">€{item.unitPrice.toFixed(2)}</div>
                        <div className="col-span-2 text-right font-semibold pt-2">€{item.totalPrice.toFixed(2)}</div>
                    </div>
                )})}
            </div>
          </div>

          {/* Totals */}
          <div className="flex justify-end pt-6 border-t">
            <div className="w-full max-w-sm space-y-2">
                <div className="flex justify-between"><span>Summa bez PVN:</span><span>€{subtotal.toFixed(2)}</span></div>
                <div className="flex justify-between"><span>PVN (21%):</span><span>€{vat.toFixed(2)}</span></div>
                <div className="flex justify-between items-center pt-2"><Label htmlFor="discount-invoice">Atlaide (%):</Label><Input id="discount-invoice" type="number" value={discount} onChange={(e) => setDiscount(Number(e.target.value))} className="w-24 h-8"/></div>
                <div className="flex justify-between font-bold text-xl text-primary pt-2"><span>Gala summa:</span><span>€{total.toFixed(2)}</span></div>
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

    