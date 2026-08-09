import { Request, Response } from "express";
import { usersDB } from "../models/User";

// Simple mock auth
export const login = (req: Request, res: Response) => {
  const { phone, role } = req.body;
  let user = usersDB.find(u => u.phone === phone);
  
  if (!user) {
    // auto-register for prototype simplicity
    user = {
      _id: `u${Date.now()}`,
      name: `User ${phone}`,
      phone,
      role: role || 'CITIZEN',
      createdAt: new Date()
    };
    usersDB.push(user);
  }
  
  res.json({ token: user._id, user });
};

export const getMe = (req: Request, res: Response) => {
  const token = req.headers.authorization?.split(" ")[1];
  const user = usersDB.find(u => u._id === token);
  if (!user) {
    return res.status(401).json({ error: "Unauthorized" });
  }
  res.json({ user });
};
