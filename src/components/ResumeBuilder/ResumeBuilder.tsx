import React, { useState, useEffect } from 'react';
import { ResumeForm } from './ResumeForm';
import { ResumePreview } from './ResumePreview';
import { TemplateSelector } from './TemplateSelector';
import { ATSAnalyzer } from './ATSAnalyzer';
import { Resume, ResumeData, User } from '../../types';
import { storageService } from '../../utils/storage';
import { calculateATSScore } from '../../utils/atsScorer';
import { ArrowLeft, Save, Eye, EyeOff, Upload } from 'lucide-react';
import { ResumeUpload } from './ResumeUpload';

interface ResumeBuilderProps {
  user: User;
  resume?: Resume;
  onBack: () => void;
}

const defaultResumeData: ResumeData = {
  personalInfo: {
    fullName: '',
    email: '',
    phone: '',
    location: '',
    linkedIn: '',
    website: '',
    title: ''
  },
  summary: '',
  experience: [],
  education: [],
  skills: [],
  certifications: [],
  projects: [],
  languages: []
};

export const ResumeBuilder: React.FC<ResumeBuilderProps> = ({ user, resume, onBack }) => {
  const [resumeData, setResumeData] = useState<ResumeData>(resume?.data || defaultResumeData);
  const [selectedTemplates, setSelectedTemplates] = useState<string[]>(
    resume?.template ? [resume.template] : ['modern']
  );
  const [title, setTitle] = useState(resume?.title || 'My Resume');
  const [showPreview, setShowPreview] = useState(false);
  const [atsAnalysis, setAtsAnalysis] = useState(calculateATSScore(resumeData));
  const [saving, setSaving] = useState(false);
  const [uploadOpen, setUploadOpen] = useState(false);

  useEffect(() => {
    setAtsAnalysis(calculateATSScore(resumeData));
  }, [resumeData]);

  const handleSave = async () => {
    setSaving(true);
    
    const resumeToSave: Resume = {
      id: resume?.id || Math.random().toString(36).substr(2, 9),
      userId: user.id,
      title,
      template: selectedTemplates[0] || 'modern',
      data: resumeData,
      atsScore: atsAnalysis.score,
      createdAt: resume?.createdAt || new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      isPublic: false
    };

    storageService.saveResume(resumeToSave);
    
    setTimeout(() => {
      setSaving(false);
    }, 1000);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <ResumeUpload
        open={uploadOpen}
        onClose={() => setUploadOpen(false)}
        onImported={(data) => setResumeData(data)}
      />
      <div className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <button
                onClick={onBack}
                className="flex items-center space-x-2 text-gray-600 hover:text-gray-900 transition-colors"
              >
                <ArrowLeft className="h-5 w-5" />
                <span>Back to Dashboard</span>
              </button>
              
              <div className="border-l border-gray-300 pl-4">
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="text-xl font-semibold bg-transparent border-none outline-none focus:ring-2 focus:ring-blue-500 rounded px-2 py-1"
                />
              </div>
            </div>

            <div className="flex items-center space-x-3">
              <button
                onClick={() => setUploadOpen(true)}
                className="flex items-center space-x-2 px-4 py-2 text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors"
              >
                <Upload className="h-4 w-4" />
                <span>Upload Resume</span>
              </button>
              <button
                onClick={() => setShowPreview(!showPreview)}
                className="flex items-center space-x-2 px-4 py-2 text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors lg:hidden"
              >
                {showPreview ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                <span>{showPreview ? 'Edit' : 'Preview'}</span>
              </button>

              <button
                onClick={handleSave}
                disabled={saving}
                className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 transition-colors"
              >
                {saving ? (
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                ) : (
                  <Save className="h-4 w-4" />
                )}
                <span>{saving ? 'Saving...' : 'Save Resume'}</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className={`lg:col-span-2 ${showPreview ? 'hidden lg:block' : ''}`}>
            <div className="space-y-8">
              <TemplateSelector
                selectedTemplates={selectedTemplates}
                onToggleTemplate={(tpl) => {
                  setSelectedTemplates((prev) =>
                    prev.includes(tpl)
                      ? prev.filter((t) => t !== tpl)
                      : [...prev, tpl]
                  );
                }}
              />
              
              <ResumeForm
                resumeData={resumeData}
                onChange={setResumeData}
              />
            </div>
          </div>

          <div className={`space-y-6 ${!showPreview ? 'hidden lg:block' : ''}`}>
            <ATSAnalyzer analysis={atsAnalysis} />

            <div className="space-y-6">
              {selectedTemplates.map((tpl) => (
                <div key={tpl} className="border rounded-lg overflow-hidden">
                  <div className="px-3 py-2 bg-gray-50 border-b text-sm text-gray-700">Template: {tpl}</div>
                  <div className="p-3">
                    <ResumePreview resumeData={resumeData} template={tpl} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};