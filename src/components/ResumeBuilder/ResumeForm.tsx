import React from 'react';
import { PersonalInfoForm } from './forms/PersonalInfoForm';
import { SummaryForm } from './forms/SummaryForm';
import { ExperienceForm } from './forms/ExperienceForm';
import { EducationForm } from './forms/EducationForm';
import { SkillsForm } from './forms/SkillsForm';
import { ResumeData } from '../../types';

interface ResumeFormProps {
  resumeData: ResumeData;
  onChange: (data: ResumeData) => void;
}

export const ResumeForm: React.FC<ResumeFormProps> = ({ resumeData, onChange }) => {
  const updateSection = (section: keyof ResumeData, data: any) => {
    onChange({
      ...resumeData,
      [section]: data
    });
  };

  return (
    <div className="space-y-8">
      <PersonalInfoForm
        data={resumeData.personalInfo}
        onChange={(data) => updateSection('personalInfo', data)}
      />
      
      <SummaryForm
        data={resumeData.summary}
        onChange={(data) => updateSection('summary', data)}
      />
      
      <ExperienceForm
        data={resumeData.experience}
        onChange={(data) => updateSection('experience', data)}
      />
      
      <EducationForm
        data={resumeData.education}
        onChange={(data) => updateSection('education', data)}
      />
      
      <SkillsForm
        data={resumeData.skills}
        onChange={(data) => updateSection('skills', data)}
      />
    </div>
  );
};