import React, { useRef, useState } from 'react';
import { importResumeFile } from '../../utils/resumeImport';
import { ResumeData } from '../../types';
import { Upload, X } from 'lucide-react';

interface ResumeUploadProps {
  open: boolean;
  onClose: () => void;
  onImported: (data: ResumeData) => void;
}

export const ResumeUpload: React.FC<ResumeUploadProps> = ({ open, onClose, onImported }) => {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const onFileSelected = async (file: File) => {
    setError(null);
    setLoading(true);
    try {
      const data = await importResumeFile(file);
      const isEmpty =
        !data.personalInfo.fullName &&
        !data.personalInfo.email &&
        !data.summary &&
        data.experience.length === 0 &&
        data.education.length === 0;
      if (isEmpty) {
        setError('Could not parse structured data from this file. You can still edit manually.');
      } else {
        onImported(data);
        onClose();
      }
    } catch (e: any) {
      setError('Failed to import resume. Please try a different file.');
    } finally {
      setLoading(false);
    }
  };

  const handleDrop: React.DragEventHandler<HTMLDivElement> = async (e) => {
    e.preventDefault();
    if (loading) return;
    const file = e.dataTransfer.files?.[0];
    if (file) onFileSelected(file);
  };

  const handleBrowse = () => {
    fileInputRef.current?.click();
  };

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
      <div className="bg-white rounded-xl shadow-xl w-full max-w-lg p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold">Upload your existing resume</h3>
          <button onClick={onClose} className="text-gray-500 hover:text-gray-700">
            <X className="h-5 w-5" />
          </button>
        </div>

        <div
          onDragOver={(e) => e.preventDefault()}
          onDrop={handleDrop}
          className="border-2 border-dashed rounded-lg p-8 text-center bg-gray-50 hover:bg-gray-100 transition-colors"
        >
          <Upload className="h-8 w-8 mx-auto text-gray-500" />
          <p className="mt-3 text-gray-700">Drag and drop a file here</p>
          <p className="text-sm text-gray-500">PDF, DOCX, or TXT</p>
          <div className="mt-4">
            <button
              onClick={handleBrowse}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
              disabled={loading}
            >
              {loading ? 'Importing…' : 'Browse files'}
            </button>
          </div>
          {error && <p className="mt-3 text-sm text-red-600">{error}</p>}
          <input
            ref={fileInputRef}
            type="file"
            accept=".pdf,.docx,.txt"
            className="hidden"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) onFileSelected(f);
            }}
          />
        </div>
      </div>
    </div>
  );
};


