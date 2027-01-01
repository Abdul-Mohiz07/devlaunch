import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import axe from 'axe-core';

import { ProgressBar, StepChoice } from './learning/ui';
import { ModuleView } from './learning/ModuleView';
import { DisciplineView, progressDetail } from './learning/DisciplineView';
import { MyLearning } from './learning/MyLearning';

/**
 * The Learning Progress System in the browser: progress bars, the two learner choices (completed / already known),
 * the lesson page, the discipline page and My learning. The server is replaced by a fake fetch that answers with
 * payloads shaped like apps/server/src/services/learningCenter.ts (getModule, getDiscipline, getOverview) and
 * learningProgress.ts (moduleBreakdown, rollup through progressView). Nothing here says anything about Windows.
 */

// ---------- fake server data, built with the same rules as learningProgress.ts ----------

type Reason = 'completed' | 'already_know';
interface Mark { reason: Reason; markedAt: string; carriedOver: boolean }
interface Record_ { lesson: Mark | null; resources: Record<string, Mark>; exercises: string[]; bestScore: number | null; attempts: number; activeSeconds: number; lastVisitedAt: string | null }

const MODULE_ID = 'data-science-b1-python-basics';
const RESOURCES = [
  { id: 'py-tutorial', title: 'The Python Tutorial', provider: 'Python Software Foundation' },
  { id: 'cs50p', title: 'CS50 Introduction to Programming with Python', provider: 'Harvard University' },
  { id: 'think-python', title: 'Think Python', provider: 'Green Tea Press' },
];
const EXERCISES = [
  { id: 'ex-1', task: 'Print the mean of a list of five numbers.', check: 'It prints 3.0 for [1, 2, 3, 4, 5].', hint: 'Use sum() and len().' },
  { id: 'ex-2', task: 'Write a function that returns the largest value.', check: 'It returns 9 for [3, 9, 2].' },
];
const AT = '2026-12-30T10:00:00.000Z';

/** Rule 6 of learningProgress.ts */
const percentOf = (done: number, total: number) => (total <= 0 || done <= 0 ? 0 : done >= total ? 100 : Math.min(99, Math.max(1, Math.floor((done / total) * 100))));

/** moduleBreakdown() for the fake module: 1 lesson + 3 resources + 2 exercises + 1 check = 7 steps */
function breakdown(r: Record_) {
  const marks = Object.fromEntries(RESOURCES.filter((x) => r.resources[x.id]).map((x) => [x.id, r.resources[x.id]]));
  const marked = Object.values(marks);
  const exercisesDone = EXERCISES.filter((e) => r.exercises.includes(e.id)).length;
  const passed = (r.bestScore ?? 0) >= 70;
  const total = 1 + RESOURCES.length + EXERCISES.length + 1;
  const done = (r.lesson ? 1 : 0) + marked.length + exercisesDone + (passed ? 1 : 0);
  const completed = done === total;
  return {
    countable: true,
    state: completed ? 'completed' : done > 0 || r.attempts > 0 || r.lastVisitedAt ? 'in_progress' : 'not_started',
    completed,
    steps: { done, total },
    fraction: done / total,
    percent: percentOf(done, total),
    lesson: { exists: true, mark: r.lesson },
    resources: { total: RESOURCES.length, completed: marked.filter((x) => x.reason === 'completed').length, alreadyKnow: marked.filter((x) => x.reason === 'already_know').length, marks },
    exercises: { done: exercisesDone, total: EXERCISES.length },
    quiz: { exists: true, passed, bestScore: r.bestScore, attempts: r.attempts },
    nextStep: completed ? null : !r.lesson ? 'lesson' : marked.length < RESOURCES.length ? 'resource' : exercisesDone < EXERCISES.length ? 'exercise' : 'assessment',
  };
}

/** getModule() */
function modulePayload(r: Record_) {
  const b = breakdown(r);
  return {
    id: MODULE_ID, fieldId: 'data-science', level: 'beginner', levelOpen: true, title: 'Python basics for data work', why: 'Almost every data task starts with a few lines of Python.',
    hours: 3, objectives: ['Write and run a short Python script', 'Use lists and functions'], skills: ['python'],
    terms: [{ term: 'Variable', meaning: 'A name for a value.' }],
    lesson: [{ heading: 'Your first script', text: ['A script is a file of Python statements.'], code: 'print("hello")', lang: 'python', output: 'hello' }],
    example: 'An analyst cleans a CSV file with a short script every Monday.',
    resources: RESOURCES.map((x) => ({
      ...x, url: `https://example.org/${x.id}`, type: 'course', difficulty: 'beginner', hours: 10, language: 'English', cost: 'free', access: 'Open in the browser',
      certificate: 'None', prerequisites: 'None', checkedVia: 'page', checkedOn: '2026-12-01', use: `Read the first part of ${x.title}.`, bookmarked: false, disciplines: ['data-science'],
    })),
    exercises: EXERCISES,
    assessment: [{ id: 'q1', kind: 'choice', prompt: 'What does len([1, 2, 3]) return?', options: ['2', '3', '6'] }],
    tools: [], otherTools: [], toolIds: [], projectIds: [], projects: [], prerequisites: [], missingPrerequisites: [],
    bookmarked: false, completion: ['the exercises are ticked', 'the check is passed'], bridge: 'Next you load data with pandas.', nextModule: null,
    progress: {
      evidence: b.quiz.passed ? 'assessed' : b.state !== 'not_started' ? 'started' : 'none', completed: b.completed, bestScore: r.bestScore, attempts: r.attempts,
      exercises: r.exercises, notes: '', breakdown: b, firstVisitedAt: r.lastVisitedAt, lastVisitedAt: r.lastVisitedAt, activeSeconds: r.activeSeconds, lastActivityAt: r.lastVisitedAt,
    },
  };
}

const fraction = (done: number, total: number) => ({ done, total });
/** progressView() of a rollup */
const view = (o: { percent: number; state: string; units: [number, number]; modules: [number, number]; projects: [number, number]; quizzes: [number, number]; alreadyKnow?: number }) => ({
  percent: o.percent, state: o.state, units: fraction(...o.units), modules: fraction(...o.modules), projects: fraction(...o.projects),
  exercises: fraction(0, 0), quizzes: fraction(...o.quizzes), resources: { ...fraction(0, 0), alreadyKnow: 0 }, lessons: { ...fraction(0, 0), alreadyKnow: o.alreadyKnow ?? 0 },
  lastActivityAt: o.state === 'not_started' ? null : AT, activeMinutes: 0,
});

const LEVEL_IDS = ['orientation', 'beginner', 'foundation', 'intermediate', 'advanced', 'expert'];
/** getDiscipline() with two written levels */
function disciplinePayload(over: Record<string, unknown> = {}) {
  const started = over.notStarted !== true;
  const moduleSummary = (id: string, title: string, percent: number, state: string) => ({
    id, title, why: 'w', hours: 2, evidence: state === 'not_started' ? 'none' : 'started', completed: state === 'completed', bestScore: null,
    state, percent, steps: fraction(percent ? 2 : 0, 7), countable: true, lessonReason: null, lastVisitedAt: state === 'not_started' ? null : AT,
  });
  return {
    fieldId: 'data-science', available: true, status: 'awaiting_human_review',
    steps: [{ step: 'content_written', needed: true, done: true, note: 'Written.' }, { step: 'human_review', needed: true, done: false, note: 'Waiting for a reviewer.' }],
    edition: 'full', checks: null,
    career: { overview: 'Data scientists answer questions with data.', entryRoutes: ['Junior analyst'], portfolio: ['A cleaned data set'], certifications: [] },
    introduction: ['Data science turns data into decisions.'], whoFor: 'Beginners', prerequisites: 'School maths', start: 'Orientation', equipment: 'Any laptop',
    careers: [], readiness: ['You can clean a CSV file.'], specializations: [],
    journey: started ? { fieldId: 'data-science', status: 'active' } : null,
    next: { kind: 'module', id: 'ds-o1', title: 'What data science is', level: 'orientation', what: 'lesson', minutes: 20 },
    placement: null, milestones: [], hours: 40, hoursLeft: 36, weeksLeft: 4,
    modulesDone: started ? 1 : 0, modulesTotal: 4,
    progress: started
      ? view({ percent: 33, state: 'in_progress', units: [2, 6], modules: [1, 4], projects: [1, 2], quizzes: [2, 4] })
      : view({ percent: 0, state: 'not_started', units: [0, 6], modules: [0, 4], projects: [0, 2], quizzes: [0, 4] }),
    resume: started ? { id: MODULE_ID, title: 'Python basics for data work', level: 'beginner', lastVisitedAt: AT, percent: 28, nextStep: 'lesson' } : null,
    skills: [],
    levels: LEVEL_IDS.map((id, i) => {
      const written = i < 2;
      return {
        id, written, goal: written ? `Goal of the ${id} level.` : null, open: i === 0 || (i === 1 && started), skipped: false, achieved: false,
        progress: !written ? null : i === 0
          ? view({ percent: started ? 66 : 0, state: started ? 'in_progress' : 'not_started', units: [started ? 2 : 0, 3], modules: [started ? 1 : 0, 2], projects: [started ? 1 : 0, 1], quizzes: [started ? 2 : 0, 2] })
          : view({ percent: started ? 9 : 0, state: started ? 'in_progress' : 'not_started', units: [0, 3], modules: [0, 2], projects: [0, 1], quizzes: [0, 2] }),
        modules: !written ? [] : i === 0
          ? [moduleSummary('ds-o0', 'Your computer for data work', 100, 'completed'), moduleSummary('ds-o1', 'What data science is', 0, 'not_started')]
          : [moduleSummary(MODULE_ID, 'Python basics for data work', started ? 28 : 0, started ? 'in_progress' : 'not_started'), moduleSummary('ds-b2', 'Tables with pandas', 0, 'not_started')],
        projects: !written ? [] : [{ id: `data-science-p${i + 1}-first`, title: `Project ${i + 1}`, hours: 3, problem: 'p', score: i === 0 && started ? 80 : null }],
      };
    }),
    resources: [],
    ...over,
  };
}

/** getOverview() */
function overviewPayload(over: { overall?: any; current?: any } = {}) {
  return {
    profile: { weeklyHours: 10, days: [1, 3, 5] },
    journeys: [],
    week: ['Fri', 'Sat', 'Sun', 'Mon', 'Tue', 'Wed', 'Thu'].map((day) => ({ day, minutes: 0, activities: 0 })),
    overall: { ...view({ percent: 0, state: 'not_started', units: [0, 0], modules: [0, 0], projects: [0, 0], quizzes: [0, 0] }), disciplines: 0 },
    current: null,
    modulesCompleted: 0, projectsScored: 0,
    disciplines: [{ id: 'data-science', name: 'Data Science', category: 'data', edition: 'full', status: 'awaiting_human_review', levelsWritten: 2, modules: 4, projects: 2, modulesDone: 0, progress: null, questions: 8, exercises: 8, hours: 40, journey: null }],
    ...over,
  };
}

// ---------- fake fetch ----------

interface Call { method: string; url: string; body: any }
const calls: Call[] = [];
const server = { record: null as unknown as Record_, discipline: disciplinePayload() as any, overview: overviewPayload() as any };
const emptyRecord = (): Record_ => ({ lesson: null, resources: {}, exercises: [], bestScore: null, attempts: 0, activeSeconds: 0, lastVisitedAt: null });

function answer(method: string, url: string, body: any): unknown {
  const r = server.record;
  if (url === `/api/learning/modules/${MODULE_ID}` && method === 'GET') return modulePayload(r);
  if (url === `/api/learning/modules/${MODULE_ID}/steps` && method === 'PUT') {
    for (const m of body.marks as Array<{ item: string; resourceId?: string; reason: Reason | null }>) {
      const mark = m.reason ? { reason: m.reason, markedAt: AT, carriedOver: false } : null;
      if (m.item === 'lesson') r.lesson = mark;
      else if (mark) r.resources[m.resourceId!] = mark;
      else delete r.resources[m.resourceId!];
    }
    return modulePayload(r);
  }
  if (url === `/api/learning/modules/${MODULE_ID}` && method === 'PATCH') {
    if (body.exercises) r.exercises = body.exercises;
    return modulePayload(r);
  }
  if (url === `/api/learning/modules/${MODULE_ID}/visit` && method === 'POST') return { ok: true };
  if (url === '/api/learning/disciplines/data-science' && method === 'GET') return server.discipline;
  if (url === '/api/learning/overview' && method === 'GET') return server.overview;
  throw new Error(`Unexpected request ${method} ${url}`);
}

const fetchMock = vi.fn(async (url: string, options?: RequestInit) => {
  const method = options?.method ?? 'GET';
  const body = typeof options?.body === 'string' ? JSON.parse(options.body) : undefined;
  calls.push({ method, url, body });
  const result = answer(method, url, body);
  return { ok: true, status: 200, text: async () => JSON.stringify(result) } as unknown as Response;
});

const visits = () => calls.filter((c) => c.url.endsWith('/visit')).map((c) => c.body.seconds);
const stepCalls = () => calls.filter((c) => c.url.endsWith('/steps'));

beforeEach(() => {
  calls.length = 0;
  server.record = { ...emptyRecord(), resources: { 'py-tutorial': { reason: 'completed', markedAt: AT, carriedOver: false } }, exercises: ['ex-1'], lastVisitedAt: AT };
  server.discipline = disciplinePayload();
  server.overview = overviewPayload();
  vi.stubGlobal('fetch', fetchMock);
});
afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

const noop = () => {};
const renderModule = async () => {
  const go = vi.fn();
  const utils = render(<ModuleView id={MODULE_ID} fieldName={() => 'Data Science'} go={go} onNavigate={noop} />);
  await screen.findByRole('heading', { level: 1, name: 'Python basics for data work' });
  return { ...utils, go };
};
const lessonBar = () => screen.getByRole('progressbar', { name: 'Your progress in this lesson' });

// ---------- 1. ProgressBar ----------

describe('ProgressBar', () => {
  it('is a progressbar with its value, range, name and the detail in words', () => {
    render(<ProgressBar percent={42} label="Your progress in Data Science" detail="3 of 7 steps done" />);
    const bar = screen.getByRole('progressbar', { name: 'Your progress in Data Science' });
    expect(bar.getAttribute('aria-valuenow')).toBe('42');
    expect(bar.getAttribute('aria-valuemin')).toBe('0');
    expect(bar.getAttribute('aria-valuemax')).toBe('100');
    expect(bar.getAttribute('aria-valuetext')).toBe('42%, 3 of 7 steps done');
    expect(screen.getByText('3 of 7 steps done')).toBeTruthy();
    expect(screen.getByText('42%')).toBeTruthy();
  });
  it('has a valuetext without detail, and keeps the name when the visible label is hidden', () => {
    render(<ProgressBar percent={5} label="Beginner level progress" hideLabel />);
    const bar = screen.getByRole('progressbar', { name: 'Beginner level progress' });
    expect(bar.getAttribute('aria-valuetext')).toBe('5%');
    expect(screen.getByText('Beginner level progress').className).toContain('sr-only');
  });
  it.each([[-20, 0], [0, 0], [150, 100], [100, 100], [33.2, 33]])('clamps and rounds %s to %s', (input, shown) => {
    render(<ProgressBar percent={input} label="p" />);
    const bar = screen.getByRole('progressbar', { name: 'p' });
    expect(bar.getAttribute('aria-valuenow')).toBe(String(shown));
    expect((bar.firstElementChild as HTMLElement).style.width).toBe(`${shown}%`);
  });
  it('uses the finished (emerald) style only at 100', () => {
    for (const [percent, finished] of [[0, false], [1, false], [99, false], [100, true]] as const) {
      const { unmount } = render(<ProgressBar percent={percent} label="p" />);
      const fill = screen.getByRole('progressbar', { name: 'p' }).firstElementChild as HTMLElement;
      expect(fill.className.includes('bg-emerald-400')).toBe(finished);
      expect(fill.className.includes('bg-cyan-400')).toBe(!finished);
      expect(screen.getByText(`${percent}%`).className.includes('text-emerald-300')).toBe(finished);
      unmount();
    }
  });
});

// ---------- 2. StepChoice ----------

describe('StepChoice', () => {
  const deferred = () => {
    let resolve!: () => void;
    const promise = new Promise<void>((r) => (resolve = r));
    return { promise, resolve };
  };

  it('unmarked: two distinct buttons whose names say what they are for', () => {
    render(<StepChoice mark={null} what="The Python Tutorial" onMark={() => Promise.resolve()} />);
    const group = screen.getByRole('group', { name: 'Progress for The Python Tutorial' });
    const buttons = within(group).getAllByRole('button');
    expect(buttons.map((b) => b.textContent)).toEqual(['Mark as completed', 'I already know this']);
    expect(screen.getByRole('button', { name: 'Mark as completed: The Python Tutorial' })).toBeTruthy();
    expect(screen.getByRole('button', { name: 'I already know this: The Python Tutorial' })).toBeTruthy();
    expect(screen.queryByRole('button', { name: /undo/i })).toBeNull();
  });

  it.each([['Mark as completed', 'completed'], ['I already know this', 'already_know']] as const)('"%s" calls onMark(%s) and disables both buttons while the call runs', async (name, reason) => {
    const call = deferred();
    const onMark = vi.fn(() => call.promise);
    render(<StepChoice mark={null} what="the lesson text" onMark={onMark} />);
    fireEvent.click(screen.getByRole('button', { name: `${name}: the lesson text` }));
    expect(onMark).toHaveBeenCalledTimes(1);
    expect(onMark).toHaveBeenCalledWith(reason);
    const buttons = screen.getAllByRole('button') as HTMLButtonElement[];
    expect(buttons.every((b) => b.disabled)).toBe(true);
    fireEvent.click(buttons[0]); // a second click while busy does nothing
    expect(onMark).toHaveBeenCalledTimes(1);
    await act(async () => call.resolve());
    expect((screen.getAllByRole('button') as HTMLButtonElement[]).every((b) => !b.disabled)).toBe(true);
  });

  it('marked: different text for completed, already known and carried over, and an Undo that calls onMark(null)', async () => {
    const onMark = vi.fn(() => Promise.resolve());
    const { rerender } = render(<StepChoice mark={{ reason: 'completed', markedAt: AT }} what="the lesson text" onMark={onMark} />);
    expect(screen.getByText('Marked as completed')).toBeTruthy();
    expect(screen.queryByRole('button', { name: /mark as completed/i })).toBeNull();

    rerender(<StepChoice mark={{ reason: 'already_know', markedAt: AT }} what="the lesson text" onMark={onMark} />);
    expect(screen.getByText('Skipped: you already know this')).toBeTruthy();
    expect(screen.queryByText('Marked as completed')).toBeNull();

    rerender(<StepChoice mark={{ reason: 'completed', carriedOver: true, markedAt: AT }} what="the lesson text" onMark={onMark} />);
    expect(screen.getByText('Counted from your earlier completion')).toBeTruthy();
    expect(screen.queryByText('Marked as completed')).toBeNull();

    const undo = screen.getByRole('button', { name: 'Undo: the lesson text' });
    await act(async () => fireEvent.click(undo));
    expect(onMark).toHaveBeenCalledWith(null);
  });

  it('disables Undo while the call runs', async () => {
    const call = deferred();
    render(<StepChoice mark={{ reason: 'already_know', markedAt: AT }} what="Think Python" onMark={() => call.promise} />);
    const undo = screen.getByRole('button', { name: 'Undo: Think Python' }) as HTMLButtonElement;
    fireEvent.click(undo);
    expect(undo.disabled).toBe(true);
    await act(async () => call.resolve());
    expect(undo.disabled).toBe(false);
  });
});

// ---------- 3. ModuleView ----------

describe('ModuleView progress', () => {
  it('shows the server percent, "x of y steps done" and one line for each kind of step', async () => {
    await renderModule();
    expect(lessonBar().getAttribute('aria-valuenow')).toBe('28'); // 2 of 7
    expect(lessonBar().getAttribute('aria-valuetext')).toBe('28%, 2 of 7 steps done');
    const lines = within(screen.getByRole('list', { name: 'Steps of this lesson' })).getAllByRole('listitem').map((li) => li.textContent);
    expect(lines).toEqual(['○Lesson: not marked yet', '○Resources: 1 of 3 done', '○Exercises: 1 of 2 done', '○Check: not taken yet']);
  });

  it('adds the measured time to the detail once it is a minute or more', async () => {
    server.record.activeSeconds = 150 * 60;
    await renderModule();
    expect(lessonBar().getAttribute('aria-valuetext')).toBe('28%, 2 of 7 steps done. Time on this lesson: 2 h 30 min');
  });

  it('on open it reports the visit with 0 seconds', async () => {
    await renderModule();
    expect(calls.find((c) => c.url.endsWith('/visit'))).toEqual({ method: 'POST', url: `/api/learning/modules/${MODULE_ID}/visit`, body: { seconds: 0 } });
  });

  it('"Mark as completed" on the lesson sends the mark and the page updates at once from the returned module', async () => {
    await renderModule();
    fireEvent.click(screen.getByRole('button', { name: 'Mark as completed: the lesson text' }));
    await waitFor(() => expect(lessonBar().getAttribute('aria-valuenow')).toBe('42')); // 3 of 7
    expect(stepCalls()).toEqual([{ method: 'PUT', url: `/api/learning/modules/${MODULE_ID}/steps`, body: { marks: [{ item: 'lesson', reason: 'completed' }] } }]);
    expect(calls.filter((c) => c.method === 'GET' && c.url === `/api/learning/modules/${MODULE_ID}`)).toHaveLength(1); // no reload needed
    expect(lessonBar().getAttribute('aria-valuetext')).toBe('42%, 3 of 7 steps done');
    expect(screen.getByText('Lesson: read')).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Undo: the lesson text' }).parentElement!.textContent).toContain('Marked as completed');
    expect(screen.queryByRole('button', { name: 'Mark as completed: the lesson text' })).toBeNull();

    fireEvent.click(screen.getByRole('button', { name: 'Undo: the lesson text' }));
    await waitFor(() => expect(lessonBar().getAttribute('aria-valuenow')).toBe('28'));
    expect(stepCalls()[1].body).toEqual({ marks: [{ item: 'lesson', reason: null }] });
  });

  it('"I already know this" on a resource sends that resource with already_know', async () => {
    await renderModule();
    fireEvent.click(screen.getByRole('button', { name: 'I already know this: Think Python' }));
    await waitFor(() => expect(screen.getByText('Resources: 2 of 3 done, 1 of them already known')).toBeTruthy());
    expect(stepCalls().map((c) => c.body)).toEqual([{ marks: [{ item: 'resource', resourceId: 'think-python', reason: 'already_know' }] }]);
    expect(screen.getByRole('button', { name: 'Undo: Think Python' }).parentElement!.textContent).toContain('Skipped: you already know this');
    expect(lessonBar().getAttribute('aria-valuenow')).toBe('42');
  });

  it('"I already know this topic" marks the lesson and only the unmarked resources as already known', async () => {
    await renderModule();
    fireEvent.click(screen.getByRole('button', { name: 'I already know this topic' }));
    await waitFor(() => expect(lessonBar().getAttribute('aria-valuenow')).toBe('71')); // 5 of 7
    expect(stepCalls().map((c) => c.body)).toEqual([
      {
        marks: [
          { item: 'lesson', reason: 'already_know' },
          { item: 'resource', resourceId: 'cs50p', reason: 'already_know' },
          { item: 'resource', resourceId: 'think-python', reason: 'already_know' },
        ],
      },
    ]);
    expect(screen.getByText(/The lesson and its resources marked as already known\. \d+ of \d+ steps done\. Next: do the exercises\./)).toBeTruthy();
    // Nothing left to skip: the button goes away, the exercises and the check stay open
    expect(screen.queryByRole('button', { name: 'I already know this topic' })).toBeNull();
    expect(screen.getByText('Exercises: 1 of 2 done')).toBeTruthy();
    expect(screen.getByText('Check: not taken yet')).toBeTruthy();
  });

  it('has no control that marks an exercise done other than its checkbox, and none that passes the check', async () => {
    await renderModule();
    const marking = screen.getAllByRole('button').map((b) => b.getAttribute('aria-label') ?? b.textContent ?? '').filter((n) => /mark as completed|already know/i.test(n));
    expect(marking.sort()).toEqual(
      [
        'I already know this topic',
        'I already know this: the lesson text', 'Mark as completed: the lesson text',
        ...RESOURCES.filter((r) => r.id !== 'py-tutorial').flatMap((r) => [`I already know this: ${r.title}`, `Mark as completed: ${r.title}`]),
      ].sort()
    );
    expect(screen.queryAllByRole('button', { name: /exercise|pass|assessment|quiz/i })).toEqual([]);
    const boxes = screen.getAllByRole('checkbox');
    expect(boxes).toHaveLength(EXERCISES.length);
    // The only way to the check is a graded submission, and it waits for the answers
    expect((screen.getByRole('button', { name: 'Check my answers' }) as HTMLButtonElement).disabled).toBe(true);

    fireEvent.click(boxes[1]);
    await waitFor(() => expect(screen.getByText('Exercises: 2 of 2 done')).toBeTruthy());
    expect(calls.at(-1)).toEqual({ method: 'PATCH', url: `/api/learning/modules/${MODULE_ID}`, body: { exercises: ['ex-1', 'ex-2'] } });
    expect(stepCalls()).toEqual([]);
  });
});

describe('ModuleView active time (useLessonTime)', () => {
  let visible: DocumentVisibilityState;
  let focused: boolean;
  beforeEach(() => {
    visible = 'visible';
    focused = true;
    vi.spyOn(document, 'visibilityState', 'get').mockImplementation(() => visible);
    vi.spyOn(document, 'hasFocus').mockImplementation(() => focused);
    // setTimeout stays real so that the testing library can wait for the first load
    vi.useFakeTimers({ toFake: ['setInterval', 'clearInterval', 'Date'] });
  });
  const advance = (ms: number) => act(async () => vi.advanceTimersByTime(ms));

  // When a 5 s tick and the 60 s report fall on the same moment either can run first, so a single report is 55 or 60 s.
  // What must hold exactly is the total: every counted 5 s tick is reported once, the rest when the lesson is left.
  const total = () => visits().reduce((a, b) => a + b, 0);

  it('counts time while visible, focused and in use, and reports it about every 60 seconds', async () => {
    const { unmount } = await renderModule();
    expect(visits()).toEqual([0]);
    await advance(59_000);
    expect(visits()).toEqual([0]);
    await advance(1_000);
    expect(visits()).toHaveLength(2);
    expect([55, 60]).toContain(visits()[1]);
    fireEvent.keyDown(window);
    await advance(60_000);
    expect(visits()).toHaveLength(3);
    expect(total()).toBeGreaterThanOrEqual(110);
    unmount();
    expect(total()).toBe(120); // 24 ticks of 5 s, each input within the last two minutes
  });

  it('counts nothing while the window is hidden', async () => {
    visible = 'hidden';
    await renderModule();
    await advance(180_000);
    expect(visits()).toEqual([0]);
  });

  it('counts nothing while the window has no focus', async () => {
    focused = false;
    await renderModule();
    await advance(180_000);
    expect(visits()).toEqual([0]);
  });

  it('counts nothing when there was no input in the last two minutes, and starts again after input', async () => {
    visible = 'hidden';
    const { unmount } = await renderModule();
    await advance(125_000); // the input at opening is now more than two minutes old
    visible = 'visible';
    await advance(60_000);
    expect(visits()).toEqual([0]);
    fireEvent.pointerDown(window);
    await advance(60_000);
    expect(visits().length).toBeGreaterThan(1);
    unmount();
    expect(total()).toBe(60);
  });

  it('stops counting two minutes after the last input', async () => {
    const { unmount } = await renderModule();
    await advance(240_000);
    expect(visits()).toHaveLength(3); // reports at 60 s and 120 s; nothing left to report at 180 s and 240 s
    unmount();
    // Ticks at 5 s … 115 s count; from 120 s on the opening input is two minutes old
    expect(total()).toBe(115);
  });

  it('flushes the time not yet reported when the lesson is left', async () => {
    const { unmount } = await renderModule();
    await advance(20_000);
    expect(visits()).toEqual([0]);
    unmount();
    expect(visits()).toEqual([0, 20]);
  });

  it('flushes when the window is hidden, and does not count the same seconds twice', async () => {
    await renderModule();
    await advance(30_000);
    visible = 'hidden';
    document.dispatchEvent(new Event('visibilitychange'));
    expect(visits()).toEqual([0, 30]);
    await advance(60_000);
    expect(visits()).toEqual([0, 30]);
  });
});

// ---------- 4. DisciplineView ----------

const renderDiscipline = async () => {
  render(<DisciplineView id="data-science" name="Data Science" fields={[]} go={vi.fn()} onNavigate={noop} />);
  await screen.findByRole('heading', { level: 1, name: 'Data Science' });
};

describe('DisciplineView progress', () => {
  it('shows the discipline bar with the counts from progressDetail', async () => {
    await renderDiscipline();
    const bar = screen.getByRole('progressbar', { name: 'Your progress in Data Science' });
    expect(bar.getAttribute('aria-valuenow')).toBe('33');
    const detail = progressDetail(server.discipline.progress);
    expect(detail).toBe('1 of 4 modules completed, 1 of 2 level projects scored, 2 of 4 checks passed');
    expect(bar.getAttribute('aria-valuetext')).toBe(`33%, ${detail}`);
    expect(screen.queryByText(/You have not started this path yet/)).toBeNull();
  });

  it('progressDetail says "project" for one and leaves out parts with nothing to count', () => {
    expect(progressDetail(view({ percent: 0, state: 'not_started', units: [0, 3], modules: [0, 2], projects: [0, 1], quizzes: [0, 0] }))).toBe('0 of 2 modules completed, 0 of 1 level project scored');
  });

  it('has a not-started message and no "Where you left off" line before anything is done', async () => {
    server.discipline = disciplinePayload({ notStarted: true });
    await renderDiscipline();
    expect(screen.getByRole('progressbar', { name: 'Your progress in Data Science' }).getAttribute('aria-valuenow')).toBe('0');
    expect(screen.getByText(/You have not started this path yet/)).toBeTruthy();
    expect(screen.queryByText(/Where you left off/)).toBeNull();
  });

  it('shows "Where you left off" when the last lesson differs from the next step', async () => {
    await renderDiscipline();
    const line = screen.getByText(/Where you left off/);
    expect(line.textContent).toBe('Where you left off: Python basics for data work, 28% done, next read the lesson.');
  });

  it('hides "Where you left off" when it is the same lesson as the next step', async () => {
    server.discipline = disciplinePayload({ next: { kind: 'module', id: MODULE_ID, title: 'Python basics for data work', level: 'beginner', what: 'lesson', minutes: 20 } });
    await renderDiscipline();
    expect(screen.queryByText(/Where you left off/)).toBeNull();
  });

  it('has a progress bar for each written level only, and the percent of a started module', async () => {
    await renderDiscipline();
    expect(screen.getByRole('progressbar', { name: 'Orientation level progress' }).getAttribute('aria-valuenow')).toBe('66');
    expect(screen.getByRole('progressbar', { name: 'Beginner level progress' }).getAttribute('aria-valuenow')).toBe('9');
    for (const name of ['Foundation', 'Intermediate', 'Advanced', 'Expert']) expect(screen.queryByRole('progressbar', { name: `${name} level progress` })).toBeNull();
    expect(screen.getAllByRole('progressbar')).toHaveLength(3);
    expect(screen.getByText((_t, el) => el?.tagName === 'SPAN' && el.textContent === '28% of Python basics for data work done')).toBeTruthy();
  });
});

// ---------- 5. MyLearning ----------

const renderMyLearning = async () => {
  const go = vi.fn();
  render(<MyLearning primaryFieldId="data-science" go={go} onNavigate={noop} />);
  await screen.findByRole('heading', { level: 1, name: 'Learning Center' });
  return go;
};

describe('MyLearning overall progress', () => {
  it('says how progress appears before anything is started, with no bar', async () => {
    await renderMyLearning();
    expect(screen.getByText(/Your progress appears here once you start/)).toBeTruthy();
    expect(screen.queryByRole('region', { name: 'Your overall progress' })).toBeNull();
    expect(screen.queryAllByRole('progressbar')).toEqual([]);
  });

  it('shows the overall bar and "Continue where you left off" for the current lesson', async () => {
    server.overview = overviewPayload({
      overall: { ...view({ percent: 12, state: 'in_progress', units: [1, 8], modules: [1, 6], projects: [0, 2], quizzes: [1, 6], alreadyKnow: 1 }), disciplines: 1 },
      current: { id: MODULE_ID, title: 'Python basics for data work', fieldId: 'data-science', fieldName: 'Data Science', level: 'beginner', lastVisitedAt: AT, percent: 28, steps: fraction(2, 7), nextStep: 'lesson' },
    });
    const go = await renderMyLearning();
    const bar = screen.getByRole('progressbar', { name: 'Your overall progress in 1 path' });
    expect(bar.getAttribute('aria-valuenow')).toBe('12');
    expect(bar.getAttribute('aria-valuetext')).toBe('12%, 1 of 6 modules completed, 0 of 2 level projects scored, 1 of 6 checks passed. 1 step skipped as already known.');
    expect(screen.getByText(/You are working on/).textContent).toBe('You are working on Python basics for data work (Data Science, Beginner level), 28% done. Next: read the lesson.');
    fireEvent.click(screen.getByRole('button', { name: 'Continue where you left off' }));
    expect(go).toHaveBeenCalledWith({ kind: 'module', id: MODULE_ID });
    expect(screen.queryByText(/You have finished everything in the paths you started/)).toBeNull();
  });

  it('says so when everything is completed', async () => {
    server.overview = overviewPayload({ overall: { ...view({ percent: 100, state: 'completed', units: [8, 8], modules: [6, 6], projects: [2, 2], quizzes: [6, 6] }), disciplines: 2 } });
    await renderMyLearning();
    expect(screen.getByRole('progressbar', { name: 'Your overall progress in 2 paths' }).getAttribute('aria-valuenow')).toBe('100');
    expect(screen.getByText('You have finished everything in the paths you started.')).toBeTruthy();
    expect(screen.queryByRole('button', { name: 'Continue where you left off' })).toBeNull();
  });
});

// ---------- 6. axe-core ----------

const axeViolations = async (container: HTMLElement) => {
  const result = await axe.run(container, { rules: { 'color-contrast': { enabled: false } } });
  expect(result.passes.length).toBeGreaterThan(10); // axe really ran its rules in jsdom
  return result.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`);
};

describe('accessibility (axe-core in jsdom, color contrast left out)', () => {
  it('ModuleView has no violations, also after a step is marked', async () => {
    const { container } = await renderModule();
    expect(await axeViolations(container)).toEqual([]);
    fireEvent.click(screen.getByRole('button', { name: 'I already know this: Think Python' }));
    await screen.findByText('Skipped: you already know this');
    expect(await axeViolations(container)).toEqual([]);
  });

  it('DisciplineView has no violations', async () => {
    const { container } = render(<DisciplineView id="data-science" name="Data Science" fields={[]} go={vi.fn()} onNavigate={noop} />);
    await screen.findByRole('heading', { level: 1, name: 'Data Science' });
    expect(await axeViolations(container)).toEqual([]);
  });
});
