import React from 'react';
import { Mail, Phone, MapPin, Linkedin, Globe, Calendar } from 'lucide-react';
import { ResumeData } from '../../types';

interface ModernTemplateProps {
  data: ResumeData;
}

export const ModernTemplate: React.FC<ModernTemplateProps> = ({ data }) => {
  const formatDate = (dateStr: string) => {
    if (!dateStr) return '';
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-US', { year: 'numeric', month: 'short' });
  };

  return (
    <div className="w-full h-full bg-white p-8 text-sm">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-4xl font-bold text-gray-900 mb-2">{data.personalInfo.fullName}</h1>
        {data.personalInfo.title && (
          <h2 className="text-xl text-blue-600 font-medium mb-4">{data.personalInfo.title}</h2>
        )}
        
        <div className="flex flex-wrap gap-4 text-gray-600">
          {data.personalInfo.email && (
            <div className="flex items-center space-x-1">
              <Mail className="h-4 w-4" />
              <span>{data.personalInfo.email}</span>
            </div>
          )}
          {data.personalInfo.phone && (
            <div className="flex items-center space-x-1">
              <Phone className="h-4 w-4" />
              <span>{data.personalInfo.phone}</span>
            </div>
          )}
          {data.personalInfo.location && (
            <div className="flex items-center space-x-1">
              <MapPin className="h-4 w-4" />
              <span>{data.personalInfo.location}</span>
            </div>
          )}
          {data.personalInfo.linkedIn && (
            <div className="flex items-center space-x-1">
              <Linkedin className="h-4 w-4" />
              <span>{data.personalInfo.linkedIn}</span>
            </div>
          )}
          {data.personalInfo.website && (
            <div className="flex items-center space-x-1">
              <Globe className="h-4 w-4" />
              <span>{data.personalInfo.website}</span>
            </div>
          )}
        </div>
      </div>

      <div className="grid grid-cols-3 gap-8">
        <div className="col-span-2 space-y-6">
          {/* Summary */}
          {data.summary && (
            <section>
              <h3 className="text-lg font-bold text-gray-900 mb-3 border-b-2 border-blue-600 pb-1">
                PROFESSIONAL SUMMARY
              </h3>
              <p className="text-gray-700 leading-relaxed">{data.summary}</p>
            </section>
          )}

          {/* Experience */}
          {data.experience.length > 0 && (
            <section>
              <h3 className="text-lg font-bold text-gray-900 mb-3 border-b-2 border-blue-600 pb-1">
                PROFESSIONAL EXPERIENCE
              </h3>
              <div className="space-y-4">
                {data.experience.map((exp) => (
                  <div key={exp.id}>
                    <div className="flex justify-between items-start mb-2">
                      <div>
                        <h4 className="font-bold text-gray-900">{exp.position}</h4>
                        <div className="text-blue-600 font-medium">{exp.company}</div>
                        {exp.location && <div className="text-gray-600">{exp.location}</div>}
                      </div>
                      <div className="text-gray-600 text-right">
                        <div className="flex items-center space-x-1">
                          <Calendar className="h-3 w-3" />
                          <span>
                            {formatDate(exp.startDate)} - {exp.current ? 'Present' : formatDate(exp.endDate)}
                          </span>
                        </div>
                      </div>
                    </div>
                    {exp.description && (
                      <p className="text-gray-700 mb-2">{exp.description}</p>
                    )}
                    {exp.achievements.length > 0 && (
                      <ul className="list-disc list-inside space-y-1 text-gray-700">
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
              <h3 className="text-lg font-bold text-gray-900 mb-3 border-b-2 border-blue-600 pb-1">
                EDUCATION
              </h3>
              <div className="space-y-3">
                {data.education.map((edu) => (
                  <div key={edu.id}>
                    <div className="flex justify-between items-start">
                      <div>
                        <h4 className="font-bold text-gray-900">{edu.degree}</h4>
                        <div className="text-blue-600">{edu.field}</div>
                        <div className="text-gray-600">{edu.institution}</div>
                        {edu.location && <div className="text-gray-600">{edu.location}</div>}
                        {edu.gpa && <div className="text-gray-600">GPA: {edu.gpa}</div>}
                      </div>
                      <div className="text-gray-600">
                        {formatDate(edu.startDate)} - {formatDate(edu.endDate)}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}
        </div>

        <div className="space-y-6">
          {/* Skills */}
          {data.skills.length > 0 && (
            <section>
              <h3 className="text-lg font-bold text-gray-900 mb-3 border-b-2 border-blue-600 pb-1">
                SKILLS
              </h3>
              <div className="space-y-3">
                {['Technical', 'Soft', 'Language', 'Tool'].map((category) => {
                  const categorySkills = data.skills.filter(skill => skill.category === category);
                  if (categorySkills.length === 0) return null;
                  
                  return (
                    <div key={category}>
                      <h4 className="font-medium text-gray-900 mb-1">{category}</h4>
                      <div className="space-y-1">
                        {categorySkills.map((skill) => (
                          <div key={skill.id} className="flex justify-between">
                            <span className="text-gray-700">{skill.name}</span>
                            <span className="text-xs text-gray-500">{skill.level}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          )}

          {/* Languages */}
          {data.languages.length > 0 && (
            <section>
              <h3 className="text-lg font-bold text-gray-900 mb-3 border-b-2 border-blue-600 pb-1">
                LANGUAGES
              </h3>
              <div className="space-y-1">
                {data.languages.map((lang) => (
                  <div key={lang.id} className="flex justify-between">
                    <span className="text-gray-700">{lang.name}</span>
                    <span className="text-xs text-gray-500">{lang.proficiency}</span>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Certifications */}
          {data.certifications.length > 0 && (
            <section>
              <h3 className="text-lg font-bold text-gray-900 mb-3 border-b-2 border-blue-600 pb-1">
                CERTIFICATIONS
              </h3>
              <div className="space-y-2">
                {data.certifications.map((cert) => (
                  <div key={cert.id}>
                    <div className="font-medium text-gray-900">{cert.name}</div>
                    <div className="text-blue-600">{cert.issuer}</div>
                    <div className="text-gray-600 text-xs">{formatDate(cert.date)}</div>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Projects */}
          {data.projects.length > 0 && (
            <section>
              <h3 className="text-lg font-bold text-gray-900 mb-3 border-b-2 border-blue-600 pb-1">
                PROJECTS
              </h3>
              <div className="space-y-3">
                {data.projects.map((project) => (
                  <div key={project.id}>
                    <div className="font-medium text-gray-900">{project.name}</div>
                    <div className="text-gray-700 text-xs mb-1">{project.description}</div>
                    {project.technologies.length > 0 && (
                      <div className="text-blue-600 text-xs">
                        {project.technologies.join(', ')}
                      </div>
                    )}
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