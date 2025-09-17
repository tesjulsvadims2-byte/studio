

"use client";

import { useEffect } from "react";
import { useForm, Controller } from "react-hook-form";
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
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import type { Profile } from "../types";
import Image from "next/image";

const profileSchema = z.object({
    name: z.string().min(3, "Nosaukumam jābūt vismaz 3 simbolus garam."),
    basePricePerM2: z.coerce.number().positive("Cenai jābūt pozitīvam skaitlim."),
    uw: z.coerce.number(),
    depth: z.coerce.number(),
    description: z.string().optional(),
    active: z.boolean().default(true),
    imageFile: z.any().optional(),
    chambers: z.coerce.number().optional(),
    seals: z.coerce.number().optional(),
    fittings: z.string().optional(),
    imageUrl: z.string().optional(),
});

const glassPackageSchema = z.object({
    name: z.string().min(3, "Nosaukumam jābūt vismaz 3 simbolus garam."),
    description: z.string().optional(),
    price: z.coerce.number().min(0, "Cena nevar būt negatīva."),
    imageFile: z.any().optional(),
    imageUrl: z.string().optional(),
});

const accessorySchema = z.object({
    name: z.string().min(3, "Nosaukumam jābūt vismaz 3 simbolus garam."),
    pricePerUnit: z.coerce.number().positive("Cenai jābūt pozitīvam skaitlim."),
    unit: z.enum(['m', 'gab', 'job']),
    notes: z.string().optional(),
    vatExempt: z.boolean().default(false),
    active: z.boolean().default(true),
});

const colorSchema = z.object({
    name: z.string().min(2, "Nosaukumam jābūt vismaz 2 simbolus garam."),
    price: z.coerce.number().min(0, "Cena nevar būt negatīva."),
    colorCode: z.string().regex(/^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$/, "Ievadiet derīgu HEX krāsas kodu (piem., #FFFFFF)."),
    applicability: z.enum(['Exterior', 'Interior', 'Both']),
    imageFile: z.any().optional(),
    imageUrl: z.string().optional(),
});


const getValidationSchema = (type: string | null) => {
    switch (type) {
        case 'profile': return profileSchema;
        case 'glassPackage': return glassPackageSchema;
        case 'accessory': return accessorySchema;
        case 'color': return colorSchema;
        default: return z.object({});
    }
};

interface CrudDialogProps {
  dialogState: { isOpen: boolean; type: 'profile' | 'glassPackage' | 'accessory' | 'color' | null; data: any | null; };
  onClose: () => void;
  onSave: (type: string, data: any) => void;
  profiles: Profile[];
}

export function CrudDialog({ dialogState, onClose, onSave, profiles }: CrudDialogProps) {
  const { isOpen, type, data } = dialogState;
  const isEditing = !!data;

  const form = useForm({
    resolver: zodResolver(getValidationSchema(type)),
    defaultValues: data || {},
  });

  const imageFile = form.watch('imageFile');

  useEffect(() => {
    if (isOpen) {
        if (data) {
             form.reset(data);
        } else {
            form.reset(
                type === 'profile' ? { name: '', basePricePerM2: 0, uw: 0, depth: 0, description: '', active: true, imageUrl: '', chambers: 0, seals: 0, fittings: '' } :
                type === 'glassPackage' ? { name: '', description: '', price: 0, imageUrl: '' } :
                type === 'accessory' ? { name: '', pricePerUnit: 0, unit: 'gab', notes: '', active: true, vatExempt: false } :
                type === 'color' ? { name: '', price: 0, colorCode: '#FFFFFF', imageUrl: '', applicability: 'Both' } :
                {}
            );
        }
    }
  }, [data, type, form, isOpen]);
  
  const onSubmit = (formData: any) => {
    // If it's a new item (not editing), pass the pure form data.
    // If it's an existing item, merge the form data with the original data to preserve the ID.
    const dataToSave = isEditing ? { ...data, ...formData } : formData;
    onSave(type!, dataToSave);
  };
  
  if (!isOpen || !type) return null;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-xl">
        <DialogHeader>
          <DialogTitle>{isEditing ? 'Rediģēt' : 'Pievienot jaunu'} {type}</DialogTitle>
          <DialogDescription>
            Aizpildiet informāciju zemāk.
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            {type === 'profile' && (
              <>
                <FormField name="name" control={form.control} render={({ field }) => (<FormItem><FormLabel>Nosaukums</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>)} />
                
                <div className="grid grid-cols-2 gap-4">
                  <FormField name="basePricePerM2" control={form.control} render={({ field }) => (<FormItem><FormLabel>Cena (€/m²)</FormLabel><FormControl><Input type="number" step="0.01" {...field} /></FormControl><FormMessage /></FormItem>)} />
                  <FormField name="uw" control={form.control} render={({ field }) => (<FormItem><FormLabel>Uw (W/m²K)</FormLabel><FormControl><Input type="number" step="0.01" {...field} /></FormControl><FormMessage /></FormItem>)} />
                  <FormField name="depth" control={form.control} render={({ field }) => (<FormItem><FormLabel>Dziļums (mm)</FormLabel><FormControl><Input type="number" {...field} /></FormControl><FormMessage /></FormItem>)} />
                   <FormField name="chambers" control={form.control} render={({ field }) => (<FormItem><FormLabel>Kameru skaits</FormLabel><FormControl><Input type="number" {...field} /></FormControl><FormMessage /></FormItem>)} />
                  <FormField name="seals" control={form.control} render={({ field }) => (<FormItem><FormLabel>Blīvējumu skaits</FormLabel><FormControl><Input type="number" {...field} /></FormControl><FormMessage /></FormItem>)} />
                  <FormField name="fittings" control={form.control} render={({ field }) => (<FormItem><FormLabel>Furnitūra</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>)} />
                </div>
                <FormField name="description" control={form.control} render={({ field }) => (<FormItem><FormLabel>Apraksts</FormLabel><FormControl><Textarea {...field} /></FormControl><FormMessage /></FormItem>)} />
                
                 <FormItem>
                  <FormLabel>Attēls</FormLabel>
                   {(data?.imageUrl || (imageFile && imageFile[0])) && (
                        <div className="my-2">
                           <Image 
                            src={imageFile && imageFile[0] ? URL.createObjectURL(imageFile[0]) : data.imageUrl} 
                            alt="Profile preview" 
                            width={100} height={100} 
                            className="object-contain rounded-md border" />
                        </div>
                    )}
                  <FormControl>
                     <Input type="file" accept="image/*" {...form.register('imageFile')} />
                  </FormControl>
                  <FormMessage>{form.formState.errors.imageFile?.message as React.ReactNode}</FormMessage>
                </FormItem>

                <FormField name="active" control={form.control} render={({ field }) => (<FormItem className="flex flex-row items-center justify-between rounded-lg border p-3 shadow-sm"><div className="space-y-0.5"><FormLabel>Aktīvs</FormLabel></div><FormControl><Switch checked={field.value} onCheckedChange={field.onChange} /></FormControl></FormItem>)} />
              </>
            )}
            {type === 'glassPackage' && (
              <>
                <FormField name="name" control={form.control} render={({ field }) => (<FormItem><FormLabel>Nosaukums</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>)} />
                <FormField name="description" control={form.control} render={({ field }) => (<FormItem><FormLabel>Apraksts</FormLabel><FormControl><Textarea {...field} /></FormControl><FormMessage /></FormItem>)} />
                <FormField name="price" control={form.control} render={({ field }) => (<FormItem><FormLabel>Cena (€/m²)</FormLabel><FormControl><Input type="number" step="0.01" {...field} /></FormControl><FormMessage /></FormItem>)} />

                <FormItem>
                  <FormLabel>Attēls</FormLabel>
                   {(data?.imageUrl || (imageFile && imageFile[0])) && (
                        <div className="my-2">
                           <Image 
                            src={imageFile && imageFile[0] ? URL.createObjectURL(imageFile[0]) : data.imageUrl} 
                            alt="Glass package preview" 
                            width={100} height={100} 
                            className="object-contain rounded-md border" />
                        </div>
                    )}
                  <FormControl>
                     <Input type="file" accept="image/*" {...form.register('imageFile')} />
                  </FormControl>
                  <FormMessage>{form.formState.errors.imageFile?.message as React.ReactNode}</FormMessage>
                </FormItem>
              </>
            )}
            {type === 'accessory' && (
              <>
                <FormField name="name" control={form.control} render={({ field }) => (<FormItem><FormLabel>Nosaukums</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>)} />
                <div className="grid grid-cols-2 gap-4">
                    <FormField name="pricePerUnit" control={form.control} render={({ field }) => (<FormItem><FormLabel>Cena par vienību (€)</FormLabel><FormControl><Input type="number" step="0.01" {...field} /></FormControl><FormMessage /></FormItem>)} />
                    <FormField name="unit" control={form.control} render={({ field }) => (<FormItem><FormLabel>Mērvienība</FormLabel><Select onValueChange={field.onChange} defaultValue={field.value}><FormControl><SelectTrigger><SelectValue/></SelectTrigger></FormControl><SelectContent><SelectItem value="m">m</SelectItem><SelectItem value="gab">gab</SelectItem><SelectItem value="job">job</SelectItem></SelectContent></Select><FormMessage /></FormItem>)} />
                </div>
                <FormField name="notes" control={form.control} render={({ field }) => (<FormItem><FormLabel>Piezīmes</FormLabel><FormControl><Textarea {...field} /></FormControl><FormMessage /></FormItem>)} />
                <div className="flex gap-4">
                    <FormField name="active" control={form.control} render={({ field }) => (<FormItem className="flex flex-row items-center justify-between rounded-lg border p-3 shadow-sm flex-1"><div className="space-y-0.5"><FormLabel>Aktīvs</FormLabel></div><FormControl><Switch checked={field.value} onCheckedChange={field.onChange} /></FormControl></FormItem>)} />
                    <FormField name="vatExempt" control={form.control} render={({ field }) => (<FormItem className="flex flex-row items-center justify-between rounded-lg border p-3 shadow-sm flex-1"><div className="space-y-0.5"><FormLabel>Atbrīvots no PVN</FormLabel></div><FormControl><Switch checked={field.value} onCheckedChange={field.onChange} /></FormControl></FormItem>)} />
                </div>
              </>
            )}
             {type === 'color' && (
              <>
                <FormField name="name" control={form.control} render={({ field }) => (<FormItem><FormLabel>Nosaukums</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>)} />
                <div className="grid grid-cols-2 gap-4">
                  <FormField name="price" control={form.control} render={({ field }) => (<FormItem><FormLabel>Cena (€/m²)</FormLabel><FormControl><Input type="number" step="0.01" {...field} /></FormControl><FormMessage /></FormItem>)} />
                  <FormField name="colorCode" control={form.control} render={({ field }) => (<FormItem><FormLabel>Krāsas kods (HEX)</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>)} />
                </div>
                 <FormField
                  control={form.control}
                  name="applicability"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Pielietojums</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Izvēlieties pielietojumu" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="Both">Abām pusēm</SelectItem>
                          <SelectItem value="Exterior">Ārpusei</SelectItem>
                          <SelectItem value="Interior">Iekšpusei</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                 <FormItem>
                  <FormLabel>Attēls</FormLabel>
                   {(data?.imageUrl || (imageFile && imageFile[0])) && (
                        <div className="my-2">
                           <Image 
                            src={imageFile && imageFile[0] ? URL.createObjectURL(imageFile[0]) : data.imageUrl} 
                            alt="Color preview" 
                            width={100} height={100} 
                            className="object-cover rounded-md border" />
                        </div>
                    )}
                  <FormControl>
                     <Input type="file" accept="image/*" {...form.register('imageFile')} />
                  </FormControl>
                  <FormMessage>{form.formState.errors.imageFile?.message as React.ReactNode}</FormMessage>
                </FormItem>
              </>
            )}
            <DialogFooter>
              <Button type="button" variant="ghost" onClick={onClose}>Atcelt</Button>
              <Button type="submit">Saglabāt</Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}

    
