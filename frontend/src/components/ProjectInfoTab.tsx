import type { ProjectQuestion } from '../types';

interface AnswerData {
  response?: string;
  comment?: string;
  weightage?: string;
}

interface Props {
  questions: ProjectQuestion[];
  answers: Record<string, AnswerData>;
  onChange: (questionNumber: string, field: 'response' | 'comment' | 'weightage', value: string) => void;
}

export function ProjectInfoTab({ questions, answers, onChange }: Props) {
  const grouped: Record<string, ProjectQuestion[]> = {};
  for (const q of questions) {
    const cat = q.category || 'General';
    if (!grouped[cat]) grouped[cat] = [];
    grouped[cat].push(q);
  }

  return (
    <div className="p-6 max-w-3xl">
      <h2 className="text-xl font-semibold text-gray-900 mb-1">Project & Resourcing</h2>
      <p className="text-sm text-gray-500 mb-6">
        Capture project and team information. All fields are free-text.
      </p>

      <div className="space-y-8">
        {Object.entries(grouped).map(([category, qs]) => (
          <section key={category}>
            <h3 className="text-sm font-semibold text-blue-700 uppercase tracking-wide border-b border-blue-100 pb-2 mb-4">
              {category}
            </h3>
            <div className="space-y-4">
              {qs.map(q => {
                const ans = answers[q.question_number] || {};
                return (
                  <div key={q.question_number} className="grid grid-cols-12 gap-4 items-start">
                    <div className="col-span-5">
                      <label className="text-sm text-gray-700 font-medium">{q.question}</label>
                    </div>
                    <div className="col-span-5">
                      <input
                        type="text"
                        value={ans.response || ''}
                        onChange={e => onChange(q.question_number, 'response', e.target.value)}
                        placeholder="Enter answer"
                        className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
                      />
                    </div>
                    <div className="col-span-2">
                      <input
                        type="text"
                        value={ans.comment || ''}
                        onChange={e => onChange(q.question_number, 'comment', e.target.value)}
                        placeholder="Comment"
                        className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}
