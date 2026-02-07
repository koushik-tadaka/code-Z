// API Service for Backend Communication
const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

export interface CurriculumData {
  id?: string | number;
  skill: string;
  education_level: string;
  num_semesters: number;
  weekly_hours: number;
  industry_focus: string;
  generated_curriculum: {
    success: boolean;
    curriculum: string;
    metadata?: any;
  };
  is_saved?: boolean;
  is_recent_activity?: boolean;
  created_at?: string;
  updated_at?: string;
  saved_at?: string | null;
}

// Generate Curriculum using Hugging Face API
export const generateCurriculum = async (data: {
  skill: string;
  education_level: string;
  num_semesters: number;
  weekly_hours: number;
  industry_focus: string;
}): Promise<{ success: boolean; curriculum: string; metadata: any }> => {
  try {
    const response = await fetch(`${API_URL}/generate-curriculum`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(data),
    });
    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.error || 'Failed to generate curriculum');
    }
    return await response.json();
  } catch (error) {
    console.error('Error generating curriculum:', error);
    throw error;
  }
};

// Fetch Saved Curricula
export const fetchSavedCurricula = async (): Promise<CurriculumData[]> => {
  try {
    const response = await fetch(`${API_URL}/saved-curricula`);
    if (!response.ok) throw new Error('Failed to fetch saved curricula');
    return await response.json();
  } catch (error) {
    console.error('Error fetching saved curricula:', error);
    return [];
  }
};

// Fetch Recent Activity (Unsaved)
export const fetchRecentActivity = async (): Promise<CurriculumData[]> => {
  try {
    const response = await fetch(`${API_URL}/recent-activity`);
    if (!response.ok) throw new Error('Failed to fetch recent activity');
    return await response.json();
  } catch (error) {
    console.error('Error fetching recent activity:', error);
    return [];
  }
};

// Create New Curriculum (Unsaved)
export const createCurriculum = async (data: Omit<CurriculumData, 'id' | 'created_at'>): Promise<CurriculumData> => {
  try {
    const response = await fetch(`${API_URL}/curricula`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(data),
    });
    if (!response.ok) throw new Error('Failed to create curriculum');
    return await response.json();
  } catch (error) {
    console.error('Error creating curriculum:', error);
    throw error;
  }
};

// Save Curriculum (Mark as Saved)
export const saveCurriculum = async (id: string): Promise<CurriculumData> => {
  try {
    const response = await fetch(`${API_URL}/curricula/${id}/save`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
    });
    if (!response.ok) throw new Error('Failed to save curriculum');
    return await response.json();
  } catch (error) {
    console.error('Error saving curriculum:', error);
    throw error;
  }
};

// Delete Curriculum
export const deleteCurriculum = async (id: string): Promise<void> => {
  try {
    const response = await fetch(`${API_URL}/curricula/${id}`, {
      method: 'DELETE',
    });
    if (!response.ok) throw new Error('Failed to delete curriculum');
  } catch (error) {
    console.error('Error deleting curriculum:', error);
    throw error;
  }
};

// Fetch Single Curriculum
export const fetchCurriculum = async (id: string): Promise<CurriculumData> => {
  try {
    const response = await fetch(`${API_URL}/curricula/${id}`);
    if (!response.ok) throw new Error('Failed to fetch curriculum');
    return await response.json();
  } catch (error) {
    console.error('Error fetching curriculum:', error);
    throw error;
  }
};

// Fetch Statistics
export const fetchStatistics = async () => {
  try {
    const response = await fetch(`${API_URL}/statistics`);
    if (!response.ok) throw new Error('Failed to fetch statistics');
    return await response.json();
  } catch (error) {
    console.error('Error fetching statistics:', error);
    return { total: 0, saved: 0, unsaved: 0 };
  }
};

// Health Check
export const checkHealth = async (): Promise<boolean> => {
  try {
    const response = await fetch(`${API_URL}/saved-curricula`, { method: 'GET' });
    return response.ok;
  } catch {
    return false;
  }
};
