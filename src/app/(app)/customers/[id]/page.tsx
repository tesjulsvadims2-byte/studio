
import { db } from "@/lib/firebase";
import { collection, doc, getDoc, getDocs, query, where, Timestamp, DocumentReference } from "firebase/firestore";
import type { Customer, Quote, Project } from "@/lib/types";
import { notFound } from "next/navigation";
import { PageHeader } from "@/components/shared/page-header";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Mail, Phone, MapPin, Briefcase, FileWarning } from 'lucide-react';

// Helper function to get status badge styles
const getStatusBadge = (status: string) => {
  switch (status.toLowerCase()) {
    case 'active':
      return "bg-green-100 text-green-700";
    case 'lead':
      return "bg-yellow-100 text-yellow-700";
    case 'closed':
      return "bg-red-100 text-red-700";
    case 'completed':
        return "bg-green-500/20 text-green-700 border-green-500/20";
    case 'in progress':
        return "bg-blue-500/20 text-blue-700 border-blue-500/20";
    case 'accepted':
        return "bg-green-500/20 text-green-700 border-green-500/20";
    case 'sent':
        return "bg-blue-500/20 text-blue-700 border-blue-500/20";
    case 'pending':
        return "bg-yellow-100 text-yellow-700";
    default:
      return "bg-gray-100 text-gray-700";
  }
};

const getStatusText = (status: string) => {
    switch (status.toLowerCase()) {
        case 'active': return 'Активный';
        case 'lead': return 'Лид';
        case 'closed': return 'Закрыт';
        case 'completed': return 'Завершено';
        case 'in progress': return 'В процессе';
        case 'accepted': return 'Принято';
        case 'sent': return 'Отправлено';
        case 'pending': return 'В ожидании';
        case 'draft': return 'Черновик';
        case 'rejected': return 'Отклонено';
        default: return status;
    }
}

async function getCustomer(id: string): Promise<Customer | null> {
    const customerDocRef = doc(db, "customers", id);
    const customerDoc = await getDoc(customerDocRef);
    if (customerDoc.exists()) {
        const data = customerDoc.data();
        const interactionHistory = (data.interactionHistory || []).map((item: any) => {
            const date = item.date instanceof Timestamp ? item.date.toDate().toISOString() : item.date;
            return { ...item, date };
        });
        return { id: customerDoc.id, ...data, interactionHistory } as Customer;
    }
    return null;
}

async function getCustomerQuotes(customerId: string): Promise<Quote[]> {
    const customerRef = doc(db, "customers", customerId);
    const quotesRef = collection(db, "quotes");
    const q = query(quotesRef, where("customerId", "==", customerRef));
    const querySnapshot = await getDocs(q);
    return querySnapshot.docs.map(doc => {
        const data = doc.data();
        const createdAt = data.createdAt instanceof Timestamp ? data.createdAt.toDate().toISOString() : data.createdAt;
        const customerIdVal = data.customerId instanceof DocumentReference ? data.customerId.id : data.customerId;
        return JSON.parse(JSON.stringify({ id: doc.id, ...data, createdAt, customerId: customerIdVal }));
    }) as Quote[];
}

async function getCustomerProjects(customerId: string): Promise<Project[]> {
    const customerRef = doc(db, "customers", customerId);
    const projectsRef = collection(db, "projects");
    const q = query(projectsRef, where("customerId", "==", customerId));
    const querySnapshot = await getDocs(q);
    return querySnapshot.docs.map(doc => {
        const data = doc.data();
        const startDate = data.startDate instanceof Timestamp ? data.startDate.toDate().toISOString() : data.startDate;
        const dueDate = data.dueDate instanceof Timestamp ? data.dueDate.toDate().toISOString() : data.dueDate;
        const customerIdVal = data.customerId instanceof DocumentReference ? data.customerId.id : data.customerId;
        return JSON.parse(JSON.stringify({ id: doc.id, ...data, startDate, dueDate, customerId: customerIdVal }));
    }) as Project[];
}


export default async function CustomerDetailPage({ params }: { params: { id: string } }) {
  const customer = await getCustomer(params.id);

  if (!customer) {
    notFound();
  }

  const customerProjects = await getCustomerProjects(customer.id);
  const customerQuotes = await getCustomerQuotes(customer.id);

  return (
    <div className="space-y-6">
      <PageHeader title="Данные клиента" />

      <Card>
        <CardHeader className="flex flex-row items-start gap-6 space-y-0">
          <Avatar className="w-24 h-24 border-4 border-background shadow-md">
            <AvatarImage src={`https://picsum.photos/seed/${customer.avatar}/100/100`} />
            <AvatarFallback className="text-3xl">{customer.name.charAt(0)}</AvatarFallback>
          </Avatar>
          <div className="flex-1">
            <div className="flex items-center justify-between">
                <h2 className="text-3xl font-bold">{customer.name}</h2>
                <Badge className={getStatusBadge(customer.status)}>{getStatusText(customer.status)}</Badge>
            </div>
            <div className="text-muted-foreground mt-2 grid grid-cols-2 gap-x-4 gap-y-2">
                <div className="flex items-center gap-2"><Mail className="w-4 h-4" /> {customer.email}</div>
                <div className="flex items-center gap-2"><Phone className="w-4 h-4" /> (123) 456-7890</div>
                <div className="flex items-center gap-2"><MapPin className="w-4 h-4" /> 123 Main St, Anytown, USA</div>
                <div className="flex items-center gap-2"><Briefcase className="w-4 h-4" /> {customer.type === 'Residential' ? 'Частное лицо' : 'Бизнес'}</div>
            </div>
            <CardDescription className="mt-4">
                {customer.interactionHistory?.[0]?.notes || "Нет недавних заметок."}
            </CardDescription>
          </div>
        </CardHeader>
      </Card>

      <Tabs defaultValue="projects">
        <TabsList>
          <TabsTrigger value="projects">Проекты ({customerProjects.length})</TabsTrigger>
          <TabsTrigger value="quotes">Предложения ({customerQuotes.length})</TabsTrigger>
          <TabsTrigger value="invoices">Счета (0)</TabsTrigger>
        </TabsList>
        <TabsContent value="projects">
          <Card>
            <CardHeader>
              <CardTitle>Проекты</CardTitle>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Название проекта</TableHead>
                    <TableHead>Статус</TableHead>
                    <TableHead>Срок</TableHead>
                    <TableHead>Команда</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {customerProjects.length > 0 ? customerProjects.map((project) => (
                    <TableRow key={project.id}>
                      <TableCell className="font-medium">{project.name}</TableCell>
                      <TableCell>
                        <Badge variant="outline" className={getStatusBadge(project.status)}>
                          {getStatusText(project.status)}
                        </Badge>
                      </TableCell>
                      <TableCell>{new Date(project.dueDate).toLocaleDateString()}</TableCell>
                      <TableCell>{project.assignedTeamName}</TableCell>
                    </TableRow>
                  )) : (
                    <TableRow>
                        <TableCell colSpan={4} className="h-24 text-center">Проекты не найдены.</TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>
        <TabsContent value="quotes">
          <Card>
            <CardHeader>
              <CardTitle>Предложения</CardTitle>
            </CardHeader>
            <CardContent>
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>Предложение #</TableHead>
                            <TableHead>Статус</TableHead>
                            <TableHead>Дата</TableHead>
                            <TableHead className="text-right">Сумма</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {customerQuotes.length > 0 ? customerQuotes.map((quote) => (
                            <TableRow key={quote.id}>
                                <TableCell className="font-medium">{quote.id}</TableCell>
                                <TableCell>
                                    <Badge variant="outline" className={getStatusBadge(quote.status)}>
                                    {getStatusText(quote.status)}
                                    </Badge>
                                </TableCell>
                                <TableCell>{new Date(quote.createdAt).toLocaleDateString()}</TableCell>
                                <TableCell className="text-right">
                                    {new Intl.NumberFormat("ru-RU", { style: "currency", currency: "EUR" }).format(quote.amount)}
                                </TableCell>
                            </TableRow>
                        )) : (
                           <TableRow>
                                <TableCell colSpan={4} className="h-24 text-center">Предложения не найдены.</TableCell>
                           </TableRow>
                        )}
                    </TableBody>
                </Table>
            </CardContent>
          </Card>
        </TabsContent>
        <TabsContent value="invoices">
            <Card>
                <CardHeader>
                    <CardTitle>Счета</CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="flex flex-col items-center justify-center h-48 text-center text-muted-foreground">
                        <FileWarning className="w-12 h-12 mb-4" />
                        <p className="font-semibold">Счета для этого клиента не найдены.</p>
                        <p className="text-sm">Функция выставления счетов еще не реализована.</p>
                    </div>
                </CardContent>
            </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
