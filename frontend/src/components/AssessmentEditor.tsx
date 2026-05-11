import { useState, useCallback, useRef } from 'react';
import type { Assessment, QuestionsData, Answers } from '../types';
import { AssessmentTab } from './AssessmentTab';
import { ProjectInfoTab } from './ProjectInfoTab';
import { SummaryTab } from './SummaryTab';

const TABS = [
  { id: 'project', label: 'Project Info' },
  { id: 'sdlc', label: 'SDLC' },
  { id: 'infrastructure', label: 'Infrastructure' },
  { id: 'tools', label: 'Tools & Utilities' },
  { id: 'applications', label: 'Applications' },
  { id: 'data', label: 'Data' },
  { id: 'roadmap', label: 'Enterprise Roadmap' },
  { id: 'summary', label: 'Summary' },
];

interface Props {
  assessment: Assessment;
  questions: QuestionsData;
  onSave: (answers: Answers) => Promise<void>;
}

export function AssessmentEditor({ assessment, questions, onSave }: Props) {
  const [activeTab, setActiveTab] = useState('project');
  const [answers, setAnswers] = useState<Answers>(assessment.answers || {});
  const [scores, setScores] = useState(assessment.scores || {});
  const saveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const handleAnswerChange = useCallback((tabId: string, questionNumber: string, field: 'response' | 'comment' | 'weightage', value: string) => {
    setAnswers(prev => {
      const next = {
        ...prev,
        [tabId]: {
          ...prev[tabId],
          [questionNumber]: Object.assign(
            { response: '', comment: '', weightage: '' },
            prev[tabId]?.[questionNumber] ?? {},
            { [field]: value },
          ),
        },
      };
      // Debounced save
      if (saveTimer.current) clearTimeout(saveTimer.current);
      saveTimer.current = setTimeout(async () => {
        const result = await onSave(next);
        // Update scores from save result if returned
        void result;
      }, 1200);
      return next;
    });
  }, [onSave]);

  // Listen for score updates from parent
  const displayScores = assessment.scores && Object.keys(assessment.scores).length > 0 ? assessment.scores : scores;
  void setScores; // suppress unused

  return (
    <div className="flex h-[calc(100vh-61px)]">
      {/* Sidebar tabs */}
      <nav className="w-48 shrink-0 bg-white border-r border-gray-200 py-4 flex flex-col gap-1 px-2">
        {TABS.map(tab => {
          const score = displayScores[tab.id];
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`w-full text-left px-3 py-2.5 rounded-lg text-sm transition-colors ${
                activeTab === tab.id
                  ? 'bg-blue-50 text-blue-700 font-medium'
                  : 'text-gray-600 hover:bg-gray-50'
              }`}
            >
              <div className="truncate">{tab.label}</div>
              {score && (
                <div className="text-xs mt-0.5 text-gray-400">
                  {score.score.toFixed(0)}% · {score.answered}/{score.total}
                </div>
              )}
            </button>
          );
        })}
      </nav>

      {/* Content */}
      <main className="flex-1 overflow-y-auto">
        {activeTab === 'project' && (
          <ProjectInfoTab
            questions={questions.project.questions}
            answers={answers.project || {}}
            onChange={(qNum, field, val) => handleAnswerChange('project', qNum, field, val)}
          />
        )}
        {activeTab !== 'project' && activeTab !== 'summary' && (
          <AssessmentTab
            tabId={activeTab}
            tabData={(questions as unknown as Record<string, typeof questions.sdlc>)[activeTab]}
            answers={answers[activeTab] || {}}
            onChange={(qNum, field, val) => handleAnswerChange(activeTab, qNum, field, val)}
          />
        )}
        {activeTab === 'summary' && (
          <SummaryTab
            scores={displayScores}
            maturityLevels={questions.maturity_levels}
            answers={answers}
            questions={questions}
          />
        )}
      </main>
    </div>
  );
}
