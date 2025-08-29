import React, { useState, useEffect } from 'react';
import { Plus, FileText, Calendar, Star, Trash2, Edit, Download } from 'lucide-react';
import { Resume } from '../../types';
import { storageService } from '../../utils/storage';

interface DashboardProps {
  onCreateResume: () => void;
  onEditResume: (resume: Resume) => void;
}

export const Dashboard: React.FC<DashboardProps> = ({ onCreateResume, onEditResume }) => {
  const [resumes, setResumes] = useState<Resume[]>([]);

  useEffect(() => {
    setResumes(storageService.getResumes());
  }, []);

  const handleDeleteResume = (id: string) => {
    if (confirm('Are you sure you want to delete this resume?')) {
      storageService.deleteResume(id);
      setResumes(storageService.getResumes());
    }
  };

  const getScoreColor = (score: number) => {
    if (score >= 80) return 'text-green-600 bg-green-100';
    if (score >= 60) return 'text-yellow-600 bg-yellow-100';
    return 'text-red-600 bg-red-100';
  };

  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">My Resumes</h1>
        <p className="text-gray-600">Create and manage your professional resumes</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {/* Create New Resume Card */}
        <div
          onClick={onCreateResume}
          className="group border-2 border-dashed border-gray-300 rounded-xl p-8 text-center cursor-pointer hover:border-blue-500 hover:bg-blue-50 transition-all"
        >
          <div className="bg-blue-100 rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-4 group-hover:bg-blue-200 transition-colors">
            <Plus className="h-8 w-8 text-blue-600" />
          </div>
          <h3 className="text-lg font-semibold text-gray-900 mb-2">Create New Resume</h3>
          <p className="text-gray-600">Start building a professional resume from scratch</p>
        </div>

        {/* Resume Cards */}
        {resumes.map((resume) => (
          <div key={resume.id} className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden hover:shadow-md transition-shadow">
            <div className="p-6">
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center space-x-3">
                  <FileText className="h-8 w-8 text-blue-600" />
                  <div>
                    <h3 className="font-semibold text-gray-900">{resume.title}</h3>
                    <p className="text-sm text-gray-500 capitalize">{resume.template} template</p>
                  </div>
                </div>
                
                <div className={`px-2 py-1 rounded-full text-xs font-medium ${getScoreColor(resume.atsScore)}`}>
                  ATS: {resume.atsScore}%
                </div>
              </div>

              <div className="flex items-center text-sm text-gray-500 mb-4">
                <Calendar className="h-4 w-4 mr-1" />
                <span>Updated {formatDate(resume.updatedAt)}</span>
              </div>

              <div className="flex items-center space-x-2">
                <button
                  onClick={() => onEditResume(resume)}
                  className="flex-1 flex items-center justify-center space-x-2 px-3 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm"
                >
                  <Edit className="h-4 w-4" />
                  <span>Edit</span>
                </button>
                
                <button
                  onClick={() => handleDeleteResume(resume.id)}
                  className="px-3 py-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {resumes.length === 0 && (
        <div className="text-center py-12">
          <FileText className="h-16 w-16 text-gray-300 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-gray-900 mb-2">No resumes yet</h3>
          <p className="text-gray-600 mb-6">Create your first resume to get started</p>
          <button
            onClick={onCreateResume}
            className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition-colors"
          >
            Create Your First Resume
          </button>
        </div>
      )}
    </div>
  );
};