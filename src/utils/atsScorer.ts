import { ResumeData } from '../types';

export interface ATSAnalysis {
  score: number;
  feedback: {
    category: string;
    score: number;
    issues: string[];
    suggestions: string[];
  }[];
  keywords: {
    found: string[];
    missing: string[];
    suggestions: string[];
  };
}

const ATS_KEYWORDS = [
  'leadership', 'management', 'team', 'project', 'strategic', 'analysis',
  'development', 'implementation', 'optimization', 'collaboration',
  'innovation', 'problem-solving', 'communication', 'results',
  'achievement', 'growth', 'improvement', 'efficiency', 'quality',
  'customer', 'client', 'stakeholder', 'business', 'technical',
  'data', 'software', 'technology', 'digital', 'process'
];

export const calculateATSScore = (resumeData: ResumeData): ATSAnalysis => {
  const feedback = [];
  let totalScore = 0;

  // Personal Information Analysis
  const personalScore = analyzePersonalInfo(resumeData.personalInfo);
  feedback.push(personalScore);
  totalScore += personalScore.score;

  // Summary Analysis
  const summaryScore = analyzeSummary(resumeData.summary);
  feedback.push(summaryScore);
  totalScore += summaryScore.score;

  // Experience Analysis
  const experienceScore = analyzeExperience(resumeData.experience);
  feedback.push(experienceScore);
  totalScore += experienceScore.score;

  // Education Analysis
  const educationScore = analyzeEducation(resumeData.education);
  feedback.push(educationScore);
  totalScore += educationScore.score;

  // Skills Analysis
  const skillsScore = analyzeSkills(resumeData.skills);
  feedback.push(skillsScore);
  totalScore += skillsScore.score;

  // Keyword Analysis
  const keywords = analyzeKeywords(resumeData);

  const finalScore = Math.round(totalScore / feedback.length);

  return {
    score: finalScore,
    feedback,
    keywords
  };
};

const analyzePersonalInfo = (personalInfo: any) => {
  const issues = [];
  const suggestions = [];
  let score = 100;

  if (!personalInfo.fullName) {
    issues.push('Missing full name');
    suggestions.push('Add your full name to the contact section');
    score -= 20;
  }

  if (!personalInfo.email) {
    issues.push('Missing email address');
    suggestions.push('Include a professional email address');
    score -= 20;
  }

  if (!personalInfo.phone) {
    issues.push('Missing phone number');
    suggestions.push('Add your phone number for easy contact');
    score -= 15;
  }

  if (!personalInfo.location) {
    issues.push('Missing location');
    suggestions.push('Include your city and state/country');
    score -= 10;
  }

  if (!personalInfo.linkedIn) {
    suggestions.push('Consider adding your LinkedIn profile');
    score -= 5;
  }

  return {
    category: 'Contact Information',
    score: Math.max(0, score),
    issues,
    suggestions
  };
};

const analyzeSummary = (summary: string) => {
  const issues = [];
  const suggestions = [];
  let score = 100;

  if (!summary || summary.length < 50) {
    issues.push('Missing or too short professional summary');
    suggestions.push('Add a compelling summary of 2-3 sentences highlighting your key qualifications');
    score -= 40;
  } else if (summary.length > 300) {
    issues.push('Summary is too long');
    suggestions.push('Keep your summary concise (2-3 sentences)');
    score -= 20;
  }

  const keywordCount = ATS_KEYWORDS.filter(keyword => 
    summary.toLowerCase().includes(keyword.toLowerCase())
  ).length;

  if (keywordCount < 3) {
    suggestions.push('Include more relevant industry keywords in your summary');
    score -= 15;
  }

  return {
    category: 'Professional Summary',
    score: Math.max(0, score),
    issues,
    suggestions
  };
};

const analyzeExperience = (experience: any[]) => {
  const issues = [];
  const suggestions = [];
  let score = 100;

  if (experience.length === 0) {
    issues.push('No work experience listed');
    suggestions.push('Add your work experience with detailed descriptions');
    score -= 50;
  } else {
    experience.forEach((job, index) => {
      if (!job.description || job.description.length < 100) {
        issues.push(`Job ${index + 1} needs more detailed description`);
        suggestions.push('Include specific achievements and responsibilities with quantifiable results');
        score -= 20;
      }

      if (!job.achievements || job.achievements.length === 0) {
        suggestions.push(`Add specific achievements for ${job.position} role`);
        score -= 10;
      }
    });
  }

  return {
    category: 'Work Experience',
    score: Math.max(0, score),
    issues,
    suggestions
  };
};

const analyzeEducation = (education: any[]) => {
  const issues = [];
  const suggestions = [];
  let score = 100;

  if (education.length === 0) {
    issues.push('No education listed');
    suggestions.push('Add your educational background');
    score -= 30;
  }

  return {
    category: 'Education',
    score: Math.max(0, score),
    issues,
    suggestions
  };
};

const analyzeSkills = (skills: any[]) => {
  const issues = [];
  const suggestions = [];
  let score = 100;

  if (skills.length < 5) {
    issues.push('Too few skills listed');
    suggestions.push('Add more relevant skills (aim for 8-12 skills)');
    score -= 30;
  } else if (skills.length > 20) {
    issues.push('Too many skills listed');
    suggestions.push('Focus on your most relevant and strongest skills');
    score -= 15;
  }

  const technicalSkills = skills.filter(skill => skill.category === 'Technical');
  if (technicalSkills.length === 0) {
    suggestions.push('Consider adding technical skills relevant to your field');
    score -= 10;
  }

  return {
    category: 'Skills',
    score: Math.max(0, score),
    issues,
    suggestions
  };
};

const analyzeKeywords = (resumeData: ResumeData) => {
  const resumeText = [
    resumeData.summary,
    ...resumeData.experience.map(exp => exp.description),
    ...resumeData.skills.map(skill => skill.name)
  ].join(' ').toLowerCase();

  const foundKeywords = ATS_KEYWORDS.filter(keyword => 
    resumeText.includes(keyword.toLowerCase())
  );

  const missingKeywords = ATS_KEYWORDS.filter(keyword => 
    !resumeText.includes(keyword.toLowerCase())
  ).slice(0, 10);

  const suggestions = [
    'leadership experience', 'project management', 'data analysis',
    'team collaboration', 'strategic planning', 'process improvement',
    'client relationships', 'problem solving', 'technical expertise'
  ];

  return {
    found: foundKeywords,
    missing: missingKeywords,
    suggestions: suggestions.slice(0, 5)
  };
};