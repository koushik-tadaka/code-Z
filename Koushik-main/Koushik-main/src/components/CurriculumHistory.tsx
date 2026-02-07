import { History, Clock, BookOpen, Eye, Trash2 } from 'lucide-react';
import { Curriculum } from '../lib/supabase';

interface CurriculumHistoryProps {
  curricula: Curriculum[];
  recentActivity: Curriculum[];
  onSelect: (curriculum: Curriculum) => void;
  isLoading: boolean;
}

export default function CurriculumHistory({
  curricula,
  recentActivity,
  onSelect,
  isLoading,
}: CurriculumHistoryProps) {
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return new Intl.DateTimeFormat('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(date);
  };

  const HistoryCard = ({ curriculum, isSaved }: { curriculum: Curriculum; isSaved: boolean }) => (
    <div
      className="border border-gray-200 rounded-lg p-4 hover:border-orange-400 hover:shadow-md transition cursor-pointer"
      onClick={() => onSelect(curriculum)}
    >
      <div className="flex items-start justify-between">
        <div className="flex items-start gap-3 flex-1">
          <BookOpen className="w-5 h-5 text-orange-600 mt-1 flex-shrink-0" />
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-1">
              <h3 className="font-semibold text-gray-900">{curriculum.skill}</h3>
              {isSaved ? (
                <span className="inline-block px-2 py-1 text-xs font-bold bg-green-100 text-green-800 rounded">
                  ✓ SAVED
                </span>
              ) : (
                <span className="inline-block px-2 py-1 text-xs font-bold bg-yellow-100 text-yellow-800 rounded">
                  ⚠ UNSAVED
                </span>
              )}
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-2 text-sm text-gray-600">
              <div>
                <span className="block text-xs text-gray-500">Level</span>
                <span className="font-medium">{curriculum.education_level}</span>
              </div>
              <div>
                <span className="block text-xs text-gray-500">Semesters</span>
                <span className="font-medium">{curriculum.num_semesters}</span>
              </div>
              <div>
                <span className="block text-xs text-gray-500">Weekly Hours</span>
                <span className="font-medium">{curriculum.weekly_hours}</span>
              </div>
              <div>
                <span className="block text-xs text-gray-500">Industry</span>
                <span className="font-medium">{curriculum.industry_focus}</span>
              </div>
            </div>
          </div>
        </div>
        <div className="text-right flex-shrink-0 ml-4">
          <div className="flex items-center gap-2 mb-2">
            <Clock className="w-4 h-4 text-gray-400" />
            <div className="text-xs text-gray-500">
              <div>{formatDate(curriculum.created_at)}</div>
              <div className="text-xs text-gray-400">{isSaved ? 'Saved' : 'Created'}</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div className="bg-white rounded-lg shadow-lg p-8 w-full max-w-4xl">
      <div className="flex items-center gap-3 mb-6">
        <History className="w-8 h-8 text-orange-600" />
        <h2 className="text-2xl font-bold text-gray-800">Activity & History</h2>
      </div>

      {isLoading ? (
        <div className="text-center py-12">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-orange-600"></div>
          <p className="mt-4 text-gray-600">Loading history...</p>
        </div>
      ) : recentActivity.length === 0 && curricula.length === 0 ? (
        <div className="text-center py-12 text-gray-500">
          <BookOpen className="w-16 h-16 mx-auto mb-4 opacity-50" />
          <p className="text-lg">No activity yet</p>
          <p className="text-sm mt-2">Generate a curriculum to see it here</p>
        </div>
      ) : (
        <div className="space-y-8">
          {recentActivity.length > 0 && (
            <div>
              <div className="flex items-center gap-2 mb-4">
                <Clock className="w-5 h-5 text-blue-600" />
                <h3 className="text-lg font-semibold text-gray-800">Recent Activity (Not Saved)</h3>
              </div>
              <div className="space-y-3 border-l-4 border-blue-200 pl-4">
                {recentActivity.map((activity) => (
                  <HistoryCard key={activity.id} curriculum={activity} isSaved={false} />
                ))}
              </div>
            </div>
          )}

          {curricula.length > 0 && (
            <div>
              <div className="flex items-center gap-2 mb-4">
                <BookOpen className="w-5 h-5 text-green-600" />
                <h3 className="text-lg font-semibold text-gray-800">Saved Curricula</h3>
              </div>
              <div className="space-y-3 border-l-4 border-green-200 pl-4">
                {curricula.map((curriculum) => (
                  <HistoryCard key={curriculum.id} curriculum={curriculum} isSaved={true} />
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
