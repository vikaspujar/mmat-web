import type { TabScore, MaturityLevel, Answers, QuestionsData } from '../types';
import {
  RadarChart, PolarGrid, PolarAngleAxis, Radar, ResponsiveContainer, Tooltip,
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Cell,
} from 'recharts';

const TAB_LABELS: Record<string, string> = {
  sdlc: 'SDLC',
  infrastructure: 'Infrastructure',
  tools: 'Tools & Utilities',
  applications: 'Applications',
  data: 'Data',
  roadmap: 'Enterprise Roadmap',
};

const MATURITY_BG: Record<string, string> = {
  '5 - Not Established': 'bg-red-500',
  '4 - Developing': 'bg-orange-500',
  '3 - Established': 'bg-yellow-500',
  '2 - Advanced': 'bg-green-500',
  '1 - Innovative': 'bg-blue-500',
  'Not Assessed': 'bg-gray-300',
};

const SCORE_COLORS = ['#3b82f6', '#22c55e', '#eab308', '#f97316', '#ef4444', '#8b5cf6'];

function scoreColor(score: number): string {
  if (score <= 20) return '#ef4444';
  if (score <= 40) return '#f97316';
  if (score <= 60) return '#eab308';
  if (score <= 80) return '#22c55e';
  return '#3b82f6';
}

interface Props {
  scores: Record<string, TabScore>;
  maturityLevels: MaturityLevel[];
  answers: Answers;
  questions: QuestionsData;
}

export function SummaryTab({ scores, maturityLevels, answers, questions }: Props) {
  const tabIds = ['sdlc', 'infrastructure', 'tools', 'applications', 'data', 'roadmap'];
  const scoredTabs = tabIds.filter(t => scores[t]);

  const radarData = tabIds.map(t => ({
    subject: TAB_LABELS[t] || t,
    score: scores[t]?.score ?? 0,
    fullMark: 100,
  }));

  const barData = tabIds.map((t, i) => ({
    name: TAB_LABELS[t] || t,
    score: scores[t]?.score ?? 0,
    fill: SCORE_COLORS[i % SCORE_COLORS.length],
  }));

  const avgScore = scoredTabs.length
    ? scoredTabs.reduce((s, t) => s + scores[t].score, 0) / scoredTabs.length
    : 0;

  const overallMaturity =
    maturityLevels.find(l => avgScore >= l.min && avgScore <= l.max)?.level ?? 'Not Assessed';

  const totalAnswered = tabIds.reduce((s, t) => s + (scores[t]?.answered ?? 0), 0);
  const totalQuestions = tabIds.reduce((s, t) => s + (scores[t]?.total ?? 0), 0);

  // Completion per tab
  const completionData = tabIds.map((t, i) => {
    const tab = (questions as unknown as Record<string, typeof questions.sdlc>)[t];
    const tabAnswers = answers[t] || {};
    const total = tab?.questions?.length ?? 0;
    const answered = Object.values(tabAnswers).filter(a => a.response).length;
    return {
      name: TAB_LABELS[t] || t,
      pct: total > 0 ? Math.round(answered / total * 100) : 0,
      fill: SCORE_COLORS[i % SCORE_COLORS.length],
    };
  });

  return (
    <div className="p-6 max-w-6xl">
      <h2 className="text-xl font-semibold text-gray-900 mb-1">Summary & Scoring</h2>
      <p className="text-sm text-gray-500 mb-6">Overall maturity assessment based on weighted responses.</p>

      {/* Overall score card */}
      <div className="grid grid-cols-3 gap-4 mb-8">
        <div className="bg-white rounded-xl border border-gray-200 p-5 text-center shadow-sm">
          <div className="text-4xl font-bold text-blue-600">{avgScore.toFixed(1)}%</div>
          <div className="text-sm text-gray-500 mt-1">Overall Score</div>
          <div className={`inline-block mt-2 px-3 py-1 rounded-full text-xs font-medium text-white ${MATURITY_BG[overallMaturity] || 'bg-gray-300'}`}>
            {overallMaturity}
          </div>
        </div>
        <div className="bg-white rounded-xl border border-gray-200 p-5 text-center shadow-sm">
          <div className="text-4xl font-bold text-gray-700">{totalAnswered}</div>
          <div className="text-sm text-gray-500 mt-1">Questions Answered</div>
          <div className="text-xs text-gray-400 mt-1">of {totalQuestions} scored questions</div>
        </div>
        <div className="bg-white rounded-xl border border-gray-200 p-5 text-center shadow-sm">
          <div className="text-4xl font-bold text-gray-700">{totalQuestions > 0 ? Math.round(totalAnswered / totalQuestions * 100) : 0}%</div>
          <div className="text-sm text-gray-500 mt-1">Completion</div>
          <div className="text-xs text-gray-400 mt-1">across all pillars</div>
        </div>
      </div>

      {/* Pillar scores table */}
      <div className="bg-white rounded-xl border border-gray-200 shadow-sm mb-8 overflow-hidden">
        <div className="px-5 py-3 border-b border-gray-100 bg-gray-50">
          <h3 className="text-sm font-semibold text-gray-700">Maturity by Pillar</h3>
        </div>
        <table className="w-full text-sm">
          <thead>
            <tr className="text-xs text-gray-400 border-b border-gray-100">
              <th className="px-5 py-2 text-left font-medium">Pillar</th>
              <th className="px-5 py-2 text-left font-medium">Maturity Level</th>
              <th className="px-5 py-2 text-left font-medium">Score</th>
              <th className="px-5 py-2 text-left font-medium">Progress</th>
              <th className="px-5 py-2 text-left font-medium">Answered</th>
              <th className="px-5 py-2 text-left font-medium">Accuracy</th>
            </tr>
          </thead>
          <tbody>
            {tabIds.map(t => {
              const s = scores[t];
              const sc = s?.score ?? 0;
              return (
                <tr key={t} className="border-b border-gray-50 hover:bg-gray-50 transition-colors">
                  <td className="px-5 py-3 font-medium text-gray-800">{TAB_LABELS[t]}</td>
                  <td className="px-5 py-3">
                    <span className={`px-2 py-0.5 rounded-full text-xs font-medium text-white ${MATURITY_BG[s?.maturity_level ?? ''] || 'bg-gray-300'}`}>
                      {s?.maturity_level ?? 'Not Assessed'}
                    </span>
                  </td>
                  <td className="px-5 py-3 font-semibold" style={{ color: scoreColor(sc) }}>
                    {sc.toFixed(1)}%
                  </td>
                  <td className="px-5 py-3 w-36">
                    <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                      <div
                        className="h-2 rounded-full transition-all"
                        style={{ width: `${sc}%`, backgroundColor: scoreColor(sc) }}
                      />
                    </div>
                  </td>
                  <td className="px-5 py-3 text-gray-500 text-xs">{s?.answered ?? 0} / {s?.total ?? 0}</td>
                  <td className="px-5 py-3 text-gray-500 text-xs">{s?.accuracy?.toFixed(0) ?? 0}%</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Maturity level legend */}
      <div className="bg-white rounded-xl border border-gray-200 shadow-sm mb-8 p-5">
        <h3 className="text-sm font-semibold text-gray-700 mb-3">Maturity Level Definitions</h3>
        <div className="flex gap-3 flex-wrap">
          {maturityLevels.map(l => (
            <div key={l.level} className="flex items-center gap-2 text-xs">
              <div className="w-3 h-3 rounded-full" style={{ backgroundColor: l.color }} />
              <span className="text-gray-600"><span className="font-medium">{l.level}</span>: {l.min}–{l.max}%</span>
            </div>
          ))}
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-2 gap-6 mb-8">
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-5">
          <h3 className="text-sm font-semibold text-gray-700 mb-4">Radar View</h3>
          <ResponsiveContainer width="100%" height={280}>
            <RadarChart data={radarData}>
              <PolarGrid />
              <PolarAngleAxis dataKey="subject" tick={{ fontSize: 11 }} />
              <Radar name="Score" dataKey="score" stroke="#3b82f6" fill="#3b82f6" fillOpacity={0.25} />
              <Tooltip formatter={(v: number) => `${v.toFixed(1)}%`} />
            </RadarChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-5">
          <h3 className="text-sm font-semibold text-gray-700 mb-4">Scores by Pillar</h3>
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={barData} margin={{ left: -20 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis dataKey="name" tick={{ fontSize: 10 }} />
              <YAxis domain={[0, 100]} tick={{ fontSize: 10 }} />
              <Tooltip formatter={(v: number) => `${v.toFixed(1)}%`} />
              <Bar dataKey="score" radius={[4, 4, 0, 0]}>
                {barData.map((entry, i) => (
                  <Cell key={i} fill={scoreColor(entry.score)} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Completion chart */}
      <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-5">
        <h3 className="text-sm font-semibold text-gray-700 mb-4">Completion Rate by Pillar</h3>
        <div className="space-y-3">
          {completionData.map(d => (
            <div key={d.name} className="flex items-center gap-3">
              <span className="text-xs text-gray-600 w-32 shrink-0">{d.name}</span>
              <div className="flex-1 h-3 bg-gray-100 rounded-full overflow-hidden">
                <div
                  className="h-3 rounded-full transition-all"
                  style={{ width: `${d.pct}%`, backgroundColor: d.fill }}
                />
              </div>
              <span className="text-xs text-gray-500 w-8 text-right">{d.pct}%</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
