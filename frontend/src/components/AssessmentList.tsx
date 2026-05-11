import type { AssessmentSummary } from '../types';

const MATURITY_COLORS: Record<string, string> = {
  '5 - Not Established': 'bg-red-100 text-red-700',
  '4 - Developing': 'bg-orange-100 text-orange-700',
  '3 - Established': 'bg-yellow-100 text-yellow-700',
  '2 - Advanced': 'bg-green-100 text-green-700',
  '1 - Innovative': 'bg-blue-100 text-blue-700',
  'Not Assessed': 'bg-gray-100 text-gray-500',
};

function overallMaturity(scores: AssessmentSummary['scores']): string {
  const vals = Object.values(scores);
  if (!vals.length) return 'Not Assessed';
  const avg = vals.reduce((s, v) => s + v.score, 0) / vals.length;
  if (avg <= 20) return '5 - Not Established';
  if (avg <= 40) return '4 - Developing';
  if (avg <= 60) return '3 - Established';
  if (avg <= 80) return '2 - Advanced';
  return '1 - Innovative';
}

interface Props {
  assessments: AssessmentSummary[];
  onOpen: (id: number) => void;
  onDelete: (id: number) => void;
  onNew: () => void;
}

export function AssessmentList({ assessments, onOpen, onDelete, onNew }: Props) {
  return (
    <main className="max-w-5xl mx-auto px-6 py-8">
      {assessments.length === 0 ? (
        <div className="text-center py-20">
          <div className="text-5xl mb-4">📋</div>
          <h2 className="text-xl font-semibold text-gray-700 mb-2">No assessments yet</h2>
          <p className="text-gray-400 text-sm mb-6">Create your first Mainframe Maturity Assessment to get started.</p>
          <button onClick={onNew} className="px-5 py-2.5 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700">
            + New Assessment
          </button>
        </div>
      ) : (
        <>
          <h2 className="text-lg font-semibold text-gray-800 mb-4">Assessments</h2>
          <div className="grid gap-4">
            {assessments.map(a => {
              const maturity = overallMaturity(a.scores);
              const color = MATURITY_COLORS[maturity] || MATURITY_COLORS['Not Assessed'];
              const hasScores = Object.keys(a.scores).length > 0;
              return (
                <div key={a.id} className="bg-white rounded-xl border border-gray-200 shadow-sm p-5 flex items-center gap-4 hover:shadow-md transition-shadow">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <h3 className="font-medium text-gray-900 truncate">{a.name}</h3>
                      <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${color}`}>{maturity}</span>
                    </div>
                    <p className="text-xs text-gray-500 truncate">
                      {[a.client_name, a.project_name].filter(Boolean).join(' · ')}
                      {' · '}Updated {new Date(a.updated_at).toLocaleDateString()}
                    </p>
                    {hasScores && (
                      <div className="flex gap-3 mt-2 flex-wrap">
                        {Object.entries(a.scores).map(([tab, s]) => (
                          <span key={tab} className="text-xs text-gray-400">
                            {tab.charAt(0).toUpperCase() + tab.slice(1)}: <span className="font-medium text-gray-700">{s.score.toFixed(0)}%</span>
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button onClick={() => onOpen(a.id)} className="px-3 py-1.5 bg-blue-600 text-white rounded-lg text-sm hover:bg-blue-700">
                      Open
                    </button>
                    <button onClick={() => { if (confirm('Delete this assessment?')) onDelete(a.id); }} className="px-3 py-1.5 border border-gray-200 text-gray-500 rounded-lg text-sm hover:bg-gray-50">
                      Delete
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </>
      )}
    </main>
  );
}
