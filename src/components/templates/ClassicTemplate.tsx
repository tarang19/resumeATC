import React from 'react';
import { Mail, Phone, MapPin, Linkedin, Globe, Calendar } from 'lucide-react';
import { ResumeData } from '../../types';

interface ClassicTemplateProps {
  data: ResumeData;
}

export const ClassicTemplate: React.FC<ClassicTemplateProps> = ({ data }) => {
  const formatDate = (dateStr: string) => {
    if (!dateStr) return '';
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-US', { year: 'numeric', month: 'long' });
  };

  return (
    <div className="w-full h-full bg-white p-8 text-sm font-serif">
      {/* Header */}
      <div className="text-center mb-8 pb-4 border-b-2 border-gray-800">
        <h1 className="text-3xl font-bold text-gray-900 mb-2 uppercase tracking-wide">
          {data.personalInfo.fullName}
        </h1>
        {data.personalInfo.title && (
          <h2 className="text-lg text-gray-700 mb-4 italic">{data.personalInfo.title}</h2>
        )}
        
        <div className="flex flex-wrap justify-center gap-4 text-gray-600 text-xs">
          {data.personalInfo.email && (
            <div className="flex items-center space-x-1">
              <Mail className="h-3 w-3" />
              <span>{data.personalInfo.email}</span>
            </div>
          )}
          {data.personalInfo.phone && (
            <div className="flex items-center space-x-1">
              <Phone className="h-3 w-3" />
              <span>{data.personalInfo.phone}</span>
            </div>
          )}
          {data.personalInfo.location && (
            <div className="flex items-center space-x-1">
              <MapPin className="h-3 w-3" />
              <span>{data.personalInfo.location}</span>
            </div>
          )}
          {data.personalInfo.linkedIn && (
            <div className="flex items-center space-x-1">
              <Linkedin className="h-3 w-3" />
              <span>{data.personalInfo.linkedIn}</span>
            </div>
          )}
          {data.personalInfo.website && (
            <div className="flex items-center space-x-1">
              <Globe className="h-3 w-3" />
              <span>{data.personalInfo.website}</span>
            </div>
          )}
        </div>
      </div>

      <div className="space-y-6">
        {/* Summary */}
        {data.summary && (
          <section>
            <h3 className="text-base font-bold text-gray-900 mb-3 uppercase tracking-wide border-b border-gray-400 pb-1">
              Executive Summary
            </h3>
            <p className="text-gray-700 leading-relaxed text-justify">{data.summary}</p>
          </section>
        )}

        {/* Experience */}
        {data.experience.length > 0 && (
          <section>
            <h3 className="text-base font-bold text-gray-900 mb-3 uppercase tracking-wide border-b border-gray-400 pb-1">
              Professional Experience
            </h3>
            <div className="space-y-4">
              {data.experience.map((exp) => (
                <div key={exp.id}>
                  <div className="flex justify-between items-start mb-2">
                    <div className="flex-1">
                      <h4 className="font-bold text-gray-900 uppercase">{exp.position}</h4>
                      <div className="text-gray-700 font-medium">{exp.company}</div>
                      {exp.location && <div className="text-gray-600 italic">{exp.location}</div>}
                    </div>
                    <div className="text-gray-600 text-right">
                      <div className="font-medium">
                        {formatDate(exp.startDate)} - {exp.current ? 'Present' : formatDate(exp.endDate)}
                      </div>
                    </div>
                  </div>
                  {exp.description && (
                    <p className="text-gray-700 mb-2 text-justify">{exp.description}</p>
                  )}
                  {exp.achievements.length > 0 && (
                    <ul className="list-disc list-inside space-y-1 text-gray-700 ml-4">
                      {exp.achievements.map((achievement, index) => (
                        <li key={index}>{achievement}</li>
                      ))}
                    </ul>
                  )}
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Education */}
        {data.education.length > 0 && (
          <section>
            <h3 className="text-base font-bold text-gray-900 mb-3 uppercase tracking-wide border-b border-gray-400 pb-1">
              Education
            </h3>
            <div className="space-y-3">
              {data.education.map((edu) => (
                <div key={edu.id}>
                  <div className="flex justify-between items-start">
                    <div>
                      <h4 className="font-bold text-gray-900">{edu.degree}</h4>
                      <div className="text-gray-700">{edu.field}</div>
                      <div className="text-gray-600 italic">{edu.institution}</div>
                      {edu.location && <div className="text-gray-600">{edu.location}</div>}
                      {edu.gpa && <div className="text-gray-600">Grade Point Average: {edu.gpa}</div>}
                    </div>
                    <div className="text-gray-600 font-medium">
                      {formatDate(edu.startDate)} - {formatDate(edu.endDate)}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Skills */}
        {data.skills.length > 0 && (
          <section>
            <h3 className="text-base font-bold text-gray-900 mb-3 uppercase tracking-wide border-b border-gray-400 pb-1">
              Core Competencies
            </h3>
            <div className="grid grid-cols-2 gap-4">
              {['Technical', 'Soft', 'Language', 'Tool'].map((category) => {
                const categorySkills = data.skills.filter(skill => skill.category === category);
                if (categorySkills.length === 0) return null;
                
                return (
                  <div key={category}>
                    <h4 className="font-bold text-gray-900 mb-1 uppercase text-xs">{category} Skills</h4>
                    <div className="space-y-1">
                      {categorySkills.map((skill) => (
                        <div key={skill.id} className="text-gray-700">
                          {skill.name} <span className="text-gray-500 text-xs">({skill.level})</span>
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        )}

        <div className="grid grid-cols-2 gap-8">
          {/* Certifications */}
          {data.certifications.length > 0 && (
            <section>
              <h3 className="text-base font-bold text-gray-900 mb-3 uppercase tracking-wide border-b border-gray-400 pb-1">
                Certifications
              </h3>
              <div className="space-y-2">
                {data.certifications.map((cert) => (
                  <div key={cert.id}>
                    <div className="font-bold text-gray-900">{cert.name}</div>
                    <div className="text-gray-700">{cert.issuer}</div>
                    <div className="text-gray-600 text-xs">{formatDate(cert.date)}</div>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Languages */}
          {data.languages.length > 0 && (
            <section>
              <h3 className="text-base font-bold text-gray-900 mb-3 uppercase tracking-wide border-b border-gray-400 pb-1">
                Languages
              </h3>
              <div className="space-y-1">
                {data.languages.map((lang) => (
                  <div key={lang.id} className="flex justify-between">
                    <span className="text-gray-700">{lang.name}</span>
                    <span className="text-gray-500 text-xs">{lang.proficiency}</span>
                  </div>
                ))}
              </div>
            </section>
          )}
        </div>
      </div>
    </div>
  );
};