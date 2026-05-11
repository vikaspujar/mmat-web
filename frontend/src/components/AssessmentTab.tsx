import type { TabData } from '../types';

const WEIGHTAGE_OPTIONS = ['High', 'Medium', 'Low'];

interface AnswerData {
  response?: string;
  comment?: string;
  weightage?: string;
}

interface Props {
  tabId: string;
  tabData: TabData;
  answers: Record<string, AnswerData>;
  onChange: (questionNumber: string, field: 'response' | 'comment' | 'weightage', value: string) => void;
}

export function AssessmentTab({ tabData, answers, onChange }: Props) {
  if (!tabData) return <div className="p-8 text-gray-400">No data for this tab.</div>;

  // Group questions by category
  const grouped: Record<string, typeof tabData.questions> = {};
  for (const q of tabData.questions) {
    const cat = q.category || 'General';
    if (!grouped[cat]) grouped[cat] = [];
    grouped[cat].push(q);
  }

  return (
    <div className="p-6 max-w-6xl">
      <h2 className="text-xl font-semibold text-gray-900 mb-1">{tabData.tab_name}</h2>
      <p className="text-sm text-gray-500 mb-6">
        Select a response for each question. Choose the weightage (importance) and add comments where needed.
      </p>

      <div className="space-y-8">
        {Object.entries(grouped).map(([category, questions]) => (
          <section key={category}>
            <h3 className="text-sm font-semibold text-blue-700 uppercase tracking-wide border-b border-blue-100 pb-2 mb-4">
              {category}
            </h3>
            <div className="space-y-3">
              {/* Header row */}
              <div className="hidden md:grid grid-cols-12 gap-3 text-xs font-medium text-gray-400 px-3">
                <div className="col-span-1">#</div>
                <div className="col-span-5">Question</div>
                <div className="col-span-3">Response</div>
                <div className="col-span-2">Weightage</div>
                <div className="col-span-1">Comment</div>
              </div>

              {questions.map(q => {
                const ans = answers[q.question_number] || {};
                const hasOptions = q.options && q.options.length > 0;
                const scored = ans.response && q.scoring?.[ans.response];
                const scoreVal = ans.response ? q.scoring?.[ans.response] : undefined;
                const isNA = scoreVal === 'NA';

                return (
                  <div
                    key={q.question_number}
                    className={`bg-white rounded-lg border px-4 py-3 grid grid-cols-12 gap-3 items-start transition-colors ${
                      scored && !isNA ? 'border-green-200' : ans.response ? 'border-gray-200' : 'border-gray-100'
                    }`}
                  >
                    {/* Q number */}
                    <div className="col-span-1 text-xs text-gray-400 pt-1 font-mono">Q{q.question_number}</div>

                    {/* Question text */}
                    <div className="col-span-5">
                      <p className="text-sm text-gray-800">{q.question}</p>
                      {ans.response && scoreVal !== undefined && (
                        <span className={`inline-block mt-1 text-xs px-1.5 py-0.5 rounded ${
                          isNA ? 'bg-gray-100 text-gray-400' :
                          typeof scoreVal === 'number' && scoreVal <= 0 ? 'bg-red-50 text-red-600' :
                          typeof scoreVal === 'number' && scoreVal < 0.5 ? 'bg-orange-50 text-orange-600' :
                          typeof scoreVal === 'number' && scoreVal < 1 ? 'bg-yellow-50 text-yellow-600' :
                          'bg-green-50 text-green-600'
                        }`}>
                          Score: {isNA ? 'N/A' : scoreVal}
                        </span>
                      )}
                    </div>

                    {/* Response dropdown */}
                    <div className="col-span-3">
                      {hasOptions ? (
                        <select
                          value={ans.response || ''}
                          onChange={e => onChange(q.question_number, 'response', e.target.value)}
                          className="w-full border border-gray-200 rounded-md px-2 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400 bg-white"
                        >
                          <option value="">— Select —</option>
                          {q.options.map(opt => (
                            <option key={opt} value={opt}>{opt}</option>
                          ))}
                        </select>
                      ) : (
                        <input
                          type="text"
                          value={ans.response || ''}
                          onChange={e => onChange(q.question_number, 'response', e.target.value)}
                          placeholder="Enter response"
                          className="w-full border border-gray-200 rounded-md px-2 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
                        />
                      )}
                    </div>

                    {/* Weightage */}
                    <div className="col-span-2">
                      <select
                        value={ans.weightage || q.default_weightage || 'High'}
                        onChange={e => onChange(q.question_number, 'weightage', e.target.value)}
                        className="w-full border border-gray-200 rounded-md px-2 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400 bg-white"
                      >
                        {WEIGHTAGE_OPTIONS.map(w => (
                          <option key={w} value={w}>{w}</option>
                        ))}
                      </select>
                    </div>

                    {/* Comment icon/input */}
                    <div className="col-span-1">
                      <input
                        type="text"
                        value={ans.comment || ''}
                        onChange={e => onChange(q.question_number, 'comment', e.target.value)}
                        placeholder="…"
                        title="Additional comment"
                        className="w-full border border-gray-200 rounded-md px-2 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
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
