// This file simulates a Mongoose schema design as requested.
// In a real MongoDB environment, this would use mongoose.Schema.

export interface User {
  _id: string;
  name: string;
  phone: string;
  role: 'CITIZEN' | 'ADMIN' | 'DEPARTMENT';
  department?: string; // e.g., 'Road Works', 'Sanitation'
  createdAt: Date;
}

// Mock Database
export const usersDB: User[] = [
  { _id: 'u1', name: 'Ramesh Patel', phone: '9876543210', role: 'CITIZEN', createdAt: new Date() },
  { _id: 'a1', name: 'KDMC Admin', phone: '1111111111', role: 'ADMIN', createdAt: new Date() },
  { _id: 'd1', name: 'Road Works Dept', phone: '2222222222', role: 'DEPARTMENT', department: 'Road Works', createdAt: new Date() }
];
