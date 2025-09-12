"use client";

import { useState, useCallback } from "react";
import { useDropzone } from "react-dropzone";
import { PageHeader } from "@/components/shared/page-header";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { UploadCloud, Loader2, FileText, CheckCircle, AlertTriangle, UserPlus, FilePlus } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { parseQuotePdf, ParseQuotePdfOutput } from "@/ai/flows/ai-quote-pdf-parser";
import { useToast } from "@/hooks/use-toast";
import Link from "next/link";


export default function UploadQuotePage() {
  const [file, setFile] = useState<File | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<ParseQuotePdfOutput | null>(null);
  const { toast } = useToast();

  const onDrop = useCallback((acceptedFiles: File[]) => {
    if (acceptedFiles.length > 0) {
      const acceptedFile = acceptedFiles[0];
      if (acceptedFile.type === "application/pdf") {
        setFile(acceptedFile);
        setError(null);
        setResult(null);
      } else {
        setError("Неверный тип файла. Пожалуйста, загрузите PDF.");
        toast({
            variant: "destructive",
            title: "Неверный тип файла",
            description: "Пожалуйста, загрузите PDF-файл.",
        });
      }
    }
  }, [toast]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { "application/pdf": [".pdf"] },
    multiple: false,
  });

  const handleProcessQuote = async () => {
    if (!file) {
      setError("Пожалуйста, сначала выберите файл.");
      return;
    }
    setIsLoading(true);
    setError(null);
    setResult(null);

    try {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = async () => {
        const pdfDataUri = reader.result as string;
        try {
            const parsedResult = await parseQuotePdf({ pdfDataUri });
            setResult(parsedResult);
            toast({
                title: "Предложение успешно обработано",
                description: `Предложение ${parsedResult.quoteId} было создано.`,
            });
        } catch (e) {
            console.error(e);
            setError("AI не смог обработать предложение. PDF может быть в неподдерживаемом формате или отсутствовать ключевая информация. Пожалуйста, попробуйте другой файл.");
        } finally {
            setIsLoading(false);
        }
      };
      reader.onerror = (error) => {
        console.error("Ошибка чтения файла:", error);
        setError("Не удалось прочитать файл. Пожалуйста, попробуйте еще раз.");
        setIsLoading(false);
      }
    } catch (e) {
      console.error(e);
      setError("Произошла непредвиденная ошибка. Пожалуйста, попробуйте еще раз.");
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader title="Загрузить предложение" description="Загрузите PDF-файл с предложением, чтобы AI извлек данные и создал новую запись." />
      
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-1 space-y-6">
            <Card>
                <CardHeader>
                    <CardTitle>Загрузить PDF</CardTitle>
                    <CardDescription>Перетащите PDF-файл сюда или нажмите для выбора.</CardDescription>
                </CardHeader>
                <CardContent>
                    <div
                        {...getRootProps()}
                        className={`p-10 border-2 border-dashed rounded-lg text-center cursor-pointer transition-colors ${
                        isDragActive ? "border-primary bg-primary/10" : "border-border hover:border-primary/50"
                        }`}
                    >
                        <input {...getInputProps()} />
                        <div className="flex flex-col items-center gap-2 text-muted-foreground">
                            <UploadCloud className="w-10 h-10" />
                            {isDragActive ? (
                                <p>Перетащите файл сюда...</p>
                            ) : (
                                <p>Перетащите PDF сюда или нажмите для выбора</p>
                            )}
                        </div>
                    </div>
                    {file && (
                        <div className="mt-4 flex items-center justify-between p-3 bg-secondary rounded-lg">
                            <div className="flex items-center gap-3">
                                <FileText className="w-6 h-6 text-primary" />
                                <span className="font-medium text-sm">{file.name}</span>
                            </div>
                            <Button variant="ghost" size="sm" onClick={() => { setFile(null); setResult(null); }}>Удалить</Button>
                        </div>
                    )}
                    <Button onClick={handleProcessQuote} disabled={!file || isLoading} className="w-full mt-4">
                        {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                        {isLoading ? "Обработка..." : "Обработать предложение"}
                    </Button>
                    {error && (
                        <div className="mt-4 flex items-center gap-2 text-sm text-destructive">
                            <AlertTriangle className="w-4 h-4" />
                            <span>{error}</span>
                        </div>
                    )}
                </CardContent>
            </Card>
        </div>

        <div className="lg:col-span-2">
          <Card>
            <CardHeader>
                <CardTitle>Извлеченная информация</CardTitle>
                <CardDescription>Проверьте информацию, извлеченную AI. Будут созданы новый клиент и предложение.</CardDescription>
            </CardHeader>
            <CardContent>
              {!result && !isLoading && (
                 <div className="flex flex-col items-center justify-center h-96 text-center text-muted-foreground">
                    <FileText className="w-12 h-12 mb-4" />
                    <p className="font-semibold">Загрузите предложение, чтобы увидеть извлеченные данные здесь.</p>
                </div>
              )}
              {isLoading && (
                 <div className="flex flex-col items-center justify-center h-96 text-center text-muted-foreground">
                    <Loader2 className="w-12 h-12 mb-4 animate-spin text-primary" />
                    <p className="font-semibold">AI анализирует ваш документ...</p>
                    <p className="text-sm">Это может занять некоторое время.</p>
                </div>
              )}
              {result && (
                <div className="space-y-6">
                    <div className="p-4 border rounded-lg bg-secondary/50">
                        <h3 className="font-semibold mb-4 text-lg">Данные клиента</h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                            <div><strong>Имя:</strong> {result.parsedQuote.customerName}</div>
                            <div><strong>Email:</strong> {result.parsedQuote.customerEmail || 'N/A'}</div>
                            <div className="md:col-span-2"><strong>Адрес:</strong> {result.parsedQuote.customerAddress || 'N/A'}</div>
                        </div>
                    </div>
                     <div className="p-4 border rounded-lg">
                        <h3 className="font-semibold mb-4 text-lg">Данные предложения</h3>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm mb-4">
                            <div><strong>ID Предложения:</strong> {result.parsedQuote.quoteId}</div>
                            <div><strong>Дата:</strong> {new Date(result.parsedQuote.date).toLocaleDateString()}</div>
                            <div><strong>Статус:</strong> <Badge variant="secondary" className="bg-yellow-100 text-yellow-700">В ожидании</Badge></div>
                        </div>
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Описание</TableHead>
                                    <TableHead className="text-center">Количество</TableHead>
                                    <TableHead className="text-right">Цена за ед.</TableHead>
                                    <TableHead className="text-right">Итого</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {result.parsedQuote.items.map((item, index) => (
                                    <TableRow key={index}>
                                        <TableCell>{item.description}</TableCell>
                                        <TableCell className="text-center">{item.quantity}</TableCell>
                                        <TableCell className="text-right">€{new Intl.NumberFormat('ru-RU').format(item.price)}</TableCell>
                                        <TableCell className="text-right">€{new Intl.NumberFormat('ru-RU').format(item.total)}</TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                         <div className="mt-4 flex justify-end items-center">
                            <div className="text-right">
                                <p className="text-muted-foreground">Общая сумма</p>
                                <p className="text-2xl font-bold">€{new Intl.NumberFormat('ru-RU').format(result.parsedQuote.totalAmount)}</p>
                            </div>
                        </div>
                    </div>
                    <div className="flex items-center p-4 rounded-lg bg-green-50 border border-green-200 text-green-800">
                        <CheckCircle className="w-6 h-6 mr-3 shrink-0" />
                        <div className="flex-grow">
                            <h4 className="font-semibold">Выполненные действия</h4>
                            <ul className="list-disc list-inside text-sm space-y-1 mt-1">
                                {result.isNewCustomer ? (
                                    <li>Создан новый профиль клиента для <span className="font-semibold">{result.parsedQuote.customerName}</span>.</li>
                                ) : (
                                    <li>Предложение связано с существующим клиентом <span className="font-semibold">{result.parsedQuote.customerName}</span>.</li>
                                )}
                                <li>Создан черновик нового предложения (<span className="font-semibold">{result.quoteId}</span>) со статусом 'В ожидании'.</li>
                            </ul>
                        </div>
                        <div className="flex flex-col gap-2 ml-4">
                           <Button asChild size="sm">
                                <Link href={`/customers/${result.customerId}`}><UserPlus className="mr-2"/>Просмотр клиента</Link>
                           </Button>
                           <Button asChild size="sm" variant="secondary">
                                <Link href="/quotes"><FilePlus className="mr-2"/>Просмотр предложения</Link>
                           </Button>
                        </div>
                    </div>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
