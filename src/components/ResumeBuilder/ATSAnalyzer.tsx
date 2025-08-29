import React from 'react';
import { BarChart3, CheckCircle, AlertCircle, XCircle, Lightbulb } from 'lucide-react';
import { ATSAnalysis } from '../../utils/atsScorer';

interface ATSAnalyzerProps {
  analysis: ATSAnalysis;
}

export const ATSAnalyzer: React.FC<ATSAnalyzerProps> = ({ analysis }) => {
  const getScoreColor = (score: number) => {
    if (score >= 80) return 'text-green-600 bg-green-100';
    if (score >= 60) return 'text-yellow-600 bg-yellow-100';
    return 'text-red-600 bg-red-100';
  };

  const getScoreBarColor = (score: number) => {
    if (score >= 80) return 'bg-green-500';
    if (score >= 60) return 'bg-yellow-500';
    return 'bg-red-500';
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
      <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
        <BarChart3 className="h-5 w-5 mr-2" />
        ATS Score Analysis
      </h3>

      <div className="mb-6">
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm font-medium text-gray-700">Overall ATS Score</span>
          <span className={`px-3 py-1 rounded-full text-sm font-semibold ${getScoreColor(analysis.score)}`}>
            {analysis.score}%
          </span>
        </div>
        
        <div className="w-full bg-gray-200 rounded-full h-3">
          <div
            className={`h-3 rounded-full transition-all duration-300 ${getScoreBarColor(analysis.score)}`}
            style={{ width: `${analysis.score}%` }}
          ></div>
        </div>
        
        <p className="text-xs text-gray-500 mt-2">
          {analysis.score >= 80 ? 'Excellent! Your resume is well-optimized for ATS systems.' :
           analysis.score >= 60 ? 'Good start! Some improvements can boost your score.' :
           'Needs improvement. Follow the suggestions below to increase your ATS compatibility.'}
        </p>
      </div>

      <div className="space-y-4">
        <h4 className="font-medium text-gray-900">Section Breakdown</h4>
        
        {analysis.feedback.map((section, index) => (
          <div key={index} className="border border-gray-200 rounded-lg p-3">
            <div className="flex items-center justify-between mb-2">
              <span className="font-medium text-gray-900">{section.category}</span>
              <span className={`px-2 py-1 rounded-full text-xs font-medium ${getScoreColor(section.score)}`}>
                {section.score}%
              </span>
            </div>
            
            {section.issues.length > 0 && (
              <div className="mb-2">
                {section.issues.map((issue, issueIndex) => (
                  <div key={issueIndex} className="flex items-start space-x-2 text-sm text-red-600 mb-1">
                    <XCircle className="h-4 w-4 mt-0.5 flex-shrink-0" />
                    <span>{issue}</span>
                  </div>
                ))}
              </div>
            )}
            
            {section.suggestions.length > 0 && (
              <div>
                {section.suggestions.map((suggestion, suggestionIndex) => (
                  <div key={suggestionIndex} className="flex items-start space-x-2 text-sm text-blue-600 mb-1">
                    <Lightbulb className="h-4 w-4 mt-0.5 flex-shrink-0" />
                    <span>{suggestion}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>

      <div className="mt-6">
        <h4 className="font-medium text-gray-900 mb-3">Keywords Analysis</h4>
        
        <div className="space-y-3">
          <div>
            <div className="flex items-center space-x-2 mb-2">
              <CheckCircle className="h-4 w-4 text-green-600" />
              <span className="text-sm font-medium text-gray-700">Found Keywords ({analysis.keywords.found.length})</span>
            </div>
            <div className="flex flex-wrap gap-1">
              {analysis.keywords.found.slice(0, 8).map((keyword, index) => (
                <span key={index} className="px-2 py-1 bg-green-100 text-green-800 text-xs rounded-full">
                  {keyword}
                </span>
              ))}
              {analysis.keywords.found.length > 8 && (
                <span className="px-2 py-1 bg-gray-100 text-gray-600 text-xs rounded-full">
                  +{analysis.keywords.found.length - 8} more
                </span>
              )}
            </div>
          </div>

          <div>
            <div className="flex items-center space-x-2 mb-2">
              <AlertCircle className="h-4 w-4 text-yellow-600" />
              <span className="text-sm font-medium text-gray-700">Suggested Keywords</span>
            </div>
            <div className="flex flex-wrap gap-1">
              {analysis.keywords.suggestions.map((keyword, index) => (
                <span key={index} className="px-2 py-1 bg-yellow-100 text-yellow-800 text-xs rounded-full">
                  {keyword}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};