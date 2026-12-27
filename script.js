(() => {
  'use strict';

  const STORAGE_KEY = 'taskflow_tasks_v1';

  const CATEGORIES = [
    {
      name: 'Personal',
      icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path><circle cx="12" cy="7" r="4"></circle></svg>'
    },
    {
      name: 'Education',
      icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 10v6M2 10l10-5 10 5-10 5z"></path><path d="M6 12v5c3 3 9 3 12 0v-5"></path></svg>'
    },
    {
      name: 'Work',
      icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="7" width="20" height="14" rx="2"></rect><path d="M16 7V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2"></path></svg>'
    },
    {
      name: 'Shopping',
      icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="21" r="1"></circle><circle cx="20" cy="21" r="1"></circle><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"></path></svg>'
    },
    {
      name: 'Other',
      icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87L18.18 21 12 17.77 5.82 21 7 14.14l-5-4.87 6.91-1.01L12 2z"></path></svg>'
    }
  ];

  const SCREEN_LABELS = {
    home: 'Home',
    tasks: 'All Tasks',
    add: 'Add Task',
    categories: 'Categories',
    settings: 'Settings'
  };

  // Application State
  const state = {
    tasks: [],
    activeScreen: 'home',
    previousScreen: 'home',
    taskFilter: 'all',
    selectedCategory: 'All',
    editingTaskId: null
  };

  // DOM References
  const dom = {
    headerBadge: document.getElementById('header-screen-badge'),
    screens: document.querySelectorAll('.screen'),
    navItems: document.querySelectorAll('.nav-item'),

    // Home
    homeTodayDate: document.getElementById('home-today-date'),
    homeGreeting: document.getElementById('home-greeting'),
    homeProgressRing: document.getElementById('home-progress-ring'),
    homeProgressPercent: document.getElementById('home-progress-percent'),
    homeProgressSummary: document.getElementById('home-progress-summary'),
    homeProgressTrack: document.getElementById('home-progress-track'),
    homeProgressBar: document.getElementById('home-progress-bar'),
    statTotal: document.getElementById('stat-total'),
    statCompleted: document.getElementById('stat-completed'),
    statPending: document.getElementById('stat-pending'),
    homeTodayCount: document.getElementById('home-today-count'),
    homeTodayList: document.getElementById('home-today-list'),
    homeAddTaskBtn: document.getElementById('home-add-task-btn'),

    // Add / Edit Form
    formScreenTitle: document.getElementById('form-screen-title'),
    formScreenSubtitle: document.getElementById('form-screen-subtitle'),
    taskForm: document.getElementById('task-form'),
    taskEditId: document.getElementById('task-edit-id'),
    taskTitle: document.getElementById('task-title'),
    taskDescription: document.getElementById('task-description'),
    taskCategory: document.getElementById('task-category'),
    taskDueDate: document.getElementById('task-due-date'),
    btnSetToday: document.getElementById('btn-set-today'),
    btnCancelTask: document.getElementById('btn-cancel-task'),
    submitBtnLabel: document.getElementById('submit-btn-label'),
    errorTitle: document.getElementById('error-title'),
    errorCategory: document.getElementById('error-category'),
    errorDueDate: document.getElementById('error-due-date'),
    errorPriority: document.getElementById('error-priority'),

    // All Tasks
    tasksVisibleCount: document.getElementById('tasks-visible-count'),
    filterTabs: document.querySelectorAll('.filter-tab'),
    tabCountAll: document.getElementById('tab-count-all'),
    tabCountPending: document.getElementById('tab-count-pending'),
    tabCountCompleted: document.getElementById('tab-count-completed'),
    allTasksList: document.getElementById('all-tasks-list'),

    // Categories
    categoriesGrid: document.getElementById('categories-grid'),
    categoryFilterTitle: document.getElementById('category-filter-title'),
    categoryFilteredCount: document.getElementById('category-filtered-count'),
    btnResetCategory: document.getElementById('btn-reset-category'),
    categoryTasksList: document.getElementById('category-tasks-list'),

    // Settings
    settingsStatTotal: document.getElementById('settings-stat-total'),
    settingsStatCompleted: document.getElementById('settings-stat-completed'),
    settingsStatPending: document.getElementById('settings-stat-pending'),
    settingsStatRate: document.getElementById('settings-stat-rate'),
    settingsCategoryBreakdown: document.getElementById('settings-category-breakdown'),
    btnClearCompleted: document.getElementById('btn-clear-completed'),
    btnDeleteAll: document.getElementById('btn-delete-all'),

    // Feedback & Modal
    toastContainer: document.getElementById('toast-container'),
    confirmModal: document.getElementById('confirm-modal'),
    confirmTitle: document.getElementById('confirm-title'),
    confirmMessage: document.getElementById('confirm-message'),
    confirmCancel: document.getElementById('confirm-cancel'),
    confirmAccept: document.getElementById('confirm-accept')
  };

  let confirmCallback = null;

  // =========================================================
  // Date & Formatting Utilities
  // =========================================================

  function getTodayISO() {
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const day = String(now.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }

  function formatHeaderDate() {
    return new Date().toLocaleDateString('en-US', {
      weekday: 'long',
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  }

  function getTimeGreeting() {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning!';
    if (hour < 17) return 'Good afternoon!';
    return 'Good evening!';
  }

  function formatDueDateLabel(dateStr) {
    if (!dateStr) return { text: 'No date', status: '' };
    const today = getTodayISO();
    if (dateStr === today) {
      return { text: 'Today', status: 'today' };
    }

    const parts = dateStr.split('-').map(Number);
    const parsed = new Date(parts[0], parts[1] - 1, parts[2]);
    const formatted = parsed.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });

    if (dateStr < today) {
      return { text: `${formatted} (Overdue)`, status: 'overdue' };
    }
    return { text: formatted, status: '' };
  }

  function generateId() {
    return `task_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
  }

  // =========================================================
  // LocalStorage Persistence
  // =========================================================

  function loadTasks() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed)) return [];
      return parsed.filter((item) => item && typeof item.id === 'string' && typeof item.title === 'string');
    } catch (error) {
      console.error('Failed to load tasks from localStorage:', error);
      return [];
    }
  }

  function saveTasks() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state.tasks));
    } catch (error) {
      console.error('Failed to save tasks to localStorage:', error);
      showToast('Could not save changes to browser storage.', 'error');
    }
  }

  // =========================================================
  // Toast & Confirmation Modal
  // =========================================================

  function showToast(message, type = 'success') {
    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;

    const iconMap = {
      success: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6L9 17l-5-5"></path></svg>',
      error: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><line x1="15" y1="9" x2="9" y2="15"></line><line x1="9" y1="9" x2="15" y2="15"></line></svg>',
      info: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="16" x2="12" y2="12"></line><line x1="12" y1="8" x2="12.01" y2="8"></line></svg>'
    };

    const iconWrap = document.createElement('span');
    iconWrap.innerHTML = iconMap[type] || iconMap.info;
    iconWrap.style.display = 'inline-flex';

    const textSpan = document.createElement('span');
    textSpan.textContent = message;

    toast.appendChild(iconWrap);
    toast.appendChild(textSpan);
    dom.toastContainer.appendChild(toast);

    setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transform = 'translateY(-8px)';
      toast.style.transition = 'opacity 0.2s ease, transform 0.2s ease';
      setTimeout(() => toast.remove(), 220);
    }, 2800);
  }

  function openConfirmModal({ title, message, confirmText = 'Confirm', onConfirm }) {
    dom.confirmTitle.textContent = title;
    dom.confirmMessage.textContent = message;
    dom.confirmAccept.textContent = confirmText;
    confirmCallback = onConfirm;
    dom.confirmModal.hidden = false;
    dom.confirmAccept.focus();
  }

  function closeConfirmModal() {
    dom.confirmModal.hidden = true;
    confirmCallback = null;
  }

  // =========================================================
  // Screen Navigation
  // =========================================================

  function navigateTo(screenName, options = {}) {
    if (!SCREEN_LABELS[screenName]) return;

    if (screenName !== 'add' && state.activeScreen !== 'add') {
      state.previousScreen = screenName;
    } else if (screenName === 'add' && state.activeScreen !== 'add') {
      state.previousScreen = state.activeScreen;
    }

    if (screenName === 'add' && !options.preserveEdit) {
      resetTaskForm();
    }

    state.activeScreen = screenName;

    dom.screens.forEach((section) => {
      const isTarget = section.dataset.screen === screenName;
      section.classList.toggle('active', isTarget);
    });

    dom.navItems.forEach((item) => {
      const isTarget = item.dataset.nav === screenName;
      item.classList.toggle('active', isTarget);
      if (isTarget) {
        item.setAttribute('aria-current', 'page');
      } else {
        item.removeAttribute('aria-current');
      }
    });

    if (screenName === 'add' && state.editingTaskId) {
      dom.headerBadge.textContent = 'Edit Task';
    } else {
      dom.headerBadge.textContent = SCREEN_LABELS[screenName];
    }

    renderAll();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  // =========================================================
  // Form Handling & Validation
  // =========================================================

  function clearValidationErrors() {
    dom.errorTitle.textContent = '';
    dom.errorCategory.textContent = '';
    dom.errorDueDate.textContent = '';
    dom.errorPriority.textContent = '';

    dom.taskTitle.classList.remove('is-invalid');
    dom.taskCategory.classList.remove('is-invalid');
    dom.taskDueDate.classList.remove('is-invalid');
  }

  function resetTaskForm() {
    state.editingTaskId = null;
    dom.taskForm.reset();
    dom.taskEditId.value = '';
    dom.formScreenTitle.textContent = 'Add New Task';
    dom.formScreenSubtitle.textContent = 'Fill in the details below to schedule a task.';
    dom.submitBtnLabel.textContent = 'Add Task';
    clearValidationErrors();
  }

  function openEditTaskScreen(taskId) {
    const task = state.tasks.find((t) => t.id === taskId);
    if (!task) return;

    clearValidationErrors();
    state.editingTaskId = task.id;
    dom.taskEditId.value = task.id;
    dom.taskTitle.value = task.title;
    dom.taskDescription.value = task.description || '';
    dom.taskCategory.value = task.category;
    dom.taskDueDate.value = task.dueDate;

    const priorityRadio = dom.taskForm.querySelector(`input[name="priority"][value="${task.priority}"]`);
    if (priorityRadio) {
      priorityRadio.checked = true;
    }

    dom.formScreenTitle.textContent = 'Edit Task';
    dom.formScreenSubtitle.textContent = 'Update the task details and save your changes.';
    dom.submitBtnLabel.textContent = 'Update Task';

    navigateTo('add', { preserveEdit: true });
    dom.taskTitle.focus();
  }

  function validateTaskForm() {
    clearValidationErrors();
    let isValid = true;
    let firstInvalidField = null;

    const title = dom.taskTitle.value.trim();
    const category = dom.taskCategory.value;
    const dueDate = dom.taskDueDate.value;
    const selectedPriority = dom.taskForm.querySelector('input[name="priority"]:checked');

    if (!title) {
      dom.errorTitle.textContent = 'Task title is required.';
      dom.taskTitle.classList.add('is-invalid');
      isValid = false;
      firstInvalidField = firstInvalidField || dom.taskTitle;
    }

    if (!category) {
      dom.errorCategory.textContent = 'Please select a category.';
      dom.taskCategory.classList.add('is-invalid');
      isValid = false;
      firstInvalidField = firstInvalidField || dom.taskCategory;
    }

    if (!dueDate) {
      dom.errorDueDate.textContent = 'Please select a due date.';
      dom.taskDueDate.classList.add('is-invalid');
      isValid = false;
      firstInvalidField = firstInvalidField || dom.taskDueDate;
    }

    if (!selectedPriority) {
      dom.errorPriority.textContent = 'Please select a priority level.';
      isValid = false;
    }

    if (firstInvalidField) {
      firstInvalidField.focus();
    }

    return {
      isValid,
      values: {
        title,
        description: dom.taskDescription.value.trim(),
        category,
        dueDate,
        priority: selectedPriority ? selectedPriority.value : ''
      }
    };
  }

  function handleFormSubmit(event) {
    event.preventDefault();
    const { isValid, values } = validateTaskForm();
    if (!isValid) {
      showToast('Please fix the highlighted form fields.', 'error');
      return;
    }

    const nowISO = new Date().toISOString();

    if (state.editingTaskId) {
      const idx = state.tasks.findIndex((t) => t.id === state.editingTaskId);
      if (idx !== -1) {
        state.tasks[idx] = {
          ...state.tasks[idx],
          title: values.title,
          description: values.description,
          category: values.category,
          dueDate: values.dueDate,
          priority: values.priority,
          updatedAt: nowISO
        };
        saveTasks();
        showToast('Task updated successfully!', 'success');
      }
      const returnTarget = state.previousScreen && state.previousScreen !== 'add' ? state.previousScreen : 'tasks';
      resetTaskForm();
      navigateTo(returnTarget);
      return;
    }

    const newTask = {
      id: generateId(),
      title: values.title,
      description: values.description,
      category: values.category,
      dueDate: values.dueDate,
      priority: values.priority,
      completed: false,
      createdAt: nowISO,
      updatedAt: nowISO
    };

    state.tasks.unshift(newTask);
    saveTasks();
    resetTaskForm();
    showToast('Task added successfully!', 'success');
    navigateTo('tasks');
  }

  // =========================================================
  // Task CRUD Actions
  // =========================================================

  function toggleTaskComplete(taskId) {
    const task = state.tasks.find((t) => t.id === taskId);
    if (!task) return;
    task.completed = !task.completed;
    task.updatedAt = new Date().toISOString();
    saveTasks();
    renderAll();
    showToast(task.completed ? 'Task marked as completed!' : 'Task moved back to pending.', 'info');
  }

  function requestDeleteTask(taskId) {
    const task = state.tasks.find((t) => t.id === taskId);
    if (!task) return;

    openConfirmModal({
      title: 'Delete Task',
      message: `Are you sure you want to delete "${task.title}"?`,
      confirmText: 'Delete',
      onConfirm: () => {
        state.tasks = state.tasks.filter((t) => t.id !== taskId);
        saveTasks();
        renderAll();
        showToast('Task deleted.', 'info');
      }
    });
  }

  function handleClearCompleted() {
    const completedCount = state.tasks.filter((t) => t.completed).length;
    if (completedCount === 0) {
      showToast('No completed tasks to clear.', 'info');
      return;
    }

    openConfirmModal({
      title: 'Clear Completed Tasks',
      message: `Remove ${completedCount} completed task${completedCount === 1 ? '' : 's'}?`,
      confirmText: 'Clear',
      onConfirm: () => {
        state.tasks = state.tasks.filter((t) => !t.completed);
        saveTasks();
        renderAll();
        showToast(`Cleared ${completedCount} completed task${completedCount === 1 ? '' : 's'}.`, 'success');
      }
    });
  }

  function handleDeleteAll() {
    if (state.tasks.length === 0) {
      showToast('There are no tasks to delete.', 'info');
      return;
    }

    const total = state.tasks.length;
    openConfirmModal({
      title: 'Delete All Tasks',
      message: `This will permanently remove all ${total} task${total === 1 ? '' : 's'}. Continue?`,
      confirmText: 'Delete All',
      onConfirm: () => {
        state.tasks = [];
        saveTasks();
        renderAll();
        showToast('All tasks have been deleted.', 'info');
      }
    });
  }

  // =========================================================
  // Rendering Helpers
  // =========================================================

  function createEmptyState({ title, text, showAddBtn = true, presetCategory = '' }) {
    const wrapper = document.createElement('div');
    wrapper.className = 'empty-state';

    const iconDiv = document.createElement('div');
    iconDiv.className = 'empty-icon';
    iconDiv.setAttribute('aria-hidden', 'true');
    iconDiv.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 11l3 3L22 4"></path><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"></path></svg>';

    const heading = document.createElement('h3');
    heading.className = 'empty-title';
    heading.textContent = title;

    const desc = document.createElement('p');
    desc.className = 'empty-text';
    desc.textContent = text;

    wrapper.appendChild(iconDiv);
    wrapper.appendChild(heading);
    wrapper.appendChild(desc);

    if (showAddBtn) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'btn btn-primary btn-sm';
      btn.textContent = '+ Add New Task';
      btn.addEventListener('click', () => {
        navigateTo('add');
        if (presetCategory && presetCategory !== 'All') {
          dom.taskCategory.value = presetCategory;
        }
      });
      wrapper.appendChild(btn);
    }

    return wrapper;
  }

  function createTaskCard(task) {
    const card = document.createElement('article');
    card.className = `task-card${task.completed ? ' completed' : ''}`;
    card.dataset.taskId = task.id;

    // Checkbox
    const checkWrap = document.createElement('label');
    checkWrap.className = 'task-checkbox-wrap';
    checkWrap.setAttribute('aria-label', `Mark "${task.title}" as ${task.completed ? 'pending' : 'completed'}`);

    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.className = 'task-checkbox';
    checkbox.checked = Boolean(task.completed);
    checkbox.dataset.action = 'toggle';
    checkbox.dataset.id = task.id;

    const checkVisual = document.createElement('span');
    checkVisual.className = 'checkbox-visual';
    checkVisual.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>';

    checkWrap.appendChild(checkbox);
    checkWrap.appendChild(checkVisual);

    // Body
    const body = document.createElement('div');
    body.className = 'task-body';

    const titleEl = document.createElement('h3');
    titleEl.className = 'task-title';
    titleEl.textContent = task.title;
    body.appendChild(titleEl);

    if (task.description) {
      const descEl = document.createElement('p');
      descEl.className = 'task-desc';
      descEl.textContent = task.description;
      body.appendChild(descEl);
    }

    const meta = document.createElement('div');
    meta.className = 'task-meta';

    const catBadge = document.createElement('span');
    catBadge.className = 'badge badge-category';
    catBadge.textContent = task.category;
    meta.appendChild(catBadge);

    const dateInfo = formatDueDateLabel(task.dueDate);
    const dateBadge = document.createElement('span');
    const dateStatusClass = !task.completed && dateInfo.status ? ` ${dateInfo.status}` : '';
    dateBadge.className = `badge badge-date${dateStatusClass}`;
    dateBadge.textContent = dateInfo.text;
    meta.appendChild(dateBadge);

    const priorityKey = (task.priority || 'Low').toLowerCase();
    const priorityBadge = document.createElement('span');
    priorityBadge.className = `badge badge-priority-${priorityKey}`;
    priorityBadge.textContent = `${task.priority} Priority`;
    meta.appendChild(priorityBadge);

    body.appendChild(meta);

    // Action Buttons
    const actions = document.createElement('div');
    actions.className = 'task-actions';

    const editBtn = document.createElement('button');
    editBtn.type = 'button';
    editBtn.className = 'icon-btn';
    editBtn.title = 'Edit task';
    editBtn.setAttribute('aria-label', `Edit "${task.title}"`);
    editBtn.dataset.action = 'edit';
    editBtn.dataset.id = task.id;
    editBtn.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path></svg>';

    const deleteBtn = document.createElement('button');
    deleteBtn.type = 'button';
    deleteBtn.className = 'icon-btn icon-btn-delete';
    deleteBtn.title = 'Delete task';
    deleteBtn.setAttribute('aria-label', `Delete "${task.title}"`);
    deleteBtn.dataset.action = 'delete';
    deleteBtn.dataset.id = task.id;
    deleteBtn.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>';

    actions.appendChild(editBtn);
    actions.appendChild(deleteBtn);

    card.appendChild(checkWrap);
    card.appendChild(body);
    card.appendChild(actions);

    return card;
  }

  function renderTaskCollection(container, tasks, emptyConfig) {
    container.innerHTML = '';
    if (tasks.length === 0) {
      container.appendChild(createEmptyState(emptyConfig));
      return;
    }

    const fragment = document.createDocumentFragment();
    tasks.forEach((task) => {
      fragment.appendChild(createTaskCard(task));
    });
    container.appendChild(fragment);
  }

  // =========================================================
  // Screen Renderers
  // =========================================================

  function getStats() {
    const total = state.tasks.length;
    const completed = state.tasks.filter((t) => t.completed).length;
    const pending = total - completed;
    const percent = total === 0 ? 0 : Math.round((completed / total) * 100);
    return { total, completed, pending, percent };
  }

  function renderHome() {
    const { total, completed, pending, percent } = getStats();
    const todayISO = getTodayISO();
    const todayTasks = state.tasks.filter((t) => t.dueDate === todayISO);

    dom.homeTodayDate.textContent = formatHeaderDate();
    dom.homeGreeting.textContent = getTimeGreeting();

    dom.statTotal.textContent = String(total);
    dom.statCompleted.textContent = String(completed);
    dom.statPending.textContent = String(pending);

    dom.homeProgressPercent.textContent = `${percent}%`;
    dom.homeProgressSummary.textContent = `${completed} of ${total} completed`;
    dom.homeProgressBar.style.width = `${percent}%`;
    dom.homeProgressTrack.setAttribute('aria-valuenow', String(percent));
    dom.homeProgressRing.setAttribute('stroke-dasharray', `${percent}, 100`);

    dom.homeTodayCount.textContent = String(todayTasks.length);

    renderTaskCollection(dom.homeTodayList, todayTasks, {
      title: 'No tasks due today',
      text: total === 0
        ? 'Your schedule is clear. Add your first task to get started!'
        : 'Nothing scheduled for today. Check All Tasks or add one for today.',
      showAddBtn: true
    });
  }

  function renderAllTasks() {
    const { total, completed, pending } = getStats();

    dom.tabCountAll.textContent = String(total);
    dom.tabCountPending.textContent = String(pending);
    dom.tabCountCompleted.textContent = String(completed);

    dom.filterTabs.forEach((tab) => {
      const isSelected = tab.dataset.filter === state.taskFilter;
      tab.classList.toggle('active', isSelected);
      tab.setAttribute('aria-selected', String(isSelected));
    });

    let filtered = state.tasks;
    if (state.taskFilter === 'pending') {
      filtered = state.tasks.filter((t) => !t.completed);
    } else if (state.taskFilter === 'completed') {
      filtered = state.tasks.filter((t) => t.completed);
    }

    dom.tasksVisibleCount.textContent = String(filtered.length);

    const emptyMessages = {
      all: {
        title: 'No tasks yet',
        text: 'Tap "Add Task" to create your first to-do item.',
        showAddBtn: true
      },
      pending: {
        title: 'No pending tasks',
        text: total > 0 ? 'Great job! All your tasks are completed.' : 'You have no pending tasks right now.',
        showAddBtn: total === 0
      },
      completed: {
        title: 'No completed tasks yet',
        text: 'Check off a task from your list to see it appear here.',
        showAddBtn: false
      }
    };

    renderTaskCollection(dom.allTasksList, filtered, emptyMessages[state.taskFilter]);
  }

  function renderCategories() {
    dom.categoriesGrid.innerHTML = '';

    CATEGORIES.forEach((cat) => {
      const count = state.tasks.filter((t) => t.category === cat.name).length;
      const isActive = state.selectedCategory === cat.name;

      const card = document.createElement('button');
      card.type = 'button';
      card.className = `category-card${isActive ? ' active' : ''}`;
      card.dataset.category = cat.name;
      card.setAttribute('role', 'listitem');
      card.setAttribute('aria-pressed', String(isActive));

      const iconDiv = document.createElement('div');
      iconDiv.className = 'category-icon';
      iconDiv.setAttribute('aria-hidden', 'true');
      iconDiv.innerHTML = cat.icon;

      const nameEl = document.createElement('div');
      nameEl.className = 'category-name';
      nameEl.textContent = cat.name;

      const countEl = document.createElement('div');
      countEl.className = 'category-count';
      countEl.textContent = `${count} task${count === 1 ? '' : 's'}`;

      card.appendChild(iconDiv);
      card.appendChild(nameEl);
      card.appendChild(countEl);
      dom.categoriesGrid.appendChild(card);
    });

    const isAll = state.selectedCategory === 'All';
    const filtered = isAll
      ? state.tasks
      : state.tasks.filter((t) => t.category === state.selectedCategory);

    dom.categoryFilterTitle.textContent = isAll ? 'All Categories' : `${state.selectedCategory} Tasks`;
    dom.categoryFilteredCount.textContent = String(filtered.length);
    dom.btnResetCategory.style.visibility = isAll ? 'hidden' : 'visible';

    renderTaskCollection(dom.categoryTasksList, filtered, {
      title: isAll ? 'No tasks in any category' : `No tasks in ${state.selectedCategory}`,
      text: isAll
        ? 'Add a task and assign it a category to organize your workflow.'
        : `Add a task under "${state.selectedCategory}" to track it here.`,
      showAddBtn: true,
      presetCategory: isAll ? '' : state.selectedCategory
    });
  }

  function renderSettings() {
    const { total, completed, pending, percent } = getStats();

    dom.settingsStatTotal.textContent = String(total);
    dom.settingsStatCompleted.textContent = String(completed);
    dom.settingsStatPending.textContent = String(pending);
    dom.settingsStatRate.textContent = `${percent}%`;

    dom.settingsCategoryBreakdown.innerHTML = '';
    CATEGORIES.forEach((cat) => {
      const count = state.tasks.filter((t) => t.category === cat.name).length;
      const ratio = total === 0 ? 0 : Math.round((count / total) * 100);

      const row = document.createElement('div');
      row.className = 'breakdown-row';

      const meta = document.createElement('div');
      meta.className = 'breakdown-meta';

      const label = document.createElement('span');
      label.textContent = cat.name;

      const value = document.createElement('span');
      value.textContent = `${count} (${ratio}%)`;

      meta.appendChild(label);
      meta.appendChild(value);

      const track = document.createElement('div');
      track.className = 'breakdown-track';

      const fill = document.createElement('div');
      fill.className = 'breakdown-fill';
      fill.style.width = `${ratio}%`;

      track.appendChild(fill);
      row.appendChild(meta);
      row.appendChild(track);
      dom.settingsCategoryBreakdown.appendChild(row);
    });
  }

  function renderAll() {
    renderHome();
    renderAllTasks();
    renderCategories();
    renderSettings();
  }

  // =========================================================
  // Event Listeners
  // =========================================================

  function handleTaskListInteraction(event) {
    const target = event.target.closest('[data-action]');
    if (!target) return;

    const action = target.dataset.action;
    const taskId = target.dataset.id;
    if (!taskId) return;

    if (action === 'toggle' && event.type === 'change') {
      toggleTaskComplete(taskId);
    } else if (action === 'edit' && event.type === 'click') {
      openEditTaskScreen(taskId);
    } else if (action === 'delete' && event.type === 'click') {
      requestDeleteTask(taskId);
    }
  }

  function bindEvents() {
    // Bottom Navigation
    dom.navItems.forEach((btn) => {
      btn.addEventListener('click', () => {
        navigateTo(btn.dataset.nav);
      });
    });

    // Home Quick Add Button
    dom.homeAddTaskBtn.addEventListener('click', () => {
      navigateTo('add');
      dom.taskDueDate.value = getTodayISO();
      dom.taskTitle.focus();
    });

    // Form Controls & Live Validation Reset
    dom.btnSetToday.addEventListener('click', () => {
      dom.taskDueDate.value = getTodayISO();
      dom.errorDueDate.textContent = '';
      dom.taskDueDate.classList.remove('is-invalid');
    });

    dom.taskTitle.addEventListener('input', () => {
      if (dom.taskTitle.value.trim()) {
        dom.errorTitle.textContent = '';
        dom.taskTitle.classList.remove('is-invalid');
      }
    });

    dom.taskCategory.addEventListener('change', () => {
      if (dom.taskCategory.value) {
        dom.errorCategory.textContent = '';
        dom.taskCategory.classList.remove('is-invalid');
      }
    });

    dom.taskDueDate.addEventListener('change', () => {
      if (dom.taskDueDate.value) {
        dom.errorDueDate.textContent = '';
        dom.taskDueDate.classList.remove('is-invalid');
      }
    });

    dom.taskForm.querySelectorAll('input[name="priority"]').forEach((radio) => {
      radio.addEventListener('change', () => {
        dom.errorPriority.textContent = '';
      });
    });

    dom.taskForm.addEventListener('submit', handleFormSubmit);

    dom.btnCancelTask.addEventListener('click', () => {
      const targetScreen = state.previousScreen && state.previousScreen !== 'add' ? state.previousScreen : 'home';
      resetTaskForm();
      navigateTo(targetScreen);
    });

    // Filter Tabs on All Tasks
    dom.filterTabs.forEach((tab) => {
      tab.addEventListener('click', () => {
        state.taskFilter = tab.dataset.filter;
        renderAllTasks();
      });
    });

    // Category Card Selection
    dom.categoriesGrid.addEventListener('click', (event) => {
      const card = event.target.closest('.category-card');
      if (!card) return;
      const clickedCategory = card.dataset.category;
      state.selectedCategory = state.selectedCategory === clickedCategory ? 'All' : clickedCategory;
      renderCategories();
    });

    dom.btnResetCategory.addEventListener('click', () => {
      state.selectedCategory = 'All';
      renderCategories();
    });

    // Task Lists Event Delegation (Home, All Tasks, Categories)
    [dom.homeTodayList, dom.allTasksList, dom.categoryTasksList].forEach((listEl) => {
      listEl.addEventListener('click', handleTaskListInteraction);
      listEl.addEventListener('change', handleTaskListInteraction);
    });

    // Settings Actions
    dom.btnClearCompleted.addEventListener('click', handleClearCompleted);
    dom.btnDeleteAll.addEventListener('click', handleDeleteAll);

    // Confirmation Modal Events
    dom.confirmCancel.addEventListener('click', closeConfirmModal);
    dom.confirmAccept.addEventListener('click', () => {
      const cb = confirmCallback;
      closeConfirmModal();
      if (typeof cb === 'function') cb();
    });

    dom.confirmModal.addEventListener('click', (event) => {
      if (event.target === dom.confirmModal) {
        closeConfirmModal();
      }
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && !dom.confirmModal.hidden) {
        closeConfirmModal();
      }
    });
  }

  // =========================================================
  // Initialization
  // =========================================================

  function init() {
    state.tasks = loadTasks();
    bindEvents();
    renderAll();
  }

  document.addEventListener('DOMContentLoaded', init);
})();
