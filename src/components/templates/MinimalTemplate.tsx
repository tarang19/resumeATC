import React from 'react';
import { Mail, Phone, MapPin, Linkedin, Globe, Calendar } from 'lucide-react';
import { ResumeData } from '../../types';

interface MinimalTemplateProps {
  data: ResumeData;
}

export const MinimalTemplate: React.FC<MinimalTemplateProps> = ({ data }) => {
  const formatDate = (dateStr: string) => {
    if (!dateStr) return '';
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-US', { year: 'numeric', month: 'short' });
  };

  return (
    <div className="w-full h-full bg-white p-8 text-sm">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-light text-gray-900 mb-1">{data.personalInfo.fullName}</h1>
        {data.personalInfo.title && (
          <h2 className="text-lg text-gray-600 mb-4 font-light">{data.personalInfo.title}</h2>
        )}
        
        <div className="flex flex-wrap gap-6 text-gray-600 text-sm">
          {data.personalInfo.email && (
            <span>{data.personalInfo.email}</span>
          )}
          {data.personalInfo.phone && (
            <span>{data.personalInfo.phone}</span>
          )}
          {data.personalInfo.location && (
            <span>{data.personalInfo.location}</span>
          )}
          {data.personalInfo.linkedIn && (
            <span>{data.personalInfo.linkedIn}</span>
          )}
          {data.personalInfo.website && (
            <span>{data.personalInfo.website}</span>
          )}
        </div>
      </div>

      <div className="space-y-8">
        {/* Summary */}
        {data.summary && (
          <section>
            <p className="text-gray-700 leading-relaxed">{data.summary}</p>
          </section>
        )}

        {/* Experience */}
        {data.experience.length > 0 && (
          <section>
            <h3 className="text-lg font-light text-gray-900 mb-4 uppercase tracking-widest">
              Experience
            </h3>
            <div className="space-y-6">
              {data.experience.map((exp) => (
                <div key={exp.id}>
                  <div className="mb-2">
                    <div className="flex justify-between items-baseline mb-1">
                      <h4 className="font-medium text-gray-900">{exp.position}</h4>
                      <span className="text-gray-500 text-xs">
                        {formatDate(exp.startDate)} — {exp.current ? 'Present' : formatDate(exp.endDate)}
                      </span>
                    </div>
                    <div className="text-gray-600">
                      {exp.company}{exp.location && `, ${exp.location}`}
                    </div>
                  </div>
                  {exp.description && (
                    <p className="text-gray-700 mb-2 text-sm">{exp.description}</p>
                  )}
                  {exp.achievements.length > 0 && (
                    <ul className="space-y-1 text-gray-700 text-sm">
                      {exp.achievements.map((achievement, index) => (
                        <li key={index} className="flex">
                          <span className="mr-2 text-gray-400">—</span>
                          <span>{achievement}</span>
                        </li>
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
            <h3 className="text-lg font-light text-gray-900 mb-4 uppercase tracking-widest">
              Education
            </h3>
            <div className="space-y-4">
              {data.education.map((edu) => (
                <div key={edu.id}>
                  <div className="flex justify-between items-baseline mb-1">
                    <h4 className="font-medium text-gray-900">{edu.degree}</h4>
                    <span className="text-gray-500 text-xs">
                      {formatDate(edu.startDate)} — {formatDate(edu.endDate)}
                    </span>
                  </div>
                  <div className="text-gray-600">
                    {edu.field && `${edu.field}, `}{edu.institution}
                    {edu.location && `, ${edu.location}`}
                  </div>
                  {edu.gpa && (
                    <div className="text-gray-500 text-sm">GPA: {edu.gpa}</div>
                  )}
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Skills */}
        {data.skills.length > 0 && (
          <section>
            <h3 className="text-lg font-light text-gray-900 mb-4 uppercase tracking-widest">
              Skills
            </h3>
            <div className="grid grid-cols-2 gap-6">
              {['Technical', 'Soft', 'Language', 'Tool'].map((category) => {
                const categorySkills = data.skills.filter(skill => skill.category === category);
                if (categorySkills.length === 0) return null;
                
                return (
                  <div key={category}>
                    <h4 className="font-medium text-gray-900 mb-2 text-sm uppercase tracking-wide">
                      {category}
                    </h4>
                    <div className="space-y-1">
                      {categorySkills.map((skill) => (
                        <div key={skill.id} className="text-gray-700 text-sm">
                          {skill.name}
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
          {/* Projects */}
          {data.projects.length > 0 && (
            <section>
              <h3 className="text-lg font-light text-gray-900 mb-4 uppercase tracking-widest">
                Projects
              </h3>
              <div className="space-y-4">
                {data.projects.map((project) => (
                  <div key={project.id}>
                    <h4 className="font-medium text-gray-900 mb-1">{project.name}</h4>
                    <p className="text-gray-700 text-sm mb-2">{project.description}</p>
                    {project.technologies.length > 0 && (
                      <div className="text-gray-500 text-xs">
                        {project.technologies.join(', ')}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Languages & Certifications */}
          <div className="space-y-6">
            {data.languages.length > 0 && (
              <section>
                <h3 className="text-lg font-light text-gray-900 mb-4 uppercase tracking-widest">
                  Languages
                </h3>
                <div className="space-y-1">
                  {data.languages.map((lang) => (
                    <div key={lang.id} className="flex justify-between text-sm">
                      <span className="text-gray-700">{lang.name}</span>
                      <span className="text-gray-500">{lang.proficiency}</span>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {data.certifications.length > 0 && (
              <section>
                <h3 className="text-lg font-light text-gray-900 mb-4 uppercase tracking-widest">
                  Certifications
                </h3>
                <div className="space-y-2">
                  {data.certifications.map((cert) => (
                    <div key={cert.id}>
                      <div className="font-medium text-gray-900 text-sm">{cert.name}</div>
                      <div className="text-gray-600 text-xs">{cert.issuer}</div>
                      <div className="text-gray-500 text-xs">{formatDate(cert.date)}</div>
                    </div>
                  ))}
                </div>
              </section>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};