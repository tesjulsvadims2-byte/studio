
export type Customer = {
  id: string;
  name: string;
  email: string;
  avatar: string;
  type: 'Residential' | 'Business';
  status: 'Lead' | 'Active' | 'Closed';
  interactionHistory: {
    date: string;
    type: 'Email' | 'Call' | 'Meeting' | 'Other';
    notes: string;
  }[];
  revenue: number;
};

export type Quote = {
  id: string;
  customerId: string;
  customerName: string;
  amount: number;
  status: 'Draft' | 'Sent' | 'Accepted' | 'Rejected' | 'Pending';
  createdAt: string;
  items: {
    description: string;
    quantity: number;
    price: number;
  }[];
  paid?: boolean;
  paidAt?: string;
  invoiceUrl?: string;
};

export type Project = {
  id: string;
  name: string;
  customerId: string;
  customerName: string;
  assignedTeamId: string;
  assignedTeamName: string;
  status: 'Not Started' | 'In Progress' | 'Completed' | 'On Hold';
  startDate: string;
  dueDate: string;
  quoteAmount?: number;
};

export type TeamMember = {
  id: string;
  name: string;
  email: string;
  avatar: string;
  role: 'Admin' | 'Sales' | 'Installer';
};

export type Team = {
  id: string;
  name: string;
  members: TeamMember[];
}

    