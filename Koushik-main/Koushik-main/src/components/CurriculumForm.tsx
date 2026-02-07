import { useState } from 'react';
import { GraduationCap, Loader2 } from 'lucide-react';

interface CurriculumFormProps {
  onGenerate: (data: FormData) => Promise<void>;
  isGenerating: boolean;
}

export interface FormData {
  skill: string;
  educationLevel: string;
  numSemesters: number;
  weeklyHours: number;
  industryFocus: string;
}

const educationLevels = ['Beginner', 'Intermediate', 'Advanced', 'Expert'];
const industryOptions = [
  'Technology',
  'Healthcare',
  'Finance',
  'Education',
  'Manufacturing',
  'Retail',
  'Media & Entertainment',
  'Other',
];

export default function CurriculumForm({ onGenerate, isGenerating }: CurriculumFormProps) {
  const [formData, setFormData] = useState<FormData>({
    skill: '',
    educationLevel: 'Beginner',
    numSemesters: 1,
    weeklyHours: 10,
    industryFocus: 'Technology',
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await onGenerate(formData);
  };

  return (
    <div className="bg-white rounded-lg shadow-lg p-8 w-full max-w-2xl">
      <div className="flex items-center gap-3 mb-6">
        <GraduationCap className="w-8 h-8 text-blue-600" />
        <h2 className="text-2xl font-bold text-gray-800">Generate Curriculum</h2>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Skill / Subject *
          </label>
          <input
            type="text"
            required
            value={formData.skill}
            onChange={(e) => setFormData({ ...formData, skill: e.target.value })}
            placeholder="e.g., Web Development, Data Science, Digital Marketing"
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition"
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Education Level *
            </label>
            <select
              required
              value={formData.educationLevel}
              onChange={(e) => setFormData({ ...formData, educationLevel: e.target.value })}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition"
            >
              {educationLevels.map((level) => (
                <option key={level} value={level}>
                  {level}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Industry Focus *
            </label>
            <select
              required
              value={formData.industryFocus}
              onChange={(e) => setFormData({ ...formData, industryFocus: e.target.value })}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition"
            >
              {industryOptions.map((industry) => (
                <option key={industry} value={industry}>
                  {industry}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Number of Semesters *
            </label>
            <input
              type="number"
              required
              min="1"
              max="8"
              value={formData.numSemesters}
              onChange={(e) =>
                setFormData({ ...formData, numSemesters: parseInt(e.target.value) })
              }
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Weekly Hours *
            </label>
            <input
              type="number"
              required
              min="1"
              max="40"
              value={formData.weeklyHours}
              onChange={(e) =>
                setFormData({ ...formData, weeklyHours: parseInt(e.target.value) })
              }
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={isGenerating}
          className="w-full bg-blue-600 text-white py-3 px-6 rounded-lg font-medium hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition flex items-center justify-center gap-2"
        >
          {isGenerating ? (
            <>
              <Loader2 className="w-5 h-5 animate-spin" />
              Generating Curriculum...
            </>
          ) : (
            'Generate Curriculum'
          )}
        </button>
      </form>
    </div>
  );
}
