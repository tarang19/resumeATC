import { Resume } from '../types';

const RESUMES_KEY = 'resume_builder_resumes';

export const storageService = {
  saveResume: (resume: Resume): void => {
    const resumes = storageService.getResumes();
    const existingIndex = resumes.findIndex(r => r.id === resume.id);
    
    if (existingIndex >= 0) {
      resumes[existingIndex] = { ...resume, updatedAt: new Date().toISOString() };
    } else {
      resumes.push(resume);
    }
    
    localStorage.setItem(RESUMES_KEY, JSON.stringify(resumes));
  },

  getResumes: (): Resume[] => {
    const resumesStr = localStorage.getItem(RESUMES_KEY);
    return resumesStr ? JSON.parse(resumesStr) : [];
  },

  getResume: (id: string): Resume | null => {
    const resumes = storageService.getResumes();
    return resumes.find(r => r.id === id) || null;
  },

  deleteResume: (id: string): void => {
    const resumes = storageService.getResumes().filter(r => r.id !== id);
    localStorage.setItem(RESUMES_KEY, JSON.stringify(resumes));
  }
};