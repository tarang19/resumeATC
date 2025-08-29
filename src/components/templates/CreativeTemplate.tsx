import React from 'react';
import { Mail, Phone, MapPin, Linkedin, Globe, Calendar, Award, Code, Users, Globe2 } from 'lucide-react';
import { ResumeData } from '../../types';

interface CreativeTemplateProps {
  data: ResumeData;
}

export const CreativeTemplate: React.FC<CreativeTemplateProps> = ({ data }) => {
  const formatDate = (dateStr: string) => {
    if (!dateStr) return '';
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-US', { year: 'numeric', month: 'short' });
  };

  return (
    <div className="w-full h-full bg-white flex text-sm">
      {/* Left Sidebar */}
      <div className="w-1/3 bg-gradient-to-b from-purple-600 to-blue-600 text-white p-6">
        <div className="mb-6">
          <div className="w-20 h-20 bg-white rounded-full mx-auto mb-4 flex items-center justify-center">
            <span className="text-2xl font-bold text-purple-600">
              {data.personalInfo.fullName.split(' ').map(n => n[0]).join('')}
            </span>
          </div>
          <h1 className="text-2xl font-bold text-center mb-2">{data.personalInfo.fullName}</h1>
          {data.personalInfo.title && (
            <h2 className="text-lg text-center opacity-90 font-light">{data.personalInfo.title}</h2>
          )}
        </div>

        {/* Contact */}
        <div className="mb-6">
          <h3 className="text-lg font-bold mb-3 flex items-center">
            <div className="w-6 h-6 bg-white rounded-full flex items-center justify-center mr-2">
              <Mail className="h-3 w-3 text-purple-600" />
            </div>
            CONTACT
          </h3>
          <div className="space-y-2 text-sm">
            {data.personalInfo.email && (
              <div className="flex items-center space-x-2">
                <Mail className="h-3 w-3 opacity-75" />
                <span className="break-all">{data.personalInfo.email}</span>
              </div>
            )}
            {data.personalInfo.phone && (
              <div className="flex items-center space-x-2">
                <Phone className="h-3 w-3 opacity-75" />
                <span>{data.personalInfo.phone}</span>
              </div>
            )}
            {data.personalInfo.location && (
              <div className="flex items-center space-x-2">
                <MapPin className="h-3 w-3 opacity-75" />
                <span>{data.personalInfo.location}</span>
              </div>
            )}
            {data.personalInfo.linkedIn && (
              <div className="flex items-center space-x-2">
                <Linkedin className="h-3 w-3 opacity-75" />
                <span className="break-all">{data.personalInfo.linkedIn}</span>
              </div>
            )}
            {data.personalInfo.website && (
              <div className="flex items-center space-x-2">
                <Globe className="h-3 w-3 opacity-75" />
                <span className="break-all">{data.personalInfo.website}</span>
              </div>
            )}
          </div>
        </div>

        {/* Skills */}
        {data.skills.length > 0 && (
          <div className="mb-6">
            <h3 className="text-lg font-bold mb-3 flex items-center">
              <div className="w-6 h-6 bg-white rounded-full flex items-center justify-center mr-2">
                <Code className="h-3 w-3 text-purple-600" />
              </div>
              SKILLS
            </h3>
            <div className="space-y-3">
              {['Technical', 'Soft', 'Language', 'Tool'].map((category) => {
                const categorySkills = data.skills.filter(skill => skill.category === category);
                if (categorySkills.length === 0) return null;
                
                return (
                  <div key={category}>
                    <h4 className="font-medium text-xs uppercase tracking-wide opacity-90 mb-2">{category}</h4>
                    <div className="space-y-2">
                      {categorySkills.map((skill) => (
                        <div key={skill.id}>
                          <div className="flex justify-between text-xs mb-1">
                            <span>{skill.name}</span>
                            <span className="opacity-75">{skill.level}</span>
                          </div>
                          <div className="w-full bg-white bg-opacity-20 rounded-full h-1">
                            <div 
                              className="bg-white rounded-full h-1 transition-all"
                              style={{ 
                                width: skill.level === 'Expert' ? '100%' : 
                                       skill.level === 'Advanced' ? '80%' :
                                       skill.level === 'Intermediate' ? '60%' : '40%'
                              }}
                            ></div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Languages */}
        {data.languages.length > 0 && (
          <div className="mb-6">
            <h3 className="text-lg font-bold mb-3 flex items-center">
              <div className="w-6 h-6 bg-white rounded-full flex items-center justify-center mr-2">
                <Globe2 className="h-3 w-3 text-purple-600" />
              </div>
              LANGUAGES
            </h3>
            <div className="space-y-2 text-sm">
              {data.languages.map((lang) => (
                <div key={lang.id} className="flex justify-between">
                  <span>{lang.name}</span>
                  <span className="opacity-75 text-xs">{lang.proficiency}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Certifications */}
        {data.certifications.length > 0 && (
          <div className="mb-6">
            <h3 className="text-lg font-bold mb-3 flex items-center">
              <div className="w-6 h-6 bg-white rounded-full flex items-center justify-center mr-2">
                <Award className="h-3 w-3 text-purple-600" />
              </div>
              CERTIFICATIONS
            </h3>
            <div className="space-y-2 text-xs">
              {data.certifications.map((cert) => (
                <div key={cert.id}>
                  <div className="font-medium">{cert.name}</div>
                  <div className="opacity-75">{cert.issuer}</div>
                  <div className="opacity-60">{formatDate(cert.date)}</div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Main Content */}
      <div className="flex-1 p-8">
        {/* Summary */}
        {data.summary && (
          <section className="mb-8">
            <h3 className="text-2xl font-bold text-gray-900 mb-4 relative">
              <span className="bg-gradient-to-r from-purple-600 to-blue-600 bg-clip-text text-transparent">
                ABOUT ME
              </span>
              <div className="absolute bottom-0 left-0 w-12 h-1 bg-gradient-to-r from-purple-600 to-blue-600 rounded"></div>
            </h3>
            <p className="text-gray-700 leading-relaxed">{data.summary}</p>
          </section>
        )}

        {/* Experience */}
        {data.experience.length > 0 && (
          <section className="mb-8">
            <h3 className="text-2xl font-bold text-gray-900 mb-4 relative">
              <span className="bg-gradient-to-r from-purple-600 to-blue-600 bg-clip-text text-transparent">
                EXPERIENCE
              </span>
              <div className="absolute bottom-0 left-0 w-12 h-1 bg-gradient-to-r from-purple-600 to-blue-600 rounded"></div>
            </h3>
            <div className="space-y-6">
              {data.experience.map((exp, index) => (
                <div key={exp.id} className="relative">
                  <div className="absolute left-0 top-2 w-3 h-3 bg-gradient-to-br from-purple-600 to-blue-600 rounded-full"></div>
                  <div className="ml-6 pl-4 border-l-2 border-gray-200">
                    <div className="flex justify-between items-start mb-2">
                      <div>
                        <h4 className="text-lg font-bold text-gray-900">{exp.position}</h4>
                        <div className="text-purple-600 font-medium">{exp.company}</div>
                        {exp.location && <div className="text-gray-600 text-sm">{exp.location}</div>}
                      </div>
                      <div className="text-gray-600 text-sm bg-gray-100 px-3 py-1 rounded-full">
                        {formatDate(exp.startDate)} - {exp.current ? 'Present' : formatDate(exp.endDate)}
                      </div>
                    </div>
                    {exp.description && (
                      <p className="text-gray-700 mb-3">{exp.description}</p>
                    )}
                    {exp.achievements.length > 0 && (
                      <ul className="list-disc list-inside space-y-1 text-gray-700">
                        {exp.achievements.map((achievement, achIndex) => (
                          <li key={achIndex} className="text-sm">{achievement}</li>
                        ))}
                      </ul>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Education */}
        {data.education.length > 0 && (
          <section className="mb-8">
            <h3 className="text-2xl font-bold text-gray-900 mb-4 relative">
              <span className="bg-gradient-to-r from-purple-600 to-blue-600 bg-clip-text text-transparent">
                EDUCATION
              </span>
              <div className="absolute bottom-0 left-0 w-12 h-1 bg-gradient-to-r from-purple-600 to-blue-600 rounded"></div>
            </h3>
            <div className="space-y-4">
              {data.education.map((edu) => (
                <div key={edu.id} className="relative">
                  <div className="absolute left-0 top-2 w-3 h-3 bg-gradient-to-br from-purple-600 to-blue-600 rounded-full"></div>
                  <div className="ml-6 pl-4 border-l-2 border-gray-200">
                    <div className="flex justify-between items-start">
                      <div>
                        <h4 className="font-bold text-gray-900">{edu.degree}</h4>
                        <div className="text-purple-600">{edu.field}</div>
                        <div className="text-gray-600">{edu.institution}</div>
                        {edu.location && <div className="text-gray-600 text-sm">{edu.location}</div>}
                        {edu.gpa && <div className="text-gray-600 text-sm">GPA: {edu.gpa}</div>}
                      </div>
                      <div className="text-gray-600 text-sm bg-gray-100 px-3 py-1 rounded-full">
                        {formatDate(edu.startDate)} - {formatDate(edu.endDate)}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Projects */}
        {data.projects.length > 0 && (
          <section>
            <h3 className="text-2xl font-bold text-gray-900 mb-4 relative">
              <span className="bg-gradient-to-r from-purple-600 to-blue-600 bg-clip-text text-transparent">
                PROJECTS
              </span>
              <div className="absolute bottom-0 left-0 w-12 h-1 bg-gradient-to-r from-purple-600 to-blue-600 rounded"></div>
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {data.projects.map((project) => (
                <div key={project.id} className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow">
                  <h4 className="font-bold text-gray-900 mb-2">{project.name}</h4>
                  <p className="text-gray-700 text-sm mb-3">{project.description}</p>
                  {project.technologies.length > 0 && (
                    <div className="flex flex-wrap gap-1">
                      {project.technologies.map((tech, index) => (
                        <span key={index} className="px-2 py-1 bg-gradient-to-r from-purple-100 to-blue-100 text-purple-800 text-xs rounded-full">
                          {tech}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
};