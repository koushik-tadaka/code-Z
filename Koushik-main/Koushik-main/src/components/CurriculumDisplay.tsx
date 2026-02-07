import { BookOpen, Clock, Target, TrendingUp, Save, Check } from 'lucide-react';

interface CurriculumDisplayProps {
  curriculum: string;
  metadata?: {
    skill: string;
    educationLevel: string;
    numSemesters: number;
    weeklyHours: number;
    industryFocus: string;
  };
  onSave?: () => void;
  isSaved?: boolean;
}

export default function CurriculumDisplay({
  curriculum,
  metadata,
  onSave,
  isSaved,
}: CurriculumDisplayProps) {
  const formatCurriculum = (text: string) => {
    const lines = text.split('\n');
    return lines.map((line, index) => {
      if (line.trim().startsWith('#')) {
        const level = line.match(/^#+/)?.[0].length || 1;
        const text = line.replace(/^#+\s*/, '');
        const sizes = ['text-2xl', 'text-xl', 'text-lg', 'text-base'];
        return (
          <h3
            key={index}
            className={`${sizes[level - 1]} font-bold text-gray-800 mt-6 mb-3`}
          >
            {text}
          </h3>
        );
      } else if (line.trim().startsWith('-') || line.trim().startsWith('*')) {
        const text = line.replace(/^[-*]\s*/, '');
        return (
          <li key={index} className="ml-6 text-gray-700 mb-1">
            {text}
          </li>
        );
      } else if (line.trim().match(/^\d+\./)) {
        const text = line.replace(/^\d+\.\s*/, '');
        return (
          <li key={index} className="ml-6 text-gray-700 mb-1 list-decimal">
            {text}
          </li>
        );
      } else if (line.trim()) {
        return (
          <p key={index} className="text-gray-700 mb-2 leading-relaxed">
            {line}
          </p>
        );
      }
      return <br key={index} />;
    });
  };

  return (
    <div className="bg-white rounded-lg shadow-lg p-8 w-full max-w-4xl">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <BookOpen className="w-8 h-8 text-green-600" />
          <h2 className="text-2xl font-bold text-gray-800">Generated Curriculum</h2>
        </div>
        {onSave && (
          <button
            onClick={onSave}
            disabled={isSaved}
            className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition"
          >
            {isSaved ? (
              <>
                <Check className="w-5 h-5" />
                Saved
              </>
            ) : (
              <>
                <Save className="w-5 h-5" />
                Save Curriculum
              </>
            )}
          </button>
        )}
      </div>

      {metadata && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8 p-4 bg-blue-50 rounded-lg">
          <div className="flex items-start gap-2">
            <Target className="w-5 h-5 text-blue-600 mt-1" />
            <div>
              <p className="text-xs text-gray-600 font-medium">Skill</p>
              <p className="text-sm text-gray-800 font-semibold">{metadata.skill}</p>
            </div>
          </div>
          <div className="flex items-start gap-2">
            <TrendingUp className="w-5 h-5 text-blue-600 mt-1" />
            <div>
              <p className="text-xs text-gray-600 font-medium">Level</p>
              <p className="text-sm text-gray-800 font-semibold">{metadata.educationLevel}</p>
            </div>
          </div>
          <div className="flex items-start gap-2">
            <Clock className="w-5 h-5 text-blue-600 mt-1" />
            <div>
              <p className="text-xs text-gray-600 font-medium">Duration</p>
              <p className="text-sm text-gray-800 font-semibold">
                {metadata.numSemesters} Semester{metadata.numSemesters > 1 ? 's' : ''}
              </p>
            </div>
          </div>
          <div className="flex items-start gap-2">
            <BookOpen className="w-5 h-5 text-blue-600 mt-1" />
            <div>
              <p className="text-xs text-gray-600 font-medium">Weekly Hours</p>
              <p className="text-sm text-gray-800 font-semibold">{metadata.weeklyHours} hours</p>
            </div>
          </div>
        </div>
      )}

      <div className="prose max-w-none">
        <div className="border-t border-gray-200 pt-6">{formatCurriculum(curriculum)}</div>
      </div>
    </div>
  );
}
