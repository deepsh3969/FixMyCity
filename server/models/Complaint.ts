// Simulated Mongoose Schema for Complaint

export type ComplaintStatus = 'Submitted' | 'Assigned' | 'In Progress' | 'Resolved';

export interface Location {
  type: 'Point';
  coordinates: [number, number]; // [longitude, latitude]
}

export interface Comment {
  id: string;
  userId: string;
  userName: string;
  userRole: string;
  text: string;
  createdAt: Date;
}

export interface AIVerification {
  isAuthentic: boolean;
  confidenceScore: number;
  detectedCategory: string;
  isValidCivicIssue: boolean;
  beforeAfterMatch?: boolean;
  reason: string;
}

export interface Complaint {
  _id: string;
  citizenId: string;
  category: string;
  description: string;
  location: Location;
  ward: string;
  photoUrl: string;
  status: ComplaintStatus;
  assignedDepartment?: string;
  afterRepairPhotoUrl?: string;
  comments?: Comment[];
  slaDueDate: Date;
  createdAt: Date;
  updatedAt: Date;
  upvoteCount: number;
  priority: 'NORMAL' | 'HIGH' | 'CRITICAL';
  aiVerification?: AIVerification;
}

// Mock Database
export const complaintsDB: Complaint[] = [
  {
    _id: 'c1',
    citizenId: 'u1',
    category: 'Potholes',
    description: 'Deep pothole causing traffic jam and vehicle damage near the station road.',
    location: { type: 'Point', coordinates: [73.1368, 19.2415] },
    ward: 'Ward A',
    photoUrl: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRVenUQzWNKOsXjkiO16Fss5OMVTjW-wqYek-787jXs2w&s',
    status: 'Submitted',
    slaDueDate: new Date(Date.now() + 48 * 60 * 60 * 1000), // 48 hours from now
    createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000), // 2 hours ago
    updatedAt: new Date(Date.now() - 2 * 60 * 60 * 1000),
    upvoteCount: 5,
    priority: 'HIGH'
  },
  {
    _id: 'c2',
    citizenId: 'u1',
    category: 'Garbage',
    description: 'Overflowing community dustbin that hasn\'t been cleared for 3 days. Foul smell in the area.',
    location: { type: 'Point', coordinates: [73.1388, 19.2435] },
    ward: 'Ward B',
    photoUrl: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQ2GRfFU72aV75GBKBa5q3ALG6Xk1IiSgFBSglw3DT2vg&s=10',
    status: 'In Progress',
    assignedDepartment: 'Sanitation',
    slaDueDate: new Date(Date.now() + 24 * 60 * 60 * 1000),
    createdAt: new Date(Date.now() - 24 * 60 * 60 * 1000),
    updatedAt: new Date(),
    upvoteCount: 2,
    priority: 'NORMAL'
  },
  {
    _id: 'c3',
    citizenId: 'u1',
    category: 'Water Leakage',
    description: 'Major main pipe burst flooding the residential street. Urgent repair needed.',
    location: { type: 'Point', coordinates: [73.1250, 19.2450] },
    ward: 'Ward C',
    photoUrl: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcS3Z2URBYfCYHY49lw8L45QgnYa0e9NsXI88uEyxVQE7A&s=10',
    status: 'Resolved',
    assignedDepartment: 'Water Supply',
    afterRepairPhotoUrl: 'https://images.unsplash.com/photo-1541888946425-d0fbb186a5b7?auto=format&fit=crop&w=800&q=80',
    slaDueDate: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
    createdAt: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000),
    updatedAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000),
    upvoteCount: 12,
    priority: 'NORMAL'
  },
  {
    _id: 'c4',
    citizenId: 'u2',
    category: 'Broken Street Lights',
    description: 'Street lights completely off on the main junction, dangerous for night driving.',
    location: { type: 'Point', coordinates: [73.1400, 19.2380] },
    ward: 'Ward A',
    photoUrl: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQSZrbjiq1MZxXsgqHY6X2jNrXAIghC5XHrnCAJ-IUakg&s=10',
    status: 'Assigned',
    assignedDepartment: 'Electrical',
    slaDueDate: new Date(Date.now() + 12 * 60 * 60 * 1000),
    createdAt: new Date(Date.now() - 1 * 60 * 60 * 1000),
    updatedAt: new Date(Date.now() - 30 * 60 * 1000),
    upvoteCount: 1,
    priority: 'CRITICAL'
  }
];
