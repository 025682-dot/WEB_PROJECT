(() => {
    const STORAGE_KEY = 'web_project_courses_progress_v1';

    const cardsContainer = document.getElementById('cards-container');
    const statusContainer = document.getElementById('status-container');
    const statusText = document.getElementById('status-text');
    const retryBtn = document.getElementById('retry-btn');
    const searchInput = document.getElementById('search-input');
    const statusSelect = document.getElementById('status-select');
    const summaryStats = document.getElementById('summary-stats');
    const resetProgressBtn = document.getElementById('reset-progress-btn');

    const modal = document.getElementById('course-modal');
    const modalTitle = document.getElementById('modal-title');
    const modalStatus = document.getElementById('modal-status');
    const modalProgress = document.getElementById('modal-progress');
    const modalDeadline = document.getElementById('modal-deadline');
    const modalDesc = document.getElementById('modal-desc');
    const modalTasks = document.getElementById('modal-tasks');
    const addTaskForm = document.getElementById('add-task-form');
    const newTaskInput = document.getElementById('new-task-input');
    const modalCloseBtn = document.getElementById('modal-close');
    const modalOkBtn = document.getElementById('modal-ok-btn');

    const courseVisuals = {
        'web-prog': { tag: '3 КУРС • FRONTEND', icon: '</>', start: 'hsl(220, 82%, 34%)', end: 'hsl(245, 70%, 16%)' },
        'algo-ds': { tag: '3 КУРС • PYTHON', icon: 'λ', start: 'hsl(205, 85%, 30%)', end: 'hsl(225, 75%, 14%)' },
        'info-wars': { tag: '3 КУРС • БЕЗПЕКА', icon: '◈', start: 'hsl(32, 85%, 36%)', end: 'hsl(220, 60%, 16%)' },
        'ad-creatives-4': { tag: '4 КУРС • МЕДІА', icon: '✦', start: 'hsl(265, 68%, 35%)', end: 'hsl(230, 65%, 15%)' },
        'internet-marketing': { tag: '3 КУРС • АНАЛІТИКА', icon: '↗', start: 'hsl(160, 72%, 28%)', end: 'hsl(210, 65%, 14%)' },
        'career-skills': { tag: '3 КУРС • SOFT SKILLS', icon: '★', start: 'hsl(190, 78%, 30%)', end: 'hsl(225, 70%, 15%)' },
        'ad-campaigns': { tag: '3 КУРС • МАРКЕТИНГ', icon: '◎', start: 'hsl(145, 65%, 28%)', end: 'hsl(200, 65%, 14%)' }
    };

    let allCourses = [];
    let activeCourseId = null;
    let currentController = null;
    let lastFocusedElement = null;

    function normalizeTasks(rawTasks) {
        return rawTasks.map((item) => {
            if (typeof item === 'object' && item !== null) return item;
            const isDone = item.startsWith('✅');
            const cleanText = item.replace(/^[✅⏳📌]\s*/, '');
            return { text: cleanText, done: isDone };
        });
    }

    function recalculateCourseState(course) {
        const total = course.taskItems.length;
        if (total === 0) {
            course.progress = 0;
            course.status = 'todo';
            course.statusLabel = 'Потрібно почати';
            return;
        }
        const completed = course.taskItems.filter((t) => t.done).length;
        course.progress = Math.round((completed / total) * 100);

        if (course.progress === 100) {
            course.status = 'done';
            course.statusLabel = 'Завершено (100%)';
        } else if (course.progress === 0) {
            course.status = 'todo';
            course.statusLabel = 'Потрібно почати';
        } else {
            course.status = 'in-progress';
            course.statusLabel = 'В процесі';
        }
    }

    function saveProgressToStorage() {
        const stateToSave = {};
        allCourses.forEach((course) => {
            stateToSave[course.id] = course.taskItems;
        });
        localStorage.setItem(STORAGE_KEY, JSON.stringify(stateToSave));
    }

    function applySavedProgress(courses) {
        let savedState = {};
        try {
            savedState = JSON.parse(localStorage.getItem(STORAGE_KEY)) || {};
        } catch {
            savedState = {};
        }

        return courses.map((course) => {
            const copy = { ...course };
            if (Array.isArray(savedState[copy.id])) {
                copy.taskItems = savedState[copy.id];
                recalculateCourseState(copy);
            } else {
                copy.taskItems = normalizeTasks(copy.tasks || []);
            }
cat << 'EOF' > js/catalog.js
(() => {
    const STORAGE_KEY = 'web_project_courses_progress_v1';

    const cardsContainer = document.getElementById('cards-container');
    const statusContainer = document.getElementById('status-container');
    const statusText = document.getElementById('status-text');
    const retryBtn = document.getElementById('retry-btn');
    const searchInput = document.getElementById('search-input');
    const statusSelect = document.getElementById('status-select');
    const summaryStats = document.getElementById('summary-stats');
    const resetProgressBtn = document.getElementById('reset-progress-btn');

    const modal = document.getElementById('course-modal');
    const modalTitle = document.getElementById('modal-title');
    const modalStatus = document.getElementById('modal-status');
    const modalProgress = document.getElementById('modal-progress');
    const modalDeadline = document.getElementById('modal-deadline');
    const modalDesc = document.getElementById('modal-desc');
    const modalTasks = document.getElementById('modal-tasks');
    const addTaskForm = document.getElementById('add-task-form');
    const newTaskInput = document.getElementById('new-task-input');
    const modalCloseBtn = document.getElementById('modal-close');
    const modalOkBtn = document.getElementById('modal-ok-btn');

    const courseVisuals = {
        'web-prog': { tag: '3 КУРС • FRONTEND', icon: '</>', start: 'hsl(220, 82%, 34%)', end: 'hsl(245, 70%, 16%)' },
        'algo-ds': { tag: '3 КУРС • PYTHON', icon: 'λ', start: 'hsl(205, 85%, 30%)', end: 'hsl(225, 75%, 14%)' },
        'info-wars': { tag: '3 КУРС • БЕЗПЕКА', icon: '◈', start: 'hsl(32, 85%, 36%)', end: 'hsl(220, 60%, 16%)' },
        'ad-creatives-4': { tag: '4 КУРС • МЕДІА', icon: '✦', start: 'hsl(265, 68%, 35%)', end: 'hsl(230, 65%, 15%)' },
        'internet-marketing': { tag: '3 КУРС • АНАЛІТИКА', icon: '↗', start: 'hsl(160, 72%, 28%)', end: 'hsl(210, 65%, 14%)' },
        'career-skills': { tag: '3 КУРС • SOFT SKILLS', icon: '★', start: 'hsl(190, 78%, 30%)', end: 'hsl(225, 70%, 15%)' },
        'ad-campaigns': { tag: '3 КУРС • МАРКЕТИНГ', icon: '◎', start: 'hsl(145, 65%, 28%)', end: 'hsl(200, 65%, 14%)' }
    };

    let allCourses = [];
    let activeCourseId = null;
    let currentController = null;
    let lastFocusedElement = null;

    function normalizeTasks(rawTasks) {
        return rawTasks.map((item) => {
            if (typeof item === 'object' && item !== null) return item;
            const isDone = item.startsWith('✅');
            const cleanText = item.replace(/^[✅⏳📌]\s*/, '');
            return { text: cleanText, done: isDone };
        });
    }

    function recalculateCourseState(course) {
        const total = course.taskItems.length;
        if (total === 0) {
            course.progress = 0;
            course.status = 'todo';
            course.statusLabel = 'Потрібно почати';
            return;
        }
        const completed = course.taskItems.filter((t) => t.done).length;
        course.progress = Math.round((completed / total) * 100);

        if (course.progress === 100) {
            course.status = 'done';
            course.statusLabel = 'Завершено (100%)';
        } else if (course.progress === 0) {
            course.status = 'todo';
            course.statusLabel = 'Потрібно почати';
        } else {
            course.status = 'in-progress';
            course.statusLabel = 'В процесі';
        }
    }

    function saveProgressToStorage() {
        const stateToSave = {};
        allCourses.forEach((course) => {
            stateToSave[course.id] = course.taskItems;
        });
        localStorage.setItem(STORAGE_KEY, JSON.stringify(stateToSave));
    }

    function applySavedProgress(courses) {
        let savedState = {};
        try {
            savedState = JSON.parse(localStorage.getItem(STORAGE_KEY)) || {};
        } catch {
            savedState = {};
        }

        return courses.map((course) => {
            const copy = { ...course };
            if (Array.isArray(savedState[copy.id])) {
                copy.taskItems = savedState[copy.id];
                recalculateCourseState(copy);
            } else {
                copy.taskItems = normalizeTasks(copy.tasks || []);
            }
            return copy;
        });
    }

    function restoreFiltersFromURL() {
        const params = new URLSearchParams(window.location.search);
        searchInput.value = params.get('q') || '';
        statusSelect.value = params.get('status') || 'all';
    }

    function syncFiltersToURL() {
        const params = new URLSearchParams();
        if (searchInput.value.trim()) {
            params.set('q', searchInput.value.trim());
        }
        if (statusSelect.value !== 'all') {
            params.set('status', statusSelect.value);
        }
        const newUrl = params.toString()
            ? `${window.location.pathname}?${params.toString()}`
            : window.location.pathname;
        window.history.replaceState(null, '', newUrl);
    }

    function updateSummary(courses) {
        const doneCount = courses.filter((c) => c.progress === 100).length;
        const activeCount = courses.length - doneCount;
        const avgProgress = Math.round(
            courses.reduce((sum, c) => sum + c.progress, 0) / (courses.length || 1)
        );
        summaryStats.textContent = `Закрито: ${doneCount} із ${courses.length} • В роботі: ${activeCount} • Середній прогрес: ${avgProgress}%`;
    }

    function showStatus(message, showRetry = false) {
        cardsContainer.innerHTML = '';
        statusText.textContent = message;
        retryBtn.hidden = !showRetry;
        statusContainer.hidden = false;
    }

    function hideStatus() {
        statusContainer.hidden = true;
        retryBtn.hidden = true;
    }

    function renderCards(courses) {
        cardsContainer.innerHTML = '';

        if (courses.length === 0) {
            showStatus('За вашим запитом дисциплін не знайдено.', false);
            return;
        }

        hideStatus();
        const fragment = document.createDocumentFragment();

        courses.forEach((course) => {
            const visual = courseVisuals[course.id] || {
                tag: 'ДИСЦИПЛІНА',
                icon: '❖',
                start: 'hsl(220, 75%, 30%)',
                end: 'hsl(230, 65%, 15%)'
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

            const content = document.createElement('div');
            content.className = 'card-content';

            const title = document.createElement('h3');
            title.textContent = course.title;

            const desc = document.createElement('p');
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
            fill.className = course.progress === 100 ? 'progress-fill is-done' : 'progress-fill';
            fill.style.width = `${course.progress}%`;

            track.append(fill);
            progressWrapper.append(progressHeader, track);

            const footer = document.createElement('div');
            footer.className = 'card-footer';

            const deadline = document.createElement('span');
            deadline.style.fontSize = 'var(--font-size-sm)';
            deadline.style.color = 'var(--color-text-muted)';
            const remainingTasks = course.taskItems.filter((t) => !t.done).length;
            deadline.textContent = remainingTasks === 0 ? 'Усе виконано' : `Залишилось завдань: ${remainingTasks}`;

            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'btn-primary';
            btn.textContent = 'Деталі';
            btn.dataset.courseId = course.id;

            footer.append(deadline, btn);
            content.append(title, desc, progressWrapper, footer);
            article.append(banner, content);
            fragment.append(article);
        });

        cardsContainer.append(fragment);
    }

    function applyFilters() {
        syncFiltersToURL();
        const query = searchInput.value.trim().toLowerCase();
        const selectedStatus = statusSelect.value;

        const filtered = allCourses.filter((course) => {
            const matchesStatus = selectedStatus === 'all' || course.status === selectedStatus;
            const matchesSearch =
                course.title.toLowerCase().includes(query) ||
                course.shortDesc.toLowerCase().includes(query) ||
                course.taskItems.some((t) => t.text.toLowerCase().includes(query));
            return matchesStatus && matchesSearch;
        });

        renderCards(filtered);
    }

    async function loadCourses() {
        if (currentController) {
            currentController.abort();
        }
        currentController = new AbortController();

        showStatus('Завантаження ваших дисциплін...', false);

        try {
            const response = await fetch('data/courses.json', {
                signal: currentController.signal
            });

            if (!response.ok) {
                throw new Error(`HTTP ${response.status}`);
            }

            const rawCourses = await response.json();
            allCourses = applySavedProgress(rawCourses);
            updateSummary(allCourses);
            applyFilters();
        } catch (error) {
            if (error.name === 'AbortError') return;
            summaryStats.textContent = 'Дані недоступні офлайн';
            showStatus('Не вдалося завантажити список дисциплін. Перевірте мережу.', true);
        }
    }

    function renderModalTasks(course) {
        modalTitle.textContent = course.title;
        modalStatus.textContent = course.statusLabel;
        modalProgress.textContent = course.progress;
        modalDeadline.textContent = course.deadline;
        modalDesc.textContent = course.shortDesc;

        modalTasks.innerHTML = '';
        course.taskItems.forEach((task, index) => {
            const li = document.createElement('li');
            const label = document.createElement('label');
            label.className = 'task-item-label';

            const checkbox = document.createElement('input');
            checkbox.type = 'checkbox';
            checkbox.checked = task.done;
            checkbox.dataset.taskIndex = String(index);

            const span = document.createElement('span');
            span.className = task.done ? 'task-item-text is-completed' : 'task-item-text';
            span.textContent = task.text;

            label.append(checkbox, span);
            li.append(label);
            modalTasks.append(li);
        });
    }

    function openModal(course) {
        lastFocusedElement = document.activeElement;
        activeCourseId = course.id;
        renderModalTasks(course);
        modal.hidden = false;
        modalCloseBtn.focus();
    }

    function closeModal() {
        modal.hidden = true;
        activeCourseId = null;
        if (lastFocusedElement && typeof lastFocusedElement.focus === 'function') {
            lastFocusedElement.focus();
        }
    }

    cardsContainer.addEventListener('click', (event) => {
        const button = event.target.closest('button[data-course-id]');
        if (!button) return;

        const selectedCourse = allCourses.find((item) => item.id === button.dataset.courseId);
        if (selectedCourse) {
            openModal(selectedCourse);
        }
    });

    modalTasks.addEventListener('change', (event) => {
        const checkbox = event.target.closest('input[type="checkbox"][data-task-index]');
        if (!checkbox || !activeCourseId) return;

        const course = allCourses.find((c) => c.id === activeCourseId);
        if (!course) return;

        const idx = Number(checkbox.dataset.taskIndex);
        if (course.taskItems[idx]) {
            course.taskItems[idx].done = checkbox.checked;
            recalculateCourseState(course);
            saveProgressToStorage();
            renderModalTasks(course);
            updateSummary(allCourses);
            applyFilters();
        }
    });

    addTaskForm.addEventListener('submit', (event) => {
        event.preventDefault();
        if (!activeCourseId) return;

        const text = newTaskInput.value.trim();
        if (!text) return;

        const course = allCourses.find((c) => c.id === activeCourseId);
        if (!course) return;

        course.taskItems.push({ text, done: false });
        recalculateCourseState(course);
        saveProgressToStorage();
        newTaskInput.value = '';
        renderModalTasks(course);
        updateSummary(allCourses);
        applyFilters();
    });

    resetProgressBtn.addEventListener('click', () => {
        localStorage.removeItem(STORAGE_KEY);
        loadCourses();
    });

    modalCloseBtn.addEventListener('click', closeModal);
    modalOkBtn.addEventListener('click', closeModal);

    modal.addEventListener('click', (event) => {
        if (event.target === modal) closeModal();
    });

    document.addEventListener('keydown', (event) => {
        if (event.key === 'Escape' && !modal.hidden) closeModal();
    });

    searchInput.addEventListener('input', applyFilters);
    statusSelect.addEventListener('change', applyFilters);
    retryBtn.addEventListener('click', loadCourses);

    restoreFiltersFromURL();
    loadCourses();
})();
