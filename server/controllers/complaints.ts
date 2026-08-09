import { Request, Response } from "express";
import { complaintsDB, Complaint, ComplaintStatus, Location } from "../models/Complaint";
import { analyzeCitizenSubmission, verifyResolutionMatch } from "../services/aiVerificationService";

// Helper for Haversine distance in meters
function getDistanceInMeters(loc1: Location, loc2: Location) {
  const R = 6371e3; // metres
  const φ1 = loc1.coordinates[1] * Math.PI/180; // lat1
  const φ2 = loc2.coordinates[1] * Math.PI/180; // lat2
  const Δφ = (loc2.coordinates[1]-loc1.coordinates[1]) * Math.PI/180;
  const Δλ = (loc2.coordinates[0]-loc1.coordinates[0]) * Math.PI/180;

  const a = Math.sin(Δφ/2) * Math.sin(Δφ/2) +
            Math.cos(φ1) * Math.cos(φ2) *
            Math.sin(Δλ/2) * Math.sin(Δλ/2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
  return R * c;
}

export const getComplaints = (req: Request, res: Response) => {
  const { citizenId, status, ward } = req.query;
  
  let filtered = [...complaintsDB];
  
  if (citizenId) {
    filtered = filtered.filter(c => c.citizenId === citizenId);
  }
  if (status) {
    filtered = filtered.filter(c => c.status === status);
  }
  if (ward) {
    filtered = filtered.filter(c => c.ward === ward);
  }
  
  // Sort by priority and upvoteCount, then date
  filtered.sort((a, b) => {
    const priorityWeight = { 'CRITICAL': 3, 'HIGH': 2, 'NORMAL': 1 };
    if (priorityWeight[a.priority] !== priorityWeight[b.priority]) {
       return priorityWeight[b.priority] - priorityWeight[a.priority];
    }
    if (a.upvoteCount !== b.upvoteCount) {
       return b.upvoteCount - a.upvoteCount;
    }
    return b.createdAt.getTime() - a.createdAt.getTime();
  });
  
  res.json(filtered);
};

export const checkDuplicates = (req: Request, res: Response) => {
  const { location } = req.body;
  
  if (!location || !location.coordinates) {
     return res.json({ duplicateFound: false });
  }

  // Find active complaints within 50 meters
  const duplicates = complaintsDB.filter(c => 
    c.status !== 'Resolved' && getDistanceInMeters(c.location, location) <= 50
  );

  if (duplicates.length > 0) {
    // return the top matching duplicate
    return res.json({ duplicateFound: true, duplicateId: duplicates[0]._id });
  }

  res.json({ duplicateFound: false });
};

export const upvoteComplaint = (req: Request, res: Response) => {
  const { id } = req.params;
  const complaint = complaintsDB.find(c => c._id === id);
  if (!complaint) {
    return res.status(404).json({ error: "Complaint not found" });
  }
  
  complaint.upvoteCount += 1;
  // Boost priority if it passes certain thresholds
  if (complaint.upvoteCount > 10 && complaint.priority === 'NORMAL') {
      complaint.priority = 'HIGH';
  }

  complaint.updatedAt = new Date();
  res.json(complaint);
};

export const createComplaint = async (req: Request, res: Response) => {
  const { citizenId, category, description, location, ward, photoUrl, checkDuplicate } = req.body;
  
  // 1. AI Verification
  const verification = await analyzeCitizenSubmission(
      photoUrl, 
      `${location.coordinates[1]}, ${location.coordinates[0]}`
  );
  
  if (!verification.isAuthentic || !verification.isValidCivicIssue) {
      return res.status(400).json({ 
          error: "Verification Failed", 
          reason: verification.reason,
          verification
      });
  }

  // 2. Determine Priority & SLA
  let priority: 'NORMAL' | 'HIGH' | 'CRITICAL' = 'NORMAL';
  let slaHours = 48; // Default 48h
  
  // @ts-ignore
  if (verification.isCriticalHazard) {
      priority = 'CRITICAL';
      slaHours = 4; // 4 hour SLA for critical
  } else if (category === 'Water Leakage' || category === 'Electrical') {
      priority = 'HIGH';
      slaHours = 24;
  }
  
  const newComplaint: Complaint = {
    _id: `c${Date.now()}`,
    citizenId,
    category: verification.detectedCategory || category,
    description,
    location,
    ward: ward || 'Unknown Ward',
    photoUrl,
    status: 'Submitted',
    slaDueDate: new Date(Date.now() + slaHours * 60 * 60 * 1000),
    createdAt: new Date(),
    updatedAt: new Date(),
    upvoteCount: 1,
    priority,
    aiVerification: verification
  };
  
  complaintsDB.push(newComplaint);
  res.status(201).json(newComplaint);
};

export const updateComplaintStatus = async (req: Request, res: Response) => {
  const { id } = req.params;
  const { status, assignedDepartment, afterRepairPhotoUrl } = req.body;
  
  const complaint = complaintsDB.find(c => c._id === id);
  if (!complaint) {
    return res.status(404).json({ error: "Complaint not found" });
  }

  // Admin AI Verification for Resolving
  if (status === 'Resolved' && afterRepairPhotoUrl) {
     const aiMatch = await verifyResolutionMatch(complaint.photoUrl, afterRepairPhotoUrl);
     if (!aiMatch.beforeAfterMatch) {
         return res.status(400).json({ error: "Verification Failed", reason: aiMatch.reason });
     }
     
     if (complaint.aiVerification) {
        complaint.aiVerification.beforeAfterMatch = true;
     }
     complaint.afterRepairPhotoUrl = afterRepairPhotoUrl;
  } else if (status === 'Resolved' && !afterRepairPhotoUrl) {
     return res.status(400).json({ error: "Missing evidence", reason: "After-repair photo is required to resolve."});
  }
  
  if (status) complaint.status = status as ComplaintStatus;
  if (assignedDepartment) complaint.assignedDepartment = assignedDepartment;
  
  complaint.updatedAt = new Date();
  
  res.json(complaint);
};

export const addComment = (req: Request, res: Response) => {
  const { id } = req.params;
  const { userId, userName, userRole, text } = req.body;
  
  const complaint = complaintsDB.find(c => c._id === id);
  if (!complaint) {
    return res.status(404).json({ error: "Complaint not found" });
  }
  
  if (!complaint.comments) {
    complaint.comments = [];
  }
  
  const newComment = {
    id: `comm${Date.now()}`,
    userId,
    userName,
    userRole,
    text,
    createdAt: new Date()
  };
  
  complaint.comments.push(newComment);
  complaint.updatedAt = new Date();
  
  res.status(201).json(newComment);
};

