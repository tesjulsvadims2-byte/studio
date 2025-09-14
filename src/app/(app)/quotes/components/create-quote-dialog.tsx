
"use client";

import { useState, useEffect } from "react";
import { useForm, useFieldArray } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { PlusCircle, Trash2 } from "lucide-react";
import type { Customer, Quote } from "@/lib/types";
import { db } from "@/lib/firebase";
import { collection, getDocs } from "firebase/firestore";

const lineItemSchema = z.object({
  description: z.string().min(1, "Описание обязательно."),
  quantity: z.coerce.number().min(1, "Количество должно быть не менее 1."),
  price: z.coerce.number().min(0, "Цена не может быть отрицательной."),
});

const quoteSchema = z.object({
  customerId: z.string().min(1, "Пожалуйста, выберите клиента."),
  items: z.array(lineItemSchema).min(1, "Требуется как минимум одна позиция."),
});

type QuoteFormValues = z.infer<typeof quoteSchema>;

interface CreateQuoteDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onQuoteAdded: (quote: Omit<Quote, 'id' | 'status' | 'createdAt'>) => void;
}

export function CreateQuoteDialog({ open, onOpenChange, onQuoteAdded }: CreateQuoteDialogProps) {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const form = useForm<QuoteFormValues>({
    resolver: zodResolver(quoteSchema),
    defaultValues: {
      customerId: "",
      items: [{ description: "", quantity: 1, price: 0 }],
    },
  });
  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: "items",
  });

  useEffect(() => {
    async function fetchCustomers() {
      const customersCollection = collection(db, "customers");
      const customerSnapshot = await getDocs(customersCollection);
      const customersList = customerSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Customer));
      setCustomers(customersList);
    }
    if (open) {
      fetchCustomers();
    }
  }, [open]);

  const onSubmit = (data: QuoteFormValues) => {
    const selectedCustomer = customers.find(c => c.id === data.customerId);
    if (!selectedCustomer) return;

    const totalAmount = data.items.reduce((sum, item) => sum + item.quantity * item.price, 0);

    onQuoteAdded({
        customerId: selectedCustomer.id,
        customerName: selectedCustomer.name,
        amount: totalAmount,
        items: data.items,
    });
    onOpenChange(false);
    form.reset();
  };

  const handleOpenChange = (isOpen: boolean) => {
    if (!isOpen) {
      form.reset({
        customerId: "",
        items: [{ description: "", quantity: 1, price: 0 }],
      });
    }
    onOpenChange(isOpen);
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="sm:max-w-4xl">
        <DialogHeader>
          <DialogTitle>Создать новое предложение</DialogTitle>
          <DialogDescription>
            Заполните данные ниже, чтобы создать новое предложение.
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <FormField
              control={form.control}
              name="customerId"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Клиент</FormLabel>
                  <Select onValueChange={field.onChange} defaultValue={field.value}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Выберите клиента" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {customers.map(customer => (
                        <SelectItem key={customer.id} value={customer.id}>
                          {customer.name} ({customer.email})
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div>
              <FormLabel>Позиции</FormLabel>
              <div className="space-y-4 mt-2">
                {fields.map((field, index) => (
                  <div key={field.id} className="grid grid-cols-12 gap-2 items-start">
                    <FormField
                      control={form.control}
                      name={`items.${index}.description`}
                      render={({ field }) => (
                        <FormItem className="col-span-6">
                           <FormControl>
                            <Input placeholder="Описание позиции" {...field} />
                           </FormControl>
                           <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name={`items.${index}.quantity`}
                      render={({ field }) => (
                        <FormItem className="col-span-2">
                           <FormControl>
                            <Input type="number" placeholder="Кол-во" {...field} />
                           </FormControl>
                            <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name={`items.${index}.price`}
                      render={({ field }) => (
                        <FormItem className="col-span-3">
                           <FormControl>
                            <Input type="number" placeholder="Цена за ед." {...field} />
                           </FormControl>
                           <FormMessage />
                        </FormItem>
                      )}
                    />
                    <div className="col-span-1">
                      <Button
                        type="button"
                        variant="destructive"
                        size="icon"
                        onClick={() => remove(index)}
                        disabled={fields.length === 1}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="mt-4"
                onClick={() => append({ description: "", quantity: 1, price: 0 })}
              >
                <PlusCircle className="mr-2 h-4 w-4" />
                Добавить позицию
              </Button>
            </div>

            <DialogFooter>
                <Button type="button" variant="ghost" onClick={() => handleOpenChange(false)}>Отмена</Button>
                <Button type="submit">Создать предложение</Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}

    