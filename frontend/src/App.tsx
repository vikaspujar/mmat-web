import { useEffect, useState, useCallback } from 'react';
import { fetchQuestions, listAssessments, createAssessment, getAssessment, saveAnswers, deleteAssessment } from './api';
import type { QuestionsData, Assessment, AssessmentSummary, Answers } from './types';
import { AssessmentList } from './components/AssessmentList';
import { NewAssessmentModal } from './components/NewAssessmentModal';
import { AssessmentEditor } from './components/AssessmentEditor';
import { LoginPage } from './components/LoginPage';

const SESSION_KEY = 'mmat_user';

type View = 'list' | 'editor';

export default function App() {
  const [currentUser, setCurrentUser] = useState<string | null>(
    () => sessionStorage.getItem(SESSION_KEY)
  );
  const [questions, setQuestions] = useState<QuestionsData | null>(null);
  const [assessments, setAssessments] = useState<AssessmentSummary[]>([]);
  const [view, setView] = useState<View>('list');
  const [activeAssessment, setActiveAssessment] = useState<Assessment | null>(null);
  const [showNewModal, setShowNewModal] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  function handleLogin(username: string) {
    sessionStorage.setItem(SESSION_KEY, username);
    setCurrentUser(username);
  }

  function handleLogout() {
    sessionStorage.removeItem(SESSION_KEY);
    setCurrentUser(null);
    setView('list');
    setActiveAssessment(null);
    setQuestions(null);
    setAssessments([]);
  }

  useEffect(() => {
    if (!currentUser) return;
    fetchQuestions().then(setQuestions).catch(() => setError('Cannot connect to backend. Make sure the server is running on port 8770.'));
    refreshList();
  }, [currentUser]);

  function refreshList() {
    listAssessments().then(setAssessments).catch(() => {});
  }

  async function handleCreate(name: string, clientName: string, projectName: string) {
    const { id } = await createAssessment(name, clientName, projectName);
    const full = await getAssessment(id);
    setActiveAssessment(full);
    setView('editor');
    setShowNewModal(false);
    refreshList();
  }

  async function handleOpen(id: number) {
    const full = await getAssessment(id);
    setActiveAssessment(full);
    setView('editor');
  }

  async function handleDelete(id: number) {
    await deleteAssessment(id);
    refreshList();
  }

  const handleSave = useCallback(async (answers: Answers) => {
    if (!activeAssessment) return;
    setSaving(true);
    try {
      const result = await saveAnswers(activeAssessment.id, answers);
      setActiveAssessment(prev => prev ? { ...prev, answers, scores: result.scores as Assessment['scores'] } : prev);
      refreshList();
    } finally {
      setSaving(false);
    }
  }, [activeAssessment]);

  function handleBack() {
    setView('list');
    setActiveAssessment(null);
    refreshList();
  }

  // ── Not logged in ─────────────────────────────────────────────────────────
  if (!currentUser) {
    return <LoginPage onLogin={handleLogin} />;
  }

  // ── Backend error ─────────────────────────────────────────────────────────
  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="bg-white rounded-xl shadow p-8 max-w-md text-center">
          <div className="text-4xl mb-4">⚠️</div>
          <h2 className="text-xl font-semibold text-gray-800 mb-2">Backend not reachable</h2>
          <p className="text-gray-500 text-sm">{error}</p>
          <button
            onClick={() => { setError(''); fetchQuestions().then(setQuestions).catch(() => setError('Still cannot connect.')); refreshList(); }}
            className="mt-4 px-4 py-2 bg-blue-600 text-white rounded-lg text-sm"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  // ── Loading ───────────────────────────────────────────────────────────────
  if (!questions) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-gray-400 text-sm">Loading…</div>
      </div>
    );
  }

  // ── Main app ──────────────────────────────────────────────────────────────
  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between shadow-sm">
        <div className="flex items-center gap-3">
          {view === 'editor' && (
            <button onClick={handleBack} className="text-gray-400 hover:text-gray-700 mr-1">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
            </button>
          )}
          <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
            <span className="text-white text-xs font-bold">MF</span>
          </div>
          <div>
            <h1 className="text-base font-semibold text-gray-900">Mainframe Maturity Assessment Tool</h1>
            {view === 'editor' && activeAssessment && (
              <p className="text-xs text-gray-500">
                {activeAssessment.name}{activeAssessment.client_name ? ` — ${activeAssessment.client_name}` : ''}
              </p>
            )}
          </div>
        </div>

        <div className="flex items-center gap-3">
          {saving && <span className="text-xs text-blue-500 animate-pulse">Saving…</span>}
          {view === 'list' && (
            <button
              onClick={() => setShowNewModal(true)}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors"
            >
              + New Assessment
            </button>
          )}
          {/* User + logout */}
          <div className="flex items-center gap-2 pl-3 border-l border-gray-200">
            <div className="w-7 h-7 bg-blue-100 rounded-full flex items-center justify-center">
              <span className="text-blue-700 text-xs font-semibold uppercase">
                {currentUser.charAt(0)}
              </span>
            </div>
            <span className="text-sm text-gray-600 hidden sm:block">{currentUser}</span>
            <button
              onClick={handleLogout}
              title="Sign out"
              className="text-gray-400 hover:text-gray-700 ml-1"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                  d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
              </svg>
            </button>
          </div>
        </div>
      </header>

      {/* Body */}
      {view === 'list' ? (
        <AssessmentList
          assessments={assessments}
          onOpen={handleOpen}
          onDelete={handleDelete}
          onNew={() => setShowNewModal(true)}
        />
      ) : (
        activeAssessment && (
          <AssessmentEditor
            assessment={activeAssessment}
            questions={questions}
            onSave={handleSave}
          />
        )
      )}

      {showNewModal && (
        <NewAssessmentModal
          onClose={() => setShowNewModal(false)}
          onCreate={handleCreate}
        />
      )}
    </div>
  );
}
