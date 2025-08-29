import React from 'react';
import { Download, Eye } from 'lucide-react';
import { ResumeData } from '../../types';
import { ModernTemplate } from '../templates/ModernTemplate';
import { ClassicTemplate } from '../templates/ClassicTemplate';
import { CreativeTemplate } from '../templates/CreativeTemplate';
import { MinimalTemplate } from '../templates/MinimalTemplate';
import { exportElementToPDF } from '../../utils/pdfExport';

interface ResumePreviewProps {
  resumeData: ResumeData;
  template: string;
}

export const ResumePreview: React.FC<ResumePreviewProps> = ({ resumeData, template }) => {
  const handleExportPDF = async () => {
    try {
      const element = document.getElementById(`resume-preview-${template}`);
      if (!element) throw new Error('Preview element not found');
      const name = (resumeData.personalInfo.fullName || 'Resume').replace(/\s+/g, '_');
      await exportElementToPDF(element, `${name}_${template}.pdf`);
    } catch (error) {
      console.error('Error exporting PDF:', error);
      alert('Failed to export PDF. Please try again.');
    }
  };

  const renderTemplate = () => {
    const templateProps = { data: resumeData };
    
    switch (template) {
      case 'classic':
        return <ClassicTemplate {...templateProps} />;
      case 'creative':
        return <CreativeTemplate {...templateProps} />;
      case 'minimal':
        return <MinimalTemplate {...templateProps} />;
      default:
        return <ModernTemplate {...templateProps} />;
    }
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
      <div className="p-4 bg-gray-50 border-b border-gray-200">
        <div className="flex items-center justify-between">
          <h3 className="font-medium text-gray-900 flex items-center">
            <Eye className="h-4 w-4 mr-2" />
            Resume Preview
          </h3>
          <button
            onClick={handleExportPDF}
            className="flex items-center space-x-2 px-3 py-1.5 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors text-sm"
          >
            <Download className="h-4 w-4" />
            <span>Export PDF</span>
          </button>
        </div>
      </div>
      
      <div className="p-4" style={{ backgroundColor: '#f8fafc' }}>
        <div 
          id={`resume-preview-${template}`}
          className="bg-white shadow-lg mx-auto"
          style={{ 
            width: '210mm',
            minHeight: '297mm',
            transform: 'scale(0.6)',
            transformOrigin: 'top center',
            marginBottom: '-40%'
          }}
        >
          {renderTemplate()}
        </div>
      </div>
    </div>
  );
};