
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { PageHeader } from "@/components/shared/page-header";
import { Button } from "@/components/ui/button";
import { customers, quotes, projects } from "@/lib/data";
import { ArrowUpRight, Upload, UserPlus, FileText, Calendar, File, FolderOpen } from 'lucide-react';
import Link from 'next/link';
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

export default function DashboardPage() {
  const totalCustomers = customers.length;
  const activeQuotes = quotes.filter(q => q.status === 'Sent' || q.status === 'Draft').length;
  const projectsRunning = projects.filter(p => p.status === 'In Progress').length;
  const projectsStartingSoon = projects.filter(p => p.status === 'Not Started').length;
  const monthlyRevenue = quotes.filter(q => {
    const quoteDate = new Date(q.createdAt);
    const today = new Date();
    return q.status === 'Accepted' && quoteDate.getMonth() === today.getMonth() && quoteDate.getFullYear() === today.getFullYear();
  }).reduce((sum, q) => sum + q.amount, 0);

  const activeProjects = projects.filter(p => p.status === 'In Progress').length;
  const recentQuotes = quotes.slice(0, 5);
  const upcomingJobs = projects.filter(p => p.status === 'Not Started' || p.status === 'In Progress').slice(0, 3);

  const stats = [
    { title: "Всего клиентов", value: totalCustomers, change: "+12% за месяц", icon: UserPlus, color: "bg-blue-100", textColor: "text-blue-600" },
    { title: "Активные предложения", value: activeQuotes, change: "+8% за неделю", icon: FileText, color: "bg-green-100", textColor: "text-green-600" },
    { title: "Текущие проекты", value: projectsRunning, change: `${projectsStartingSoon} скоро начнутся`, icon: Calendar, color: "bg-purple-100", textColor: "text-purple-600" },
    { title: "Месячный доход", value: `€${new Intl.NumberFormat('de-DE').format(monthlyRevenue)}`, change: "+15% по ср. с прошлым месяцем", icon: '€', color: "bg-orange-100", textColor: "text-orange-600" }
  ];

  const quickActions = [
    { href: "/quotes/upload", label: "Загрузить PDF", subtext: "Импорт с помощью AI", icon: Upload, color: "bg-primary hover:bg-primary/90 text-primary-foreground" },
    { href: "/customers", label: "Новый клиент", subtext: "Добавить профиль клиента", icon: UserPlus, color: "bg-green-500 hover:bg-green-600 text-white" },
    { href: "/quotes", label: "Предложение вручную", subtext: "Создать из каталога", icon: FileText, color: "bg-purple-500 hover:bg-purple-600 text-white" },
    { href: "/projects", label: "Запланировать работу", subtext: "Планирование установки", icon: Calendar, color: "bg-orange-500 hover:bg-orange-600 text-white" }
  ];


  return (
    <div className="space-y-6">
      <PageHeader title="Панель" description="четверг, 11 сентября 2025 г." />

      <Card className="bg-primary text-primary-foreground shadow-lg">
        <CardContent className="p-6 flex justify-between items-center">
            <div>
                <h2 className="text-2xl font-bold">Добро пожаловать в montaz.lv</h2>
                <p className="text-primary-foreground/80">Полное управление установкой окон и дверей в Латвии</p>
            </div>
            <div className="flex gap-12">
                <div className="text-center">
                    <p className="text-4xl font-bold">{activeProjects}</p>
                    <p className="text-primary-foreground/80">Активные проекты</p>
                </div>
                <div className="text-center">
                    <p className="text-4xl font-bold">€{new Intl.NumberFormat('de-DE').format(monthlyRevenue)}</p>
                    <p className="text-primary-foreground/80">Месячный доход</p>
                </div>
            </div>
        </CardContent>
      </Card>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat, index) => (
          <Card key={index} className="shadow-sm">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">{stat.title}</CardTitle>
              <div className={`p-2 rounded-lg ${stat.color}`}>
                {typeof stat.icon === 'string' ? (
                    <span className={`font-bold ${stat.textColor}`}>{stat.icon}</span>
                ) : (
                    <stat.icon className={`h-5 w-5 ${stat.textColor}`} />
                )}
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">{stat.value}</div>
              <p className="text-xs text-muted-foreground flex items-center">
                  <ArrowUpRight className="h-4 w-4 text-green-500 mr-1" />
                  {stat.change}
              </p>
            </CardContent>
          </Card>
        ))}
      </div>

      <div>
        <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
            <span className="p-1.5 bg-primary/10 rounded-full">
                <FileText className="w-5 h-5 text-primary" />
            </span>
            Быстрые действия
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {quickActions.map((action) => (
                <Link href={action.href} key={action.label}>
                    <Button className={`w-full h-24 flex flex-col items-start justify-start text-left p-4 ${action.color}`}>
                        <div className="flex items-center gap-3">
                            <action.icon className="w-6 h-6" />
                            <div>
                                <p className="font-semibold">{action.label}</p>
                                <p className="text-xs opacity-80">{action.subtext}</p>
                            </div>
                        </div>
                    </Button>
                </Link>
            ))}
        </div>
      </div>


      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2 shadow-sm">
          <CardHeader className="flex flex-row justify-between items-center">
            <CardTitle className="flex items-center gap-2">
                <div className="p-1.5 bg-primary/10 rounded-full">
                    <File className="w-5 h-5 text-primary" />
                </div>
                Последние предложения
            </CardTitle>
            <Link href="/quotes">
                <Button variant="ghost" size="sm">Показать все <span className="ml-2">→</span></Button>
            </Link>
          </CardHeader>
          <CardContent>
            <Table>
                <TableHeader>
                    <TableRow>
                        <TableHead>Предложение #</TableHead>
                        <TableHead>Клиент</TableHead>
                        <TableHead>Дата</TableHead>
                        <TableHead>Сумма</TableHead>
                        <TableHead>Статус</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {recentQuotes.map(quote => (
                        <TableRow key={quote.id}>
                            <TableCell className="font-medium">{quote.id}</TableCell>
                            <TableCell>{quote.customerName}</TableCell>
                            <TableCell>{new Date(quote.createdAt).toLocaleDateString()}</TableCell>
                            <TableCell>€{new Intl.NumberFormat('de-DE').format(quote.amount)}</TableCell>
                            <TableCell>
                                <Badge variant={
                                    quote.status === "Accepted" ? "default" :
                                    quote.status === "Sent" ? "secondary" :
                                    quote.status === "Rejected" ? "destructive" : "outline"
                                } className={
                                    quote.status === "Accepted" ? "bg-green-100 text-green-700" :
                                    quote.status === "Sent" ? "bg-blue-100 text-blue-700" : ""
                                }>{quote.status}</Badge>
                            </TableCell>
                        </TableRow>
                    ))}
                </TableBody>
            </Table>
          </CardContent>
        </Card>

        <Card className="shadow-sm">
          <CardHeader className="flex flex-row justify-between items-center">
             <CardTitle className="flex items-center gap-2">
                <div className="p-1.5 bg-primary/10 rounded-full">
                    <Calendar className="w-5 h-5 text-primary" />
                </div>
                Предстоящие работы
            </CardTitle>
            <Link href="/projects">
                <Button variant="ghost" size="sm">Полное расписание <span className="ml-2">→</span></Button>
            </Link>
          </CardHeader>
          <CardContent>
            {upcomingJobs.length > 0 ? (
                 <div className="space-y-4">
                    {upcomingJobs.map(job => (
                        <div key={job.id} className="flex items-center gap-4 p-2 rounded-lg hover:bg-secondary/50">
                             <Avatar>
                                <AvatarImage src={`https://picsum.photos/seed/${job.customerId.replace('CUST-','')}/40/40`} />
                                <AvatarFallback>{job.customerName.charAt(0)}</AvatarFallback>
                            </Avatar>
                            <div>
                                <p className="font-semibold">{job.name}</p>
                                <p className="text-sm text-muted-foreground">{job.customerName}</p>
                            </div>
                            <p className="text-sm text-muted-foreground ml-auto">{new Date(job.dueDate).toLocaleDateString()}</p>
                        </div>
                    ))}
                 </div>
            ) : (
                <div className="flex flex-col items-center justify-center h-48 text-center">
                    <FolderOpen className="w-12 h-12 text-muted-foreground mb-4" />
                    <p className="font-semibold">Нет предстоящих работ.</p>
                </div>
            )}
          </CardContent>
        </Card>
      </div>

    </div>
  );
}
