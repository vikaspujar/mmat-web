import type { Assessment, AssessmentSummary, Answers, QuestionsData } from './types';

const BASE = '/api';

export async function fetchQuestions(): Promise<QuestionsData> {
  const r = await fetch(`${BASE}/questions`);
  if (!r.ok) throw new Error('Failed to load questions');
  return r.json();
}

export async function listAssessments(): Promise<AssessmentSummary[]> {
  const r = await fetch(`${BASE}/assessments`);
  if (!r.ok) throw new Error('Failed to list assessments');
  return r.json();
}

export async function createAssessment(name: string, clientName: string, projectName: string): Promise<{ id: number }> {
  const r = await fetch(`${BASE}/assessments`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name, client_name: clientName, project_name: projectName }),
  });
  if (!r.ok) throw new Error('Failed to create assessment');
  return r.json();
}

export async function getAssessment(id: number): Promise<Assessment> {
  const r = await fetch(`${BASE}/assessments/${id}`);
  if (!r.ok) throw new Error('Failed to get assessment');
  return r.json();
}

export async function saveAnswers(id: number, answers: Answers): Promise<{ scores: Record<string, unknown> }> {
  const r = await fetch(`${BASE}/assessments/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ answers }),
  });
  if (!r.ok) throw new Error('Failed to save answers');
  return r.json();
}

export async function updateAssessmentMeta(
  id: number,
  name: string,
  clientName: string,
  projectName: string,
): Promise<void> {
  const r = await fetch(`${BASE}/assessments/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name, client_name: clientName, project_name: projectName }),
  });
  if (!r.ok) throw new Error('Failed to update assessment');
}

export async function deleteAssessment(id: number): Promise<void> {
  const r = await fetch(`${BASE}/assessments/${id}`, { method: 'DELETE' });
  if (!r.ok) throw new Error('Failed to delete assessment');
}
