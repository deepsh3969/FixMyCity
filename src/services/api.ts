const BASE_URL = '/api';

export const api = {
  login: async (phone: string, role: string) => {
    const res = await fetch(`${BASE_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ phone, role })
    });
    if (!res.ok) throw new Error('Login failed');
    return res.json();
  },
  
  getComplaints: async (filters: { citizenId?: string; status?: string; ward?: string } = {}) => {
    const params = new URLSearchParams(filters as Record<string, string>);
    const res = await fetch(`${BASE_URL}/complaints?${params}`);
    if (!res.ok) throw new Error('Failed to fetch complaints');
    return res.json();
  },
  
  createComplaint: async (data: any) => {
    const res = await fetch(`${BASE_URL}/complaints`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    if (!res.ok) {
       const errorData = await res.json();
       throw new Error(errorData.reason || 'Failed to create complaint');
    }
    return res.json();
  },
  
  checkDuplicates: async (location: any) => {
    const res = await fetch(`${BASE_URL}/complaints/check-duplicates`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ location })
    });
    if (!res.ok) throw new Error('Failed to check duplicates');
    return res.json();
  },

  upvoteComplaint: async (id: string) => {
    const res = await fetch(`${BASE_URL}/complaints/${id}/upvote`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' }
    });
    if (!res.ok) throw new Error('Failed to upvote complaint');
    return res.json();
  },

  updateComplaintStatus: async (id: string, updates: any) => {
    const res = await fetch(`${BASE_URL}/complaints/${id}/status`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(updates)
    });
    if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.reason || 'Failed to update complaint');
    }
    return res.json();
  },

  addComment: async (id: string, commentData: { userId: string; userName: string; userRole: string; text: string }) => {
    const res = await fetch(`${BASE_URL}/complaints/${id}/comments`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(commentData)
    });
    if (!res.ok) throw new Error('Failed to add comment');
    return res.json();
  }
};
