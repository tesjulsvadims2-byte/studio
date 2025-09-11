import type { Customer, Quote, Project, TeamMember } from './types';
import { db } from './firebase';
import { collection, getDocs } from 'firebase/firestore';

// Note: The static data is now being replaced with Firestore.
// We'll keep the static data for quotes, projects, and team members for now.

export const customers: Customer[] = [
  // This will be fetched from Firestore
];

export const quotes: Quote[] = [
  {
    id: 'Q-2023-001',
    customerId: 'CUST-001',
    customerName: 'John Doe',
    amount: 5500,
    status: 'Accepted',
    createdAt: '2023-05-12',
    items: [{ description: 'Energy-Efficient Vinyl Windows', quantity: 5, price: 1100 }],
  },
  {
    id: 'Q-2023-002',
    customerId: 'CUST-002',
    customerName: 'Jane Smith',
    amount: 3200,
    status: 'Sent',
    createdAt: '2023-04-22',
    items: [{ description: 'Sliding Glass Patio Door', quantity: 1, price: 3200 }],
  },
  {
    id: 'Q-2023-003',
    customerId: 'CUST-003',
    customerName: 'Build Corp',
    amount: 75000,
    status: 'Draft',
    createdAt: '2023-03-18',
    items: [{ description: 'Standard Contractor Grade Windows', quantity: 100, price: 750 }],
  },
  {
    id: 'Q-2023-004',
    customerId: 'CUST-005',
    customerName: 'Sarah Williams',
    amount: 12000,
    status: 'Accepted',
    createdAt: '2022-10-15',
    items: [{ description: 'Full Home Window Replacement', quantity: 12, price: 1000 }],
  },
  {
    id: 'Q-2023-005',
    customerId: 'CUST-007',
    customerName: 'Emily Brown',
    amount: 4500,
    status: 'Accepted',
    createdAt: '2023-05-19',
    items: [{ description: 'Bay Window Installation', quantity: 1, price: 4500 }]
  }
];

export const projects: Project[] = [
  {
    id: 'PROJ-001',
    name: 'Doe Residence Window Install',
    customerId: 'CUST-001',
    customerName: 'John Doe',
    assignedTeamId: 'TEAM-01',
    assignedTeamName: 'Alpha Team',
    status: 'In Progress',
    startDate: '2023-06-01',
    dueDate: '2023-06-05',
  },
  {
    id: 'PROJ-002',
    name: 'Williams Residence Replacement',
    customerId: 'CUST-005',
    customerName: 'Sarah Williams',
    assignedTeamId: 'TEAM-02',
    assignedTeamName: 'Bravo Team',
    status: 'Completed',
    startDate: '2022-11-10',
    dueDate: '2022-11-20',
  },
  {
    id: 'PROJ-003',
    name: 'Build Corp Phase 1',
    customerId: 'CUST-003',
    customerName: 'Build Corp',
    assignedTeamId: 'TEAM-01',
    assignedTeamName: 'Alpha Team',
    status: 'Not Started',
    startDate: '2023-07-01',
    dueDate: '2023-08-01',
  },
  {
    id: 'PROJ-004',
    name: 'Brown Residence Bay Window',
    customerId: 'CUST-007',
    customerName: 'Emily Brown',
    assignedTeamId: 'TEAM-02',
    assignedTeamName: 'Bravo Team',
    status: 'Completed',
    startDate: '2023-05-25',
    dueDate: '2023-05-26',
  }
];

export const teamMembers: TeamMember[] = [
  { id: 'TEAM-01-A', name: 'Admin User', email: 'admin@wd-crm.com', avatar: '10', role: 'Admin' },
  { id: 'TEAM-01-B', name: 'Charlie Davis', email: 'charlie.d@wd-crm.com', avatar: '11', role: 'Installer' },
  { id: 'TEAM-01-C', name: 'Dana White', email: 'dana.w@wd-crm.com', avatar: '12', role: 'Installer' },
  { id: 'TEAM-02-A', name: 'Sales Person', email: 'sales@wd-crm.com', avatar: '13', role: 'Sales' },
  { id: 'TEAM-02-B', name: 'Frank Green', email: 'frank.g@wd-crm.com', avatar: '14', role: 'Installer' },
  { id: 'TEAM-02-C', name: 'Grace Hall', email: 'grace.h@wd-crm.com', avatar: '15', role: 'Installer' },
];
