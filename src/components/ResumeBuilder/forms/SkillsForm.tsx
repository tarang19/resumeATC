import React, { useState } from 'react';
import { Star, Plus, Trash2 } from 'lucide-react';
import { Skill } from '../../../types';

interface SkillsFormProps {
  data: Skill[];
  onChange: (data: Skill[]) => void;
}

const skillLevels: Skill['level'][] = ['Beginner', 'Intermediate', 'Advanced', 'Expert'];
const skillCategories: Skill['category'][] = ['Technical', 'Soft', 'Language', 'Tool'];

export const SkillsForm: React.FC<SkillsFormProps> = ({ data, onChange }) => {
  const [newSkill, setNewSkill] = useState({ name: '', level: 'Intermediate' as Skill['level'], category: 'Technical' as Skill['category'] });

  const addSkill = () => {
    if (newSkill.name.trim()) {
      const skill: Skill = {
        id: Math.random().toString(36).substr(2, 9),
        name: newSkill.name.trim(),
        level: newSkill.level,
        category: newSkill.category
      };
      onChange([...data, skill]);
      setNewSkill({ name: '', level: 'Intermediate', category: 'Technical' });
    }
  };

  const removeSkill = (id: string) => {
    onChange(data.filter(skill => skill.id !== id));
  };

  const getLevelColor = (level: Skill['level']) => {
    switch (level) {
      case 'Expert': return 'bg-green-100 text-green-800';
      case 'Advanced': return 'bg-blue-100 text-blue-800';
      case 'Intermediate': return 'bg-yellow-100 text-yellow-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getCategoryColor = (category: Skill['category']) => {
    switch (category) {
      case 'Technical': return 'bg-purple-100 text-purple-800';
      case 'Soft': return 'bg-green-100 text-green-800';
      case 'Language': return 'bg-blue-100 text-blue-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      addSkill();
    }
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
      <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
        <Star className="h-5 w-5 mr-2" />
        Skills
      </h3>

      <div className="mb-6 p-4 bg-gray-50 rounded-lg">
        <h4 className="font-medium text-gray-900 mb-3">Add New Skill</h4>
        <div className="flex flex-wrap gap-3">
          <input
            type="text"
            value={newSkill.name}
            onChange={(e) => setNewSkill(prev => ({ ...prev, name: e.target.value }))}
            onKeyPress={handleKeyPress}
            className="flex-1 min-w-48 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            placeholder="Skill name (e.g., JavaScript, Leadership)"
          />
          
          <select
            value={newSkill.category}
            onChange={(e) => setNewSkill(prev => ({ ...prev, category: e.target.value as Skill['category'] }))}
            className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            {skillCategories.map(category => (
              <option key={category} value={category}>{category}</option>
            ))}
          </select>

          <select
            value={newSkill.level}
            onChange={(e) => setNewSkill(prev => ({ ...prev, level: e.target.value as Skill['level'] }))}
            className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            {skillLevels.map(level => (
              <option key={level} value={level}>{level}</option>
            ))}
          </select>

          <button
            onClick={addSkill}
            className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            <Plus className="h-4 w-4" />
            <span>Add</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
        {data.map((skill) => (
          <div
            key={skill.id}
            className="flex items-center justify-between p-3 border border-gray-200 rounded-lg bg-white"
          >
            <div className="flex-1">
              <div className="font-medium text-gray-900">{skill.name}</div>
              <div className="flex items-center space-x-2 mt-1">
                <span className={`px-2 py-1 rounded-full text-xs font-medium ${getCategoryColor(skill.category)}`}>
                  {skill.category}
                </span>
                <span className={`px-2 py-1 rounded-full text-xs font-medium ${getLevelColor(skill.level)}`}>
                  {skill.level}
                </span>
              </div>
            </div>
            <button
              onClick={() => removeSkill(skill.id)}
              className="ml-2 text-red-600 hover:text-red-700"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        ))}
      </div>

      {data.length === 0 && (
        <div className="text-center py-8 text-gray-500">
          <Star className="h-12 w-12 mx-auto mb-2 opacity-50" />
          <p>No skills added yet</p>
          <p className="text-sm">Add your professional and technical skills above</p>
        </div>
      )}

      <div className="mt-6 p-4 bg-blue-50 rounded-lg">
        <h4 className="font-medium text-blue-900 mb-2">Skills Tip</h4>
        <p className="text-sm text-blue-700">
          Include 8-12 relevant skills that match your target job requirements. Use a mix of technical and soft skills for the best ATS optimization.
        </p>
      </div>
    </div>
  );
};