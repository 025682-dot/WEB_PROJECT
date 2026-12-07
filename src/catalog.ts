import type {
  Course,
  CourseFilterStatus,
  CourseTask,
  CourseVisualConfig,
  LoadState,
  RawCourseData,
  StoredProgressMap
} from './types/course';
import { parseCoursesResponse, parseStoredProgress } from './validation';

const STORAGE_KEY = 'web_project_courses_progress_v1';

const DEFAULT_VISUAL: CourseVisualConfig = {
  tag: 'КУРС',
  icon: '📘',
  start: 'hsl(220, 70%, 50%)',
  end: 'hsl(250, 75%, 60%)'
};

const courseVisuals: Readonly<Record<string, CourseVisualConfig>> = {
  'web-prog': {
    tag: 'WEB / JS',
    icon: '⚡',
    start: 'hsl(222, 85%, 52%)',
    end: 'hsl(258, 82%, 60%)'
  },
  'algo-ds': {
    tag: 'PYTHON / CS',
    icon: '🧩',
    start: 'hsl(198, 86%, 44%)',
    end: 'hsl(224, 82%, 56%)'
  },
  'info-wars': {
    tag: 'БЕЗПЕКА',
    icon: '🛡️',
    start: 'hsl(345, 78%, 50%)',
    end: 'hsl(18, 85%, 54%)'
  },
  'ad-creatives-4': {
    tag: 'КРЕАТИВ',
    icon: '🎨',
    start: 'hsl(276, 76%, 54%)',
    end: 'hsl(322, 82%, 56%)'
  },
  'internet-marketing': {
    tag: 'МАРКЕТИНГ',
    icon: '📈',
    start: 'hsl(156, 74%, 38%)',
    end: 'hsl(186, 82%, 44%)'
  },
  'career-skills': {
    tag: 'КАР’ЄРА',
    icon: '🚀',
    start: 'hsl(32, 90%, 48%)',
    end: 'hsl(12, 86%, 54%)'
  },
  'ad-campaigns': {
    tag: 'КАМПАНІЇ',
    icon: '🎯',
    start: 'hsl(245, 76%, 54%)',
    end: 'hsl(204, 86%, 50%)'
  }
};

function getElement<T extends HTMLElement>(id: string, ctor: { new (): T }): T {
  const el = document.getElementById(id);
  if (!(el instanceof ctor)) {
    throw new Error(`Обов’язковий елемент #${id} не знайдено в DOM.`);
  }
  return el;
}

const cardsContainer = getElement('cards-container', HTMLElement);
const statusBox = getElement('status-box', HTMLElement);
const statusText = getElement('status-text', HTMLElement);
const retryBtn = getElement('retry-btn', HTMLButtonElement);
const resetProgressBtn = getElement('reset-progress-btn', HTMLButtonElement);
const searchInput = getElement('course-search', HTMLInputElement);
const statusSelect = getElement('status-filter', HTMLSelectElement);
const sessionStats = getElement('session-stats', HTMLElement);

const modal = getElement('course-modal', HTMLElement);
const modalCloseBtn = getElement('modal-close-btn', HTMLButtonElement);
const modalTitle = getElement('modal-title', HTMLElement);
const modalStatus = getElement('modal-status', HTMLElement);
const modalDeadline = getElement('modal-deadline', HTMLElement);
const modalProgress = getElement('modal-progress', HTMLElement);
const modalDesc = getElement('modal-desc', HTMLElement);
const modalTasksList = getElement('modal-tasks-list', HTMLUListElement);
const addTaskForm = getElement('add-task-form', HTMLFormElement);
const newTaskInput = getElement('new-task-input', HTMLInputElement);

let allCourses: Course[] = [];
let activeCourseId: string | null = null;
let lastFocusedElement: HTMLElement | null = null;
let activeAbortController: AbortController | null = null;

function isCourseFilterStatus(value: string): value is CourseFilterStatus {
  return (
    value === 'all' || value === 'in-progress' || value === 'not-started' || value === 'completed'
  );
}

function normalizeTask(rawTask: string): CourseTask {
  const trimmed = rawTask.trim();
  if (trimmed.startsWith('✅')) {
    return { text: trimmed.replace(/^✅\s*/, ''), done: true };
  }
  return { text: trimmed.replace(/^(?:⏳|📌)s*/u, ''), done: false };
}

function recalculateCourseState(course: Course): void {
  const total = course.tasks.length;
  if (total === 0) {
    course.progress = 0;
    course.status = 'not-started';
    course.statusLabel = 'Потрібно почати';
    return;
  }

  const doneCount = course.tasks.filter((task) => task.done).length;
  course.progress = Math.round((doneCount / total) * 100);

  if (course.progress === 100) {
    course.status = 'completed';
    course.statusLabel = 'Завершено (100%)';
  } else if (course.progress === 0) {
    course.status = 'not-started';
    course.statusLabel = 'Потрібно почати';
  } else {
    course.status = 'in-progress';
    course.statusLabel = 'В процесі';
  }
}

function saveProgressToStorage(): void {
  const payload: StoredProgressMap = {};
  for (const course of allCourses) {
    payload[course.id] = course.tasks;
  }
  localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
}

function loadProgressFromStorage(): StoredProgressMap {
  return parseStoredProgress(localStorage.getItem(STORAGE_KEY));
}

function applySavedProgress(rawCourses: RawCourseData[]): Course[] {
  const saved = loadProgressFromStorage();
  return rawCourses.map((raw) => {
    const savedTasks = saved[raw.id];
    const tasks: CourseTask[] = savedTasks
      ? savedTasks.map((t) => ({ ...t }))
      : raw.tasks.map(normalizeTask);
    const course: Course = {
      id: raw.id,
      title: raw.title,
      status: raw.status,
      statusLabel: raw.statusLabel,
      progress: raw.progress,
      deadline: raw.deadline,
      shortDesc: raw.shortDesc,
      tasks
    };
    recalculateCourseState(course);
    return course;
  });
}

function syncControlsFromUrl(): void {
  const params = new URLSearchParams(window.location.search);
  const queryParam = params.get('q');
  const statusParam = params.get('status');

  if (queryParam !== null) {
    searchInput.value = queryParam;
  }
  if (statusParam !== null && isCourseFilterStatus(statusParam)) {
    statusSelect.value = statusParam;
  }
}

function syncUrlFromControls(): void {
  const params = new URLSearchParams();
  const query = searchInput.value.trim();
  const status = statusSelect.value;

  if (query.length > 0) {
    params.set('q', query);
  }
  if (status !== 'all') {
    params.set('status', status);
  }

  const queryString = params.toString();
  const newUrl =
    queryString.length > 0
      ? `${window.location.pathname}?${queryString}`
      : window.location.pathname;
  window.history.replaceState(null, '', newUrl);
}

function updateSessionSummary(): void {
  const total = allCourses.length;
  if (total === 0) {
    sessionStats.textContent = 'Дані про дисципліни відсутні.';
    return;
  }

  const completed = allCourses.filter((c) => c.status === 'completed').length;
  const inProgress = allCourses.filter((c) => c.status === 'in-progress').length;
  const avgProgress = Math.round(allCourses.reduce((sum, c) => sum + c.progress, 0) / total);

  sessionStats.textContent = `Закрито: ${completed} із ${total} • В роботі: ${inProgress} • Середній прогрес: ${avgProgress}%`;
}

function renderState(state: LoadState): void {
  if (state.status === 'loading') {
    cardsContainer.innerHTML = '';
    statusBox.hidden = false;
    statusText.textContent = 'Завантаження дисциплін...';
    retryBtn.hidden = true;
    return;
  }

  if (state.status === 'empty') {
    cardsContainer.innerHTML = '';
    statusBox.hidden = false;
    statusText.textContent = state.message;
    retryBtn.hidden = true;
    return;
  }

  if (state.status === 'error') {
    cardsContainer.innerHTML = '';
    statusBox.hidden = false;
    statusText.textContent = state.message;
    retryBtn.hidden = false;
    return;
  }

  statusBox.hidden = true;
  retryBtn.hidden = true;
  cardsContainer.innerHTML = '';

  const fragment = document.createDocumentFragment();

  for (const course of state.courses) {
    const visual = courseVisuals[course.id] ?? DEFAULT_VISUAL;

    const article = document.createElement('article');
    article.className = 'course-card';

    const banner = document.createElement('div');
    banner.className = 'course-banner';
    banner.style.background = `linear-gradient(135deg, ${visual.start}, ${visual.end})`;

    const tag = document.createElement('span');
    tag.className = 'course-tag';
    tag.textContent = visual.tag;

    const icon = document.createElement('span');
    icon.className = 'course-icon';
    icon.setAttribute('aria-hidden', 'true');
    icon.textContent = visual.icon;

    banner.append(tag, icon);

    const content = document.createElement('div');
    content.className = 'course-content';

    const title = document.createElement('h3');
    title.className = 'course-title';
    title.textContent = course.title;

    const desc = document.createElement('p');
    desc.className = 'course-desc';
    desc.textContent = course.shortDesc;

    const progressWrapper = document.createElement('div');
    progressWrapper.className = 'progress-wrapper';

    const progressHeader = document.createElement('div');
    progressHeader.className = 'progress-header';

    const statusSpan = document.createElement('span');
    statusSpan.textContent = course.statusLabel;

    const percentSpan = document.createElement('span');
    percentSpan.textContent = `${course.progress}%`;

    progressHeader.append(statusSpan, percentSpan);

    const track = document.createElement('div');
    track.className = 'progress-track';

    const fill = document.createElement('div');
    fill.className = 'progress-fill';
    fill.style.width = `${course.progress}%`;
    fill.style.background = `linear-gradient(90deg, ${visual.start}, ${visual.end})`;

    track.append(fill);
    progressWrapper.append(progressHeader, track);

    const footer = document.createElement('div');
    footer.className = 'card-footer';

    const badge = document.createElement('span');
    badge.className = `badge badge--${course.status}`;
    badge.textContent = course.status === 'completed' ? 'Зараховано' : 'Є завдання';

    const detailsBtn = document.createElement('button');
    detailsBtn.type = 'button';
    detailsBtn.className = 'btn btn--primary';
    detailsBtn.textContent = 'Деталі';
    detailsBtn.dataset.courseId = course.id;

    footer.append(badge, detailsBtn);
    content.append(title, desc, progressWrapper, footer);
    article.append(banner, content);
    fragment.append(article);
  }

  cardsContainer.append(fragment);
}

function applyFilters(): void {
  const query = searchInput.value.trim().toLowerCase();
  const selectedStatus = isCourseFilterStatus(statusSelect.value) ? statusSelect.value : 'all';

  const filtered = allCourses.filter((course) => {
    const matchesStatus = selectedStatus === 'all' || course.status === selectedStatus;
    const matchesQuery =
      query.length === 0 ||
      course.title.toLowerCase().includes(query) ||
      course.shortDesc.toLowerCase().includes(query) ||
      course.tasks.some((task) => task.text.toLowerCase().includes(query));

    return matchesStatus && matchesQuery;
  });

  if (filtered.length === 0) {
    renderState({ status: 'empty', message: 'За вашим запитом дисциплін не знайдено.' });
    return;
  }

  renderState({ status: 'success', courses: filtered });
}

async function fetchCourses(): Promise<void> {
  if (activeAbortController) {
    activeAbortController.abort();
  }
  activeAbortController = new AbortController();

  renderState({ status: 'loading' });

  try {
    const dataUrl = `${import.meta.env.BASE_URL}data/courses.json`;
    const response = await fetch(dataUrl, { signal: activeAbortController.signal });

    if (!response.ok) {
      throw new Error(`Помилка HTTP: ${response.status}`);
    }

    const rawJson: unknown = await response.json();
    const validatedCourses = parseCoursesResponse(rawJson);

    allCourses = applySavedProgress(validatedCourses);
    updateSessionSummary();
    applyFilters();
  } catch (error: unknown) {
    if (error instanceof DOMException && error.name === 'AbortError') {
      return;
    }
    const reason = error instanceof Error ? error.message : 'Невідома помилка мережі';
    renderState({
      status: 'error',
      message: `Не вдалося завантажити список дисциплін (${reason}). Спробуйте ще раз.`
    });
  }
}

function renderModalTasks(course: Course): void {
  modalStatus.textContent = course.statusLabel;
  modalProgress.textContent = `${course.progress}%`;
  modalTasksList.innerHTML = '';

  course.tasks.forEach((task, index) => {
    const li = document.createElement('li');
    li.className = 'task-item';

    const label = document.createElement('label');
    label.className = 'task-label';

    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.checked = task.done;
    checkbox.dataset.taskIndex = String(index);

    const textSpan = document.createElement('span');
    textSpan.className = task.done ? 'task-text task-text--done' : 'task-text';
    textSpan.textContent = task.text;

    label.append(checkbox, textSpan);
    li.append(label);
    modalTasksList.append(li);
  });
}

function openCourseModal(course: Course): void {
  activeCourseId = course.id;
  lastFocusedElement =
    document.activeElement instanceof HTMLElement ? document.activeElement : null;

  modalTitle.textContent = course.title;
  modalDeadline.textContent = course.deadline;
  modalDesc.textContent = course.shortDesc;
  renderModalTasks(course);

  modal.hidden = false;
  modalCloseBtn.focus();
}

function closeCourseModal(): void {
  modal.hidden = true;
  activeCourseId = null;
  if (lastFocusedElement) {
    lastFocusedElement.focus();
  }
}

cardsContainer.addEventListener('click', (event: MouseEvent) => {
  const target = event.target;
  if (!(target instanceof HTMLElement)) {
    return;
  }

  const button = target.closest('button[data-course-id]');
  if (!(button instanceof HTMLButtonElement)) {
    return;
  }

  const courseId = button.dataset.courseId;
  const course = allCourses.find((item) => item.id === courseId);
  if (course) {
    openCourseModal(course);
  }
});

modalTasksList.addEventListener('change', (event: Event) => {
  const target = event.target;
  if (!(target instanceof HTMLInputElement) || target.type !== 'checkbox') {
    return;
  }

  const course = allCourses.find((item) => item.id === activeCourseId);
  if (!course) {
    return;
  }

  const index = Number(target.dataset.taskIndex);
  const task = course.tasks[index];
  if (!task) {
    return;
  }

  task.done = target.checked;
  recalculateCourseState(course);
  saveProgressToStorage();
  renderModalTasks(course);
  updateSessionSummary();
  applyFilters();
});

addTaskForm.addEventListener('submit', (event: SubmitEvent) => {
  event.preventDefault();
  const course = allCourses.find((item) => item.id === activeCourseId);
  if (!course) {
    return;
  }

  const text = newTaskInput.value.trim();
  if (text.length === 0) {
    return;
  }

  course.tasks.push({ text, done: false });
  newTaskInput.value = '';
  recalculateCourseState(course);
  saveProgressToStorage();
  renderModalTasks(course);
  updateSessionSummary();
  applyFilters();
});

searchInput.addEventListener('input', () => {
  syncUrlFromControls();
  applyFilters();
});

statusSelect.addEventListener('change', () => {
  syncUrlFromControls();
  applyFilters();
});

retryBtn.addEventListener('click', () => {
  void fetchCourses();
});

resetProgressBtn.addEventListener('click', () => {
  localStorage.removeItem(STORAGE_KEY);
  void fetchCourses();
});

modalCloseBtn.addEventListener('click', closeCourseModal);

modal.addEventListener('click', (event: MouseEvent) => {
  if (event.target === modal) {
    closeCourseModal();
  }
});

document.addEventListener('keydown', (event: KeyboardEvent) => {
  if (event.key === 'Escape' && !modal.hidden) {
    closeCourseModal();
  }
});

syncControlsFromUrl();
void fetchCourses();
