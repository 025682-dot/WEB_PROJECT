import type { Course, CourseStatus, CourseTask, RawCourseData, StoredProgressMap } from './types/course';
import { parseCoursesResponse, parseStoredProgress } from './validation';

const STORAGE_KEY = 'web_project_courses_progress_v1';

function getElement<T extends HTMLElement>(id: string): T {
  const el = document.getElementById(id);
  if (!el) {
    throw new Error(`Елемент із id="${id}" не знайдено в DOM.`);
  }
  return el as T;
}

const cardsContainer = getElement<HTMLElement>('cards-container');
const statusContainer = getElement<HTMLElement>('status-container');
const statusText = getElement<HTMLElement>('status-text');
const retryBtn = getElement<HTMLButtonElement>('retry-btn');
const searchInput = getElement<HTMLInputElement>('search-input');
const statusSelect = getElement<HTMLSelectElement>('status-select');
const summaryStats = getElement<HTMLElement>('summary-stats');
const resetProgressBtn = getElement<HTMLButtonElement>('reset-progress-btn');

const modal = getElement<HTMLElement>('course-modal');
const modalTitle = getElement<HTMLElement>('modal-title');
const modalStatus = getElement<HTMLElement>('modal-status');
const modalProgress = getElement<HTMLElement>('modal-progress');
const modalDeadline = getElement<HTMLElement>('modal-deadline');
const modalDesc = getElement<HTMLElement>('modal-desc');
const modalTasks = getElement<HTMLElement>('modal-tasks');
const addTaskForm = getElement<HTMLFormElement>('add-task-form');
const newTaskInput = getElement<HTMLInputElement>('new-task-input');
const modalCloseBtn = getElement<HTMLButtonElement>('modal-close');
const modalOkBtn = getElement<HTMLButtonElement>('modal-ok-btn');

interface CourseVisual {
  tag: string;
  icon: string;
  start: string;
  end: string;
}

const courseVisuals: Record<string, CourseVisual> = {
  'web-prog': { tag: '3 КУРС • FRONTEND', icon: '</>', start: 'hsl(220, 82%, 34%)', end: 'hsl(245, 70%, 16%)' },
  'algo-ds': { tag: '3 КУРС • PYTHON', icon: 'λ', start: 'hsl(205, 85%, 30%)', end: 'hsl(225, 75%, 14%)' },
  'info-wars': { tag: '3 КУРС • БЕЗПЕКА', icon: '◈', start: 'hsl(32, 85%, 36%)', end: 'hsl(220, 60%, 16%)' },
  'ad-creatives-4': { tag: '4 КУРС • МЕДІА', icon: '✦', start: 'hsl(265, 68%, 35%)', end: 'hsl(230, 65%, 15%)' },
  'internet-marketing': { tag: '3 КУРС • АНАЛІТИКА', icon: '↗', start: 'hsl(160, 72%, 28%)', end: 'hsl(210, 65%, 14%)' },
  'career-skills': { tag: '3 КУРС • SOFT SKILLS', icon: '★', start: 'hsl(190, 78%, 30%)', end: 'hsl(225, 70%, 15%)' },
  'ad-campaigns': { tag: '3 КУРС • МАРКЕТИНГ', icon: '◉', start: 'hsl(145, 65%, 28%)', end: 'hsl(200, 65%, 14%)' },
};

let allCourses: Course[] = [];
let activeCourseId: string | null = null;
let currentController: AbortController | null = null;
let lastFocusedElement: HTMLElement | null = null;

function normalizeTasks(rawTasks: string[]): CourseTask[] {
  return rawTasks.map((item) => {
    const isDone = item.startsWith('☑');
    const cleanText = item.replace(/^[☑⏳📌]\s*/u, '');
    return { text: cleanText, done: isDone };
  });
}

function getStatusLabel(status: CourseStatus, progress: number): string {
  if (status === 'completed' || progress === 100) return 'Завершено (100%)';
  if (status === 'not-started' || progress === 0) return 'Потрібно почати';
  return 'В процесі';
}

function recalculateCourseState(course: Course): void {
  const total = course.taskItems.length;
  if (total === 0) {
    course.progress = 0;
    course.status = 'not-started';
    course.statusLabel = 'Потрібно почати';
    return;
  }

  const completed = course.taskItems.filter((t) => t.done).length;
  course.progress = Math.round((completed / total) * 100);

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
    payload[course.id] = course.taskItems;
  }
  localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
}

function restoreFiltersFromURL(): void {
  const params = new URLSearchParams(window.location.search);
  const query = params.get('q');
  const status = params.get('status');

  if (query) {
    searchInput.value = query;
  }
  if (status && ['all', 'in-progress', 'todo', 'done', 'not-started', 'completed'].includes(status)) {
    statusSelect.value = status;
  }
}

function syncFiltersToURL(): void {
  const url = new URL(window.location.href);
  const query = searchInput.value.trim();
  const status = statusSelect.value;

  if (query) {
    url.searchParams.set('q', query);
  } else {
    url.searchParams.delete('q');
  }

  if (status !== 'all') {
    url.searchParams.set('status', status);
  } else {
    url.searchParams.delete('status');
  }

  window.history.replaceState({}, '', url);
}

function updateSummaryStats(): void {
  const total = allCourses.length;
  const completed = allCourses.filter((c) => c.status === 'completed').length;
  const inProgress = allCourses.filter((c) => c.status === 'in-progress').length;
  const avgProgress =
    total > 0 ? Math.round(allCourses.reduce((sum, c) => sum + c.progress, 0) / total) : 0;

  summaryStats.textContent = `Закрито: ${completed} із ${total} • В роботі: ${inProgress} • Середній прогрес: ${avgProgress}%`;
}

function showStatusMessage(message: string, isError = false): void {
  statusText.textContent = message;
  statusContainer.hidden = false;
  retryBtn.hidden = !isError;
}

function hideStatus(): void {
  statusContainer.hidden = true;
  retryBtn.hidden = true;
}

function renderCards(courses: Course[]): void {
  cardsContainer.replaceChildren();

  if (courses.length === 0) {
    showStatusMessage('За вашим запитом дисциплін не знайдено.', false);
    return;
  }

  hideStatus();
  const fragment = document.createDocumentFragment();

  for (const course of courses) {
    const visual: CourseVisual = courseVisuals[course.id] ?? {
      tag: 'КУРС',
      icon: '◈',
      start: 'hsl(220, 75%, 32%)',
      end: 'hsl(240, 65%, 16%)',
    };

    const article = document.createElement('article');
    article.className = 'card';

    const banner = document.createElement('div');
    banner.className = 'card-banner';
    banner.style.setProperty('--banner-start', visual.start);
    banner.style.setProperty('--banner-end', visual.end);

    const badge = document.createElement('span');
    badge.className = 'card-badge';
    badge.textContent = visual.tag;

    const icon = document.createElement('div');
    icon.className = 'card-icon';
    icon.setAttribute('aria-hidden', 'true');
    icon.textContent = visual.icon;

    banner.append(badge, icon);

    const body = document.createElement('div');
    body.className = 'card-content';

    const title = document.createElement('h3');
    title.className = 'card-title';
    title.textContent = course.title;

    const desc = document.createElement('p');
    desc.className = 'card-desc';
    desc.textContent = course.shortDesc;

    const progressWrapper = document.createElement('div');
    progressWrapper.className = 'progress-wrapper';

    const progressHeader = document.createElement('div');
    progressHeader.className = 'progress-header';

    const statusSpan = document.createElement('span');
    statusSpan.textContent = course.statusLabel;

    const percentStrong = document.createElement('strong');
    percentStrong.textContent = `Виконано ${course.progress}%`;

    progressHeader.append(statusSpan, percentStrong);

    const track = document.createElement('div');
    track.className = 'progress-track';

    const fill = document.createElement('div');
    fill.className = `progress-fill ${course.progress === 100 ? 'is-done' : 'progress-fill'}`;
    fill.style.width = `${course.progress}%`;

    track.appendChild(fill);
    progressWrapper.append(progressHeader, track);

    const footer = document.createElement('div');
    footer.className = 'card-footer';

    const deadlineSpan = document.createElement('span');
    deadlineSpan.className = 'card-deadline';
    const remaining = course.taskItems.filter((t) => !t.done).length;
    deadlineSpan.textContent = remaining === 0 ? 'Усе виконано' : `Залишилось завдань: ${remaining}`;

    const detailsBtn = document.createElement('button');
    detailsBtn.type = 'button';
    detailsBtn.className = 'btn btn-primary';
    detailsBtn.textContent = 'Деталі';
    detailsBtn.dataset.courseId = course.id;

    footer.append(deadlineSpan, detailsBtn);
    body.append(title, desc, progressWrapper, footer);
    article.append(banner, body);
    fragment.appendChild(article);
  }

  cardsContainer.appendChild(fragment);
}

function normalizeFilterStatus(rawStatus: string): CourseStatus | 'all' {
  if (rawStatus === 'todo' || rawStatus === 'not-started') return 'not-started';
  if (rawStatus === 'done' || rawStatus === 'completed') return 'completed';
  if (rawStatus === 'in-progress') return 'in-progress';
  return 'all';
}

function applyFilters(): void {
  const query = searchInput.value.trim().toLowerCase();
  const selectedStatus = normalizeFilterStatus(statusSelect.value);

  syncFiltersToURL();

  const filtered = allCourses.filter((course) => {
    const matchesStatus = selectedStatus === 'all' || course.status === selectedStatus;
    const matchesQuery =
      query === '' ||
      course.title.toLowerCase().includes(query) ||
      course.shortDesc.toLowerCase().includes(query) ||
      course.taskItems.some((t) => t.text.toLowerCase().includes(query));

    return matchesStatus && matchesQuery;
  });

  renderCards(filtered);
}

async function loadCourses(): Promise<void> {
  if (currentController) {
    currentController.abort();
  }
  currentController = new AbortController();

  showStatusMessage('Завантаження даних дисциплін...', false);

  try {
    const dataUrl = `${import.meta.env.BASE_URL}data/courses.json`;
    const response = await fetch(dataUrl, {
      signal: currentController.signal,
    });

    if (!response.ok) {
      throw new Error(`HTTP error ${response.status}`);
    }

    const rawJson: unknown = await response.json();
    const rawData: RawCourseData[] = parseCoursesResponse(rawJson);
    const savedMap = parseStoredProgress(localStorage.getItem(STORAGE_KEY));

    allCourses = rawData.map((item) => {
      const taskItems = savedMap[item.id] ?? normalizeTasks(item.tasks);
      const course: Course = {
        ...item,
        statusLabel: getStatusLabel(item.status, item.progress),
        taskItems,
      };
      recalculateCourseState(course);
      return course;
    });

    updateSummaryStats();
    applyFilters();
  } catch (error: unknown) {
    if (error instanceof DOMException && error.name === 'AbortError') return;
    const msg = error instanceof Error ? error.message : 'Невідома помилка';
    showStatusMessage(`Не вдалося завантажити список дисциплін (${msg}). Перевірте підключення.`, true);
  }
}

function renderModalTasks(course: Course): void {
  modalStatus.textContent = course.statusLabel;
  modalProgress.textContent = `Прогрес: ${course.progress}%`;
  modalDeadline.textContent = course.deadline;

  modalTasks.replaceChildren();
  course.taskItems.forEach((task, index) => {
    const li = document.createElement('li');
    li.className = 'modal-task-item';

    const label = document.createElement('label');
    label.className = 'task-checkbox-label';

    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.checked = task.done;
    checkbox.dataset.taskIndex = String(index);

    const span = document.createElement('span');
    span.className = task.done ? 'task-text is-completed' : 'task-text';
    span.textContent = task.text;

    label.append(checkbox, span);
    li.appendChild(label);
    modalTasks.appendChild(li);
  });
}

function openModal(course: Course): void {
  activeCourseId = course.id;
  lastFocusedElement = document.activeElement as HTMLElement | null;

  modalTitle.textContent = course.title;
  modalDesc.textContent = course.shortDesc;
  renderModalTasks(course);

  modal.hidden = false;
  document.body.style.overflow = 'hidden';
  modalCloseBtn.focus();
}

function closeModal(): void {
  modal.hidden = true;
  document.body.style.overflow = '';
  activeCourseId = null;
  if (lastFocusedElement && typeof lastFocusedElement.focus === 'function') {
    lastFocusedElement.focus();
  }
}

cardsContainer.addEventListener('click', (event: MouseEvent) => {
  const target = event.target as HTMLElement | null;
  const btn = target?.closest<HTMLButtonElement>('button[data-course-id]');
  if (!btn) return;

  const course = allCourses.find((item) => item.id === btn.dataset.courseId);
  if (course) {
    openModal(course);
  }
});

modalTasks.addEventListener('change', (event: Event) => {
  const target = event.target as HTMLInputElement | null;
  if (!target || target.type !== 'checkbox' || activeCourseId === null) return;

  const course = allCourses.find((c) => c.id === activeCourseId);
  if (!course) return;

  const index = Number(target.dataset.taskIndex);
  const task = course.taskItems[index];
  if (task) {
    task.done = target.checked;
    recalculateCourseState(course);
    saveProgressToStorage();
    renderModalTasks(course);
    updateSummaryStats();
    applyFilters();
  }
});

addTaskForm.addEventListener('submit', (event: SubmitEvent) => {
  event.preventDefault();
  if (activeCourseId === null) return;

  const text = newTaskInput.value.trim();
  if (!text) return;

  const course = allCourses.find((c) => c.id === activeCourseId);
  if (course) {
    course.taskItems.push({ text, done: false });
    newTaskInput.value = '';
    recalculateCourseState(course);
    saveProgressToStorage();
    renderModalTasks(course);
    updateSummaryStats();
    applyFilters();
  }
});

resetProgressBtn.addEventListener('click', () => {
  localStorage.removeItem(STORAGE_KEY);
  void loadCourses();
});

modalCloseBtn.addEventListener('click', closeModal);
modalOkBtn.addEventListener('click', closeModal);

modal.addEventListener('click', (event: MouseEvent) => {
  if (event.target === modal) {
    closeModal();
  }
});

document.addEventListener('keydown', (event: KeyboardEvent) => {
  if (event.key === 'Escape' && !modal.hidden) {
    closeModal();
  }
});

searchInput.addEventListener('input', applyFilters);
statusSelect.addEventListener('change', applyFilters);
retryBtn.addEventListener('click', () => void loadCourses());

restoreFiltersFromURL();
void loadCourses();
