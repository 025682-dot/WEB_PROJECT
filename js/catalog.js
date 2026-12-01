(() => {
    const cardsContainer = document.getElementById('cards-container');
    const statusContainer = document.getElementById('status-container');
    const statusText = document.getElementById('status-text');
    const retryBtn = document.getElementById('retry-btn');
    const searchInput = document.getElementById('search-input');
    const statusSelect = document.getElementById('status-select');
    const summaryStats = document.getElementById('summary-stats');

    const modal = document.getElementById('course-modal');
    const modalTitle = document.getElementById('modal-title');
    const modalStatus = document.getElementById('modal-status');
    const modalProgress = document.getElementById('modal-progress');
    const modalDeadline = document.getElementById('modal-deadline');
    const modalDesc = document.getElementById('modal-desc');
    const modalTasks = document.getElementById('modal-tasks');
    const modalCloseBtn = document.getElementById('modal-close');
    const modalOkBtn = document.getElementById('modal-ok-btn');

    let allCourses = [];
    let currentController = null;
    let lastFocusedElement = null;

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
            const article = document.createElement('article');
            article.className = 'card';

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

            const percentSpan = document.createElement('span');
            percentSpan.textContent = `${course.progress}%`;

            progressHeader.append(statusSpan, percentSpan);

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
            deadline.textContent = course.progress === 100 ? 'Зараховано' : 'Є завдання';

            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'btn-primary';
            btn.textContent = 'Деталі';
            btn.dataset.courseId = course.id;

            footer.append(deadline, btn);
            article.append(title, desc, progressWrapper, footer);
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
                course.deadline.toLowerCase().includes(query);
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

            allCourses = await response.json();
            updateSummary(allCourses);
            applyFilters();
        } catch (error) {
            if (error.name === 'AbortError') return;
            summaryStats.textContent = 'Дані недоступні офлайн';
            showStatus('Не вдалося завантажити список дисциплін. Перевірте мережу.', true);
        }
    }

    function openModal(course) {
        lastFocusedElement = document.activeElement;

        modalTitle.textContent = course.title;
        modalStatus.textContent = course.statusLabel;
        modalProgress.textContent = course.progress;
        modalDeadline.textContent = course.deadline;
        modalDesc.textContent = course.shortDesc;

        modalTasks.innerHTML = '';
        course.tasks.forEach((taskText) => {
            const li = document.createElement('li');
            li.textContent = taskText;
            modalTasks.append(li);
        });

        modal.hidden = false;
        modalCloseBtn.focus();
    }

    function closeModal() {
        modal.hidden = true;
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
