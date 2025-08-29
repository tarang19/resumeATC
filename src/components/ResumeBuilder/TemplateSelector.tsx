import React from 'react';
import { Template } from '../../types';
import { CheckCircle, Zap } from 'lucide-react';

interface TemplateSelectorProps {
  selectedTemplates: string[];
  onToggleTemplate: (template: string) => void;
}

const templates: Template[] = [
  {
    id: 'modern',
    name: 'Modern Professional',
    category: 'modern',
    preview: 'Clean lines, modern typography, ideal for tech and creative fields',
    isAtsOptimized: true,
    features: ['ATS Optimized', 'Clean Layout', 'Modern Design']
  },
  {
    id: 'classic',
    name: 'Classic Executive',
    category: 'classic',
    preview: 'Traditional format perfect for corporate and executive positions',
    isAtsOptimized: true,
    features: ['Corporate Style', 'Professional', 'Traditional Layout']
  },
  {
    id: 'creative',
    name: 'Creative Designer',
    category: 'creative',
    preview: 'Bold and creative design for designers and creative professionals',
    isAtsOptimized: false,
    features: ['Eye-catching', 'Creative Layout', 'Visual Impact']
  },
  {
    id: 'minimal',
    name: 'Minimal Clean',
    category: 'minimal',
    preview: 'Minimalist approach focusing on content and readability',
    isAtsOptimized: true,
    features: ['Minimalist', 'Clean Typography', 'Content Focus']
  }
];

export const TemplateSelector: React.FC<TemplateSelectorProps> = ({
  selectedTemplates,
  onToggleTemplate
}) => {
  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
      <h3 className="text-lg font-semibold text-gray-900 mb-4">Choose Templates</h3>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {templates.map((template) => (
          <div
            key={template.id}
            onClick={() => onToggleTemplate(template.id)}
            className={`border-2 rounded-lg p-4 cursor-pointer transition-all ${
              selectedTemplates.includes(template.id)
                ? 'border-blue-500 bg-blue-50'
                : 'border-gray-200 hover:border-gray-300'
            }`}
          >
            <div className="flex items-start justify-between mb-2">
              <h4 className="font-medium text-gray-900">{template.name}</h4>
              {selectedTemplates.includes(template.id) && (
                <CheckCircle className="h-5 w-5 text-blue-600" />
              )}
            </div>
            
            <p className="text-sm text-gray-600 mb-3">{template.preview}</p>
            
            <div className="flex flex-wrap gap-2">
              {template.isAtsOptimized && (
                <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800">
                  <Zap className="h-3 w-3 mr-1" />
                  ATS Optimized
                </span>
              )}
              {template.features.map((feature, index) => (
                <span
                  key={index}
                  className="px-2 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-700"
                >
                  {feature}
                </span>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};