
"use client";

import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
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
import { Textarea } from "@/components/ui/textarea";
import type { BusinessSettings } from "../types";
import Image from "next/image";

const settingsSchema = z.object({
  companyName: z.string().min(1, "Nosaukums ir obligāts."),
  address: z.string().optional(),
  vatNumber: z.string().optional(),
  bankDetails: z.string().optional(),
  phone: z.string().optional(),
  email: z.string().email("Nederīgs e-pasta formāts.").optional().or(z.literal('')),
  logoUrl: z.string().optional(),
  logoFile: z.any().optional(),
});

type SettingsFormValues = z.infer<typeof settingsSchema>;

interface BusinessSettingsFormProps {
  settings: BusinessSettings | null;
  onSave: (data: SettingsFormValues) => void;
  isAdmin: boolean;
}

export function BusinessSettingsForm({ settings, onSave, isAdmin }: BusinessSettingsFormProps) {
  const form = useForm<SettingsFormValues>({
    resolver: zodResolver(settingsSchema),
    defaultValues: settings || {
        companyName: "", address: "", vatNumber: "", bankDetails: "", phone: "", email: "", logoUrl: ""
    },
  });
  
  const logoFile = form.watch('logoFile');

  useEffect(() => {
    form.reset(settings || { companyName: "", address: "", vatNumber: "", bankDetails: "", phone: "", email: "", logoUrl: "" });
  }, [settings, form]);

  return (
    <Card>
      <CardHeader>
        <CardTitle>Uzņēmuma Iestatījumi</CardTitle>
        <CardDescription>Pārvaldiet savu uzņēmuma informāciju, kas parādīsies rēķinos un citos dokumentos.</CardDescription>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSave)} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                 <FormField control={form.control} name="companyName" render={({ field }) => (<FormItem><FormLabel>Uzņēmuma nosaukums</FormLabel><FormControl><Input {...field} disabled={!isAdmin}/></FormControl><FormMessage /></FormItem>)} />
                 <FormField control={form.control} name="vatNumber" render={({ field }) => (<FormItem><FormLabel>PVN numurs</FormLabel><FormControl><Input {...field} disabled={!isAdmin} /></FormControl><FormMessage /></FormItem>)} />
                 <FormField control={form.control} name="phone" render={({ field }) => (<FormItem><FormLabel>Tālrunis</FormLabel><FormControl><Input {...field} disabled={!isAdmin}/></FormControl><FormMessage /></FormItem>)} />
                 <FormField control={form.control} name="email" render={({ field }) => (<FormItem><FormLabel>E-pasts</FormLabel><FormControl><Input {...field} disabled={!isAdmin}/></FormControl><FormMessage /></FormItem>)} />
            </div>
            <FormField control={form.control} name="address" render={({ field }) => (<FormItem><FormLabel>Adrese</FormLabel><FormControl><Textarea {...field} rows={3} disabled={!isAdmin}/></FormControl><FormMessage /></FormItem>)} />
            <FormField control={form.control} name="bankDetails" render={({ field }) => (<FormItem><FormLabel>Bankas rekvizīti</FormLabel><FormControl><Textarea {...field} rows={3} disabled={!isAdmin}/></FormControl><FormMessage /></FormItem>)} />
            
            <FormItem>
              <FormLabel>Logo</FormLabel>
               {(settings?.logoUrl || (logoFile && logoFile[0])) && (
                    <div className="my-2 p-4 border rounded-md bg-muted max-w-xs">
                       <Image 
                        src={logoFile && logoFile[0] ? URL.createObjectURL(logoFile[0]) : settings!.logoUrl!} 
                        alt="Company logo preview" 
                        width={200} height={100}
                        className="object-contain rounded-md" />
                    </div>
                )}
              <FormControl>
                 <Input type="file" accept="image/png, image/jpeg" {...form.register('logoFile')} disabled={!isAdmin} />
              </FormControl>
              <p className="text-xs text-muted-foreground mt-1">Lūdzu, augšupielādējiet PNG vai JPEG failu, lai nodrošinātu saderību ar PDF.</p>
              <FormMessage>{form.formState.errors.logoFile?.message as React.ReactNode}</FormMessage>
            </FormItem>


            {isAdmin && <Button type="submit">Saglabāt iestatījumus</Button>}
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}
