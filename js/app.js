/**
 * Todo SPA — localStorage persistence, skins, import/export
 */
(() => {
  'use strict';

  const STORAGE_KEY = 'todo-spa-web:v1';

  const THEMES = [
    {
      id: 'lavender',
      name: '薰衣草',
      desc: '设计图默认',
      colors: ['#eef0f8', '#7c7cfc', '#e0e0ff', '#2d3142'],
    },
    {
      id: 'ocean',
      name: '海盐青',
      desc: '清爽青绿',
      colors: ['#e4f0f6', '#0d9488', '#ccfbf1', '#134e4a'],
    },
    {
      id: 'matcha',
      name: '抹茶绿',
      desc: '自然舒缓',
      colors: ['#e8efe2', '#65a30d', '#ecfccb', '#365314'],
    },
    {
      id: 'sunset',
      name: '落日橙',
      desc: '温暖活力',
      colors: ['#f5ebe3', '#ea580c', '#ffedd5', '#431407'],
    },
    {
      id: 'midnight',
      name: '午夜紫',
      desc: '深色静夜',
      colors: ['#12121c', '#a78bfa', '#2a2440', '#f1f0f7'],
    },
    {
      id: 'graphite',
      name: '石墨蓝',
      desc: '深色冷静',
      colors: ['#0f151c', '#38bdf8', '#163044', '#e8eef5'],
    },
  ];

  const LABEL_PALETTE = [
    { id: 'blue', dot: '#60a5fa', bg: '#dbeafe', text: '#1d4ed8' },
    { id: 'green', dot: '#4ade80', bg: '#dcfce7', text: '#15803d' },
    { id: 'orange', dot: '#fb923c', bg: '#ffedd5', text: '#c2410c' },
    { id: 'purple', dot: '#a78bfa', bg: '#ede9fe', text: '#6d28d9' },
    { id: 'pink', dot: '#f472b6', bg: '#fce7f3', text: '#be185d' },
    { id: 'cyan', dot: '#22d3ee', bg: '#cffafe', text: '#0e7490' },
    { id: 'rose', dot: '#fb7185', bg: '#ffe4e6', text: '#be123c' },
    { id: 'lime', dot: '#a3e635', bg: '#ecfccb', text: '#4d7c0f' },
  ];

  const DEFAULT_LABELS = [
    { id: 'lbl-work', name: '工作', color: 'blue' },
    { id: 'lbl-study', name: '学习', color: 'green' },
    { id: 'lbl-life', name: '生活', color: 'orange' },
    { id: 'lbl-idea', name: '灵感', color: 'purple' },
  ];

  // ---------- helpers ----------
  const uid = () =>
    crypto.randomUUID?.() ||
    `id-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 9)}`;

  const todayStr = (d = new Date()) => {
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  };

  const parseDate = (s) => {
    if (!s) return null;
    const [y, m, d] = s.split('-').map(Number);
    return new Date(y, m - 1, d);
  };

  const addDays = (dateStr, n) => {
    const d = parseDate(dateStr);
    d.setDate(d.getDate() + n);
    return todayStr(d);
  };

  const pad = (n) => String(n).padStart(2, '0');

  const toDatetimeLocal = (dueDate, dueTime) => {
    if (!dueDate) return '';
    return `${dueDate}T${dueTime || '09:00'}`;
  };

  const fromDatetimeLocal = (v) => {
    if (!v) return { dueDate: null, dueTime: null };
    const [date, time] = v.split('T');
    return { dueDate: date || null, dueTime: time ? time.slice(0, 5) : null };
  };

  const escapeHtml = (str) =>
    String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');

  // ---------- demo data ----------
  function createDemoTasks() {
    const t = todayStr();
    const tomorrow = addDays(t, 1);
    return [
      {
        id: uid(),
        text: '完成项目报告',
        completed: false,
        labelId: 'lbl-work',
        dueDate: t,
        dueTime: '14:00',
        createdAt: Date.now() - 86400000,
        completedAt: null,
      },
      {
        id: uid(),
        text: '阅读设计文档',
        completed: false,
        labelId: 'lbl-study',
        dueDate: t,
        dueTime: '16:30',
        createdAt: Date.now() - 80000000,
        completedAt: null,
      },
      {
        id: uid(),
        text: '买牛奶和水果',
        completed: false,
        labelId: 'lbl-life',
        dueDate: t,
        dueTime: '18:00',
        createdAt: Date.now() - 70000000,
        completedAt: null,
      },
      {
        id: uid(),
        text: '准备会议材料',
        completed: false,
        labelId: 'lbl-work',
        dueDate: tomorrow,
        dueTime: '10:00',
        createdAt: Date.now() - 60000000,
        completedAt: null,
      },
      {
        id: uid(),
        text: '在线课程第三章',
        completed: false,
        labelId: 'lbl-study',
        dueDate: tomorrow,
        dueTime: '20:00',
        createdAt: Date.now() - 50000000,
        completedAt: null,
      },
      {
        id: uid(),
        text: '整理灵感笔记',
        completed: true,
        labelId: 'lbl-idea',
        dueDate: addDays(t, -1),
        dueTime: '12:00',
        createdAt: Date.now() - 200000000,
        completedAt: Date.now() - 100000000,
      },
      {
        id: uid(),
        text: '回复客户邮件',
        completed: true,
        labelId: 'lbl-work',
        dueDate: addDays(t, -2),
        dueTime: '11:00',
        createdAt: Date.now() - 300000000,
        completedAt: Date.now() - 250000000,
      },
    ];
  }

  function defaultState() {
    const now = new Date();
    return {
      tasks: createDemoTasks(),
      labels: structuredClone(DEFAULT_LABELS),
      theme: 'lavender',
      filter: 'today',
      labelFilter: null,
      collapsed: { completed: true },
      selectedDate: todayStr(),
      selectedTime: `${pad(now.getHours())}:${pad(now.getMinutes())}`,
    };
  }

  // ---------- state ----------
  let state = loadState();

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return defaultState();
      const data = JSON.parse(raw);
      return {
        ...defaultState(),
        ...data,
        labels: Array.isArray(data.labels) && data.labels.length ? data.labels : structuredClone(DEFAULT_LABELS),
        tasks: Array.isArray(data.tasks) ? data.tasks : [],
        collapsed: { completed: true, ...(data.collapsed || {}) },
        selectedDate: data.selectedDate || todayStr(),
        selectedTime: data.selectedTime || defaultState().selectedTime,
        labelFilter: data.labelFilter || null,
      };
    } catch {
      return defaultState();
    }
  }

  function saveState() {
    const payload = {
      tasks: state.tasks,
      labels: state.labels,
      theme: state.theme,
      filter: state.filter,
      labelFilter: state.labelFilter,
      collapsed: state.collapsed,
      selectedDate: state.selectedDate,
      selectedTime: state.selectedTime,
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
  }

  // ---------- DOM ----------
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

  const els = {
    panels: $('#task-panels'),
    labelList: $('#label-list'),
    taskInput: $('#task-input'),
    addForm: $('#add-form'),
    hashSuggest: $('#hash-suggest'),
    datetimeInput: $('#datetime-input'),
    dateDisplay: $('#date-display'),
    greeting: $('#greeting-title'),
    themeName: $('#theme-name'),
    themeGrid: $('#theme-grid'),
    contextMenu: $('#context-menu'),
    toast: $('#toast'),
    sidebar: $('#sidebar'),
    backdrop: $('#sidebar-backdrop'),
  };

  // ---------- lightweight dialogs ----------
  const ICONS = {
    danger: `<svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z"/></svg>`,
    info: `<svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>`,
    success: `<svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>`,
  };

  let toastTimer;
  function toast(msg, type = '') {
    const el = els.toast;
    el.textContent = msg;
    el.className = `lite-toast${type ? ` ${type}` : ''}`;
    // force reflow so re-show animates
    void el.offsetWidth;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      el.classList.remove('show');
    }, 2200);
  }

  let confirmResolver = null;

  function closeConfirm(result) {
    const dialog = $('#dialog-confirm');
    if (!dialog || dialog.classList.contains('hidden')) return;
    dialog.classList.add('hidden');
    dialog.setAttribute('aria-hidden', 'true');
    const resolve = confirmResolver;
    confirmResolver = null;
    if (resolve) resolve(result);
  }

  function showConfirm({
    title = '确认',
    message = '',
    confirmText = '确定',
    cancelText = '取消',
    danger = false,
  } = {}) {
    return new Promise((resolve) => {
      // resolve any pending confirm as cancel
      if (confirmResolver) confirmResolver(false);
      confirmResolver = resolve;

      const dialog = $('#dialog-confirm');
      const icon = $('#confirm-icon');
      const okBtn = $('#confirm-ok');

      $('#confirm-title').textContent = title;
      $('#confirm-message').textContent = message;
      $('#confirm-cancel').textContent = cancelText;
      okBtn.textContent = confirmText;
      okBtn.classList.toggle('danger', danger);
      icon.className = `lite-dialog-icon ${danger ? 'danger' : 'info'}`;
      icon.innerHTML = danger ? ICONS.danger : ICONS.info;

      dialog.classList.remove('hidden');
      dialog.setAttribute('aria-hidden', 'false');
      okBtn.focus();
    });
  }

  function bindConfirmDialog() {
    const dialog = $('#dialog-confirm');
    dialog.addEventListener('click', (e) => {
      if (e.target.closest('[data-confirm-cancel]')) {
        closeConfirm(false);
      } else if (e.target.closest('#confirm-ok')) {
        closeConfirm(true);
      }
    });
  }

  // ---------- theme ----------
  function applyTheme(id) {
    const theme = THEMES.find((t) => t.id === id) || THEMES[0];
    document.documentElement.setAttribute('data-theme', theme.id);
    state.theme = theme.id;
    els.themeName.textContent = theme.name;
    const themeColor = getComputedStyle(document.documentElement).getPropertyValue('--primary').trim() || '#7c7cfc';
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', themeColor);
    saveState();
    renderThemeGrid();
  }

  function renderThemeGrid() {
    els.themeGrid.innerHTML = THEMES.map(
      (t) => `
      <button type="button" class="theme-card ${t.id === state.theme ? 'active' : ''}" data-theme-id="${t.id}">
        <div class="theme-swatch">
          ${t.colors.map((c) => `<span style="background:${c}"></span>`).join('')}
        </div>
        <div class="text-sm font-semibold text-skin-heading">${t.name}</div>
        <div class="text-xs text-skin-muted mt-0.5">${t.desc}</div>
      </button>`
    ).join('');
  }

  // ---------- greeting ----------
  function updateGreeting() {
    const h = new Date().getHours();
    let title;
    if (h < 6) title = '夜深了，注意休息';
    else if (h < 11) title = '清晨好，开启美好的一天';
    else if (h < 14) title = '上午好，保持专注';
    else if (h < 18) title = '下午好，继续前进';
    else title = '晚上好，收尾今天';
    els.greeting.textContent = title;
  }

  // ---------- date ----------
  function syncDateUI() {
    const time = state.selectedTime || '09:00';
    if (els.dateDisplay) {
      // Match design chip: show date only
      els.dateDisplay.textContent = state.selectedDate || '—';
    }
    if (els.datetimeInput) {
      els.datetimeInput.value = `${state.selectedDate}T${time}`;
    }
  }

  // ---------- #tag helpers ----------
  const TAG_RE = /#([^\s#]+)/g;

  function parseTaskInput(raw) {
    const tagNames = [];
    let m;
    const re = new RegExp(TAG_RE.source, 'g');
    while ((m = re.exec(raw))) {
      const name = m[1].trim();
      if (name && !tagNames.includes(name)) tagNames.push(name);
    }
    const text = raw.replace(TAG_RE, ' ').replace(/\s+/g, ' ').trim();
    return { text, tagNames };
  }

  function findLabelByName(name) {
    return state.labels.find((l) => l.name === name) || null;
  }

  function ensureLabel(name) {
    const existing = findLabelByName(name);
    if (existing) return existing;
    const color = LABEL_PALETTE[state.labels.length % LABEL_PALETTE.length].id;
    const label = { id: uid(), name: name.slice(0, 20), color };
    state.labels.push(label);
    return label;
  }

  function getActiveHashQuery(value, cursor) {
    const before = value.slice(0, cursor ?? value.length);
    const m = before.match(/#([^\s#]*)$/);
    if (!m) return null;
    return { query: m[1], start: before.length - m[0].length, end: cursor ?? value.length };
  }

  let hashActiveIndex = 0;

  function hideHashSuggest() {
    els.hashSuggest.classList.add('hidden');
    els.hashSuggest.innerHTML = '';
    hashActiveIndex = 0;
  }

  function showHashSuggest(query) {
    const q = (query || '').toLowerCase();
    const matched = state.labels.filter((l) => !q || l.name.toLowerCase().includes(q));
    const exact = state.labels.some((l) => l.name === query);
    const items = [];

    matched.forEach((l) => {
      const p = getPalette(l.color);
      items.push({
        type: 'pick',
        name: l.name,
        html: `<span class="w-2 h-2 rounded-full shrink-0" style="background:${p.dot}"></span><span>#${escapeHtml(l.name)}</span>`,
      });
    });

    if (query && !exact) {
      items.push({
        type: 'create',
        name: query,
        html: `<span class="hash-create">创建 #${escapeHtml(query)}</span>`,
      });
    }

    if (!items.length) {
      hideHashSuggest();
      return;
    }

    hashActiveIndex = Math.min(hashActiveIndex, items.length - 1);
    els.hashSuggest.innerHTML = items
      .map(
        (it, i) =>
          `<button type="button" class="hash-item ${i === hashActiveIndex ? 'active' : ''}" data-hash-name="${escapeHtml(it.name)}" role="option">${it.html}</button>`
      )
      .join('');
    els.hashSuggest.classList.remove('hidden');
  }

  function applyHashSuggestion(name) {
    const input = els.taskInput;
    const ctx = getActiveHashQuery(input.value, input.selectionStart);
    if (!ctx) return;
    const before = input.value.slice(0, ctx.start);
    const after = input.value.slice(ctx.end);
    input.value = `${before}#${name} ${after}`.replace(/\s{2,}/g, ' ');
    const pos = (before + `#${name} `).length;
    input.setSelectionRange(pos, pos);
    input.focus();
    hideHashSuggest();
  }

  // ---------- task classification ----------
  /** Calendar "today" — never use selectedDate (that's only for new-task due). */
  function realToday() {
    return todayStr();
  }

  function getLabel(id) {
    return state.labels.find((l) => l.id === id) || null;
  }

  function getPalette(colorId) {
    return LABEL_PALETTE.find((p) => p.id === colorId) || LABEL_PALETTE[0];
  }

  /** Incomplete tasks due today or earlier (incl. overdue / no date). */
  function isTodayTask(task) {
    if (task.completed) return false;
    if (!task.dueDate) return true;
    return task.dueDate <= realToday();
  }

  /** Incomplete tasks with a future due date. */
  function isUpcomingTask(task) {
    if (task.completed) return false;
    if (!task.dueDate) return false;
    return task.dueDate > realToday();
  }

  function matchesLabelFilter(task) {
    if (!state.labelFilter) return true;
    return task.labelId === state.labelFilter;
  }

  function filteredTasks() {
    let list = state.tasks.filter(matchesLabelFilter);
    switch (state.filter) {
      case 'today':
        return list.filter(isTodayTask);
      case 'upcoming':
        return list.filter(isUpcomingTask);
      case 'completed':
        return list.filter((t) => t.completed);
      case 'all':
      default:
        return list;
    }
  }

  function counts() {
    // Sidebar stats always reflect full list (not label filter)
    const all = state.tasks;
    return {
      today: all.filter(isTodayTask).length,
      upcoming: all.filter(isUpcomingTask).length,
      completed: all.filter((t) => t.completed).length,
      all: all.length,
    };
  }

  function labelCounts() {
    const map = {};
    state.labels.forEach((l) => {
      map[l.id] = state.tasks.filter((t) => !t.completed && t.labelId === l.id).length;
    });
    return map;
  }

  function formatDue(task) {
    if (!task.dueDate) return { text: '', urgent: false };
    const today = realToday();
    const d = task.dueDate;
    const time = task.dueTime || '';
    if (d === today) {
      return { text: time ? `今天 ${time}` : '今天', urgent: !task.completed };
    }
    if (d === addDays(today, 1)) {
      return { text: time ? `明天 ${time}` : '明天', urgent: false };
    }
    if (d === addDays(today, -1)) {
      return { text: time ? `昨天 ${time}` : '昨天', urgent: !task.completed };
    }
    if (d < today) {
      return { text: time ? `${d} ${time}` : d, urgent: !task.completed };
    }
    return { text: time ? `${d} ${time}` : d, urgent: false };
  }

  function sortTasks(a, b) {
    if (a.completed !== b.completed) return a.completed ? 1 : -1;
    const ad = a.dueDate || '9999';
    const bd = b.dueDate || '9999';
    if (ad !== bd) return ad.localeCompare(bd);
    const at = a.dueTime || '99:99';
    const bt = b.dueTime || '99:99';
    if (at !== bt) return at.localeCompare(bt);
    return (b.createdAt || 0) - (a.createdAt || 0);
  }

  // ---------- render ----------
  function renderNavCounts() {
    const c = counts();
    $$('[data-count]').forEach((el) => {
      const key = el.dataset.count;
      el.textContent = c[key] ?? 0;
    });
  }

  function renderNavActive() {
    $$('.nav-item').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.filter === state.filter && !state.labelFilter);
    });
  }

  function renderLabels() {
    const lc = labelCounts();
    els.labelList.innerHTML = state.labels
      .map((l) => {
        const p = getPalette(l.color);
        const active = state.labelFilter === l.id;
        return `
        <button type="button" class="label-item ${active ? 'active' : ''} w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm transition-colors"
          data-label-id="${l.id}">
          <span class="w-2.5 h-2.5 rounded-full shrink-0" style="background:${p.dot}"></span>
          <span class="flex-1 text-left truncate">${escapeHtml(l.name)}</span>
          <span class="text-xs text-skin-muted tabular-nums">${lc[l.id] || 0}</span>
        </button>`;
      })
      .join('');
  }

  function renderLabelSelects() {
    const opts =
      `<option value="">无标签</option>` +
      state.labels
        .map((l) => `<option value="${l.id}">${escapeHtml(l.name)}</option>`)
        .join('');
    const editLabel = $('#edit-label');
    if (editLabel) editLabel.innerHTML = opts;
  }

  function renderLabelColors(selected = 'blue') {
    $('#label-colors').innerHTML = LABEL_PALETTE.map(
      (p) => `
      <button type="button" class="w-8 h-8 rounded-full border-2 transition-transform hover:scale-110 ${
        selected === p.id ? 'border-skin-heading scale-110' : 'border-transparent'
      }" style="background:${p.dot}" data-color="${p.id}" aria-label="${p.id}"></button>`
    ).join('');
  }

  function taskRowHtml(task) {
    const label = getLabel(task.labelId);
    const palette = label ? getPalette(label.color) : null;
    const due = formatDue(task);
    return `
      <div class="task-row ${task.completed ? 'completed' : ''} group flex items-center gap-3 py-2.5 px-1 rounded-xl hover:bg-skin-hover/60 transition-colors" data-task-id="${task.id}">
        <button type="button" class="task-check ${task.completed ? 'done' : ''}" data-action="toggle" aria-label="${task.completed ? '标记未完成' : '标记完成'}">
          ${
            task.completed
              ? `<svg class="w-3 h-3" viewBox="0 0 20 20" fill="currentColor"><path fill-rule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clip-rule="evenodd"/></svg>`
              : ''
          }
        </button>
        <span class="task-title flex-1 min-w-0 text-sm text-skin-heading truncate">${escapeHtml(task.text)}</span>
        ${
          label
            ? `<span class="tag-pill" style="background:${palette.bg};color:${palette.text}">${escapeHtml(label.name)}</span>`
            : ''
        }
        ${
          due.text
            ? `<span class="${due.urgent ? 'due-urgent' : 'due-normal'} shrink-0 tabular-nums">${escapeHtml(due.text)}</span>`
            : ''
        }
        <button type="button" class="p-1.5 rounded-lg text-skin-muted opacity-0 group-hover:opacity-100 hover:bg-skin-hover focus:opacity-100 transition-opacity" data-action="menu" aria-label="更多操作">
          <svg class="w-4 h-4" fill="currentColor" viewBox="0 0 20 20"><path d="M10 6a2 2 0 110-4 2 2 0 010 4zM10 12a2 2 0 110-4 2 2 0 010 4zM10 18a2 2 0 110-4 2 2 0 010 4z"/></svg>
        </button>
      </div>`;
  }

  function sectionHtml(key, title, tasks, defaultCollapsed = false) {
    const collapsed = state.collapsed[key] ?? defaultCollapsed;
    return `
      <section class="task-section" data-section="${key}">
        <button type="button" class="section-toggle ${collapsed ? 'collapsed' : ''} w-full flex items-center gap-2 mb-1 group" data-action="toggle-section" data-section="${key}">
          <h2 class="text-sm font-bold text-skin-heading">${escapeHtml(title)} <span class="text-skin-muted font-semibold">${tasks.length}</span></h2>
          <svg class="chevron w-4 h-4 text-skin-muted ml-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7"/></svg>
        </button>
        <div class="section-body space-y-0.5">
          ${tasks.length ? tasks.map(taskRowHtml).join('') : '<p class="text-xs text-skin-muted py-2 px-1">暂无任务</p>'}
        </div>
      </section>`;
  }

  function overviewSections() {
    const today = state.tasks.filter((t) => matchesLabelFilter(t) && isTodayTask(t)).sort(sortTasks);
    const upcoming = state.tasks.filter((t) => matchesLabelFilter(t) && isUpcomingTask(t)).sort(sortTasks);
    const completed = state.tasks.filter((t) => matchesLabelFilter(t) && t.completed).sort(sortTasks);
    if (!today.length && !upcoming.length && !completed.length) {
      return `<div class="empty-state">暂无任务，添加一件小事开始吧</div>`;
    }
    return (
      sectionHtml('today', '今天', today) +
      sectionHtml('upcoming', '接下来', upcoming) +
      sectionHtml('completed', '已完成', completed, true)
    );
  }

  function renderPanels() {
    // Label filter first — show all tasks under that label
    if (state.labelFilter) {
      const label = getLabel(state.labelFilter);
      const open = state.tasks
        .filter((t) => t.labelId === state.labelFilter && !t.completed)
        .sort(sortTasks);
      const done = state.tasks
        .filter((t) => t.labelId === state.labelFilter && t.completed)
        .sort(sortTasks);
      if (!open.length && !done.length) {
        els.panels.innerHTML = `<div class="empty-state">「${escapeHtml(label?.name || '标签')}」下暂无任务</div>`;
        return;
      }
      els.panels.innerHTML =
        sectionHtml('label-open', label?.name || '标签', open) +
        sectionHtml('label-done', '已完成', done, true);
      return;
    }

    const tasks = filteredTasks().sort(sortTasks);

    if (state.filter === 'today' || state.filter === 'all') {
      els.panels.innerHTML = overviewSections();
    } else if (state.filter === 'upcoming') {
      els.panels.innerHTML = tasks.length
        ? sectionHtml('upcoming', '接下来', tasks)
        : `<div class="empty-state">暂无即将到来的任务</div>`;
    } else if (state.filter === 'completed') {
      els.panels.innerHTML = tasks.length
        ? sectionHtml('completed', '已完成', tasks)
        : `<div class="empty-state">还没有已完成的任务</div>`;
    } else {
      els.panels.innerHTML = tasks.length
        ? `<div class="space-y-0.5">${tasks.map(taskRowHtml).join('')}</div>`
        : `<div class="empty-state">暂无任务</div>`;
    }
  }

  function render() {
    renderNavCounts();
    renderNavActive();
    renderLabels();
    renderLabelSelects();
    renderPanels();
    syncDateUI();
  }

  // ---------- CRUD ----------
  function getNewTaskDue() {
    // Prefer live input value so due matches what the chip shows
    if (els.datetimeInput?.value) {
      const parsed = fromDatetimeLocal(els.datetimeInput.value);
      if (parsed.dueDate) {
        state.selectedDate = parsed.dueDate;
        state.selectedTime = parsed.dueTime || state.selectedTime || '09:00';
        return {
          dueDate: parsed.dueDate,
          dueTime: parsed.dueTime || state.selectedTime || '09:00',
        };
      }
    }
    return {
      dueDate: state.selectedDate || realToday(),
      dueTime: state.selectedTime || null,
    };
  }

  function addTask(rawText) {
    const { text, tagNames } = parseTaskInput(rawText);
    if (!text) {
      toast('请输入任务内容', 'warning');
      return;
    }
    let labelId = null;
    if (tagNames.length) {
      const label = ensureLabel(tagNames[tagNames.length - 1]);
      labelId = label.id;
    }
    const { dueDate, dueTime } = getNewTaskDue();
    const task = {
      id: uid(),
      text,
      completed: false,
      labelId,
      dueDate,
      dueTime,
      createdAt: Date.now(),
      completedAt: null,
    };
    state.tasks.unshift(task);
    saveState();
    render();
    toast('已添加任务', 'success');
  }

  function toggleTask(id) {
    const task = state.tasks.find((t) => t.id === id);
    if (!task) return;
    task.completed = !task.completed;
    task.completedAt = task.completed ? Date.now() : null;
    saveState();
    render();
  }

  function updateTask(id, patch) {
    const task = state.tasks.find((t) => t.id === id);
    if (!task) return;
    Object.assign(task, patch);
    saveState();
    render();
    toast('已保存', 'success');
  }

  function deleteTask(id) {
    state.tasks = state.tasks.filter((t) => t.id !== id);
    saveState();
    render();
    toast('已删除', 'success');
  }

  function addLabel(name, color) {
    const label = { id: uid(), name: name.trim(), color };
    state.labels.push(label);
    saveState();
    render();
    toast('标签已添加', 'success');
  }

  function deleteLabel(id) {
    state.labels = state.labels.filter((l) => l.id !== id);
    state.tasks.forEach((t) => {
      if (t.labelId === id) t.labelId = null;
    });
    if (state.labelFilter === id) state.labelFilter = null;
    saveState();
    render();
    toast('标签已删除', 'success');
  }

  // ---------- import / export ----------
  function exportData({ silent = false, filename } = {}) {
    const data = {
      version: 1,
      exportedAt: new Date().toISOString(),
      tasks: state.tasks,
      labels: state.labels,
      theme: state.theme,
    };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename || `todo-backup-${todayStr()}.json`;
    a.click();
    URL.revokeObjectURL(url);
    if (!silent) toast('已导出', 'success');
  }

  function emptyState() {
    const now = new Date();
    return {
      tasks: [],
      labels: [],
      theme: state.theme || 'lavender',
      filter: 'today',
      labelFilter: null,
      collapsed: { completed: true },
      selectedDate: todayStr(),
      selectedTime: `${pad(now.getHours())}:${pad(now.getMinutes())}`,
    };
  }

  async function clearAllData() {
    const ok = await showConfirm({
      title: '清空所有数据',
      message: '将先下载当前数据备份，再清空全部任务与标签。此操作不可撤销。',
      confirmText: '备份并清空',
      danger: true,
    });
    if (!ok) return;

    exportData({
      silent: true,
      filename: `todo-backup-before-clear-${todayStr()}.json`,
    });

    // Give the browser a moment to start the download
    await new Promise((r) => setTimeout(r, 280));

    const theme = state.theme;
    state = emptyState();
    state.theme = theme;
    saveState();
    applyTheme(theme);
    render();
    closeModal($('#modal-settings'));
    toast('已备份并清空全部数据', 'success');
  }

  function importData(file, mode) {
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const data = JSON.parse(reader.result);
        if (!data || (!Array.isArray(data.tasks) && !Array.isArray(data.labels))) {
          throw new Error('无效的备份文件');
        }
        const tasks = Array.isArray(data.tasks) ? data.tasks : [];
        const labels = Array.isArray(data.labels) ? data.labels : [];

        // normalize
        const normTasks = tasks.map((t) => ({
          id: t.id || uid(),
          text: String(t.text || '').trim() || '未命名任务',
          completed: Boolean(t.completed),
          labelId: t.labelId || null,
          dueDate: t.dueDate || null,
          dueTime: t.dueTime || null,
          createdAt: t.createdAt || Date.now(),
          completedAt: t.completedAt || null,
        }));
        const normLabels = labels.map((l) => ({
          id: l.id || uid(),
          name: String(l.name || '标签').slice(0, 20),
          color: LABEL_PALETTE.some((p) => p.id === l.color) ? l.color : 'blue',
        }));

        if (mode === 'replace') {
          state.tasks = normTasks;
          state.labels = normLabels.length ? normLabels : structuredClone(DEFAULT_LABELS);
        } else {
          const labelIds = new Set(state.labels.map((l) => l.id));
          normLabels.forEach((l) => {
            if (!labelIds.has(l.id)) {
              state.labels.push(l);
              labelIds.add(l.id);
            }
          });
          const taskIds = new Set(state.tasks.map((t) => t.id));
          normTasks.forEach((t) => {
            if (!taskIds.has(t.id)) {
              state.tasks.push(t);
              taskIds.add(t.id);
            } else {
              const idx = state.tasks.findIndex((x) => x.id === t.id);
              state.tasks[idx] = t;
            }
          });
        }
        if (data.theme && THEMES.some((t) => t.id === data.theme)) {
          applyTheme(data.theme);
        }
        saveState();
        render();
        toast(mode === 'replace' ? '已替换导入' : '已合并导入', 'success');
        closeModal($('#modal-settings'));
      } catch (e) {
        toast(e.message || '导入失败', 'error');
      }
    };
    reader.readAsText(file);
  }

  // ---------- modals ----------
  function openModal(el) {
    el.classList.remove('hidden');
    el.setAttribute('aria-hidden', 'false');
  }

  function closeModal(el) {
    el.classList.add('hidden');
    el.setAttribute('aria-hidden', 'true');
  }

  function closeAllModals() {
    $$('.modal').forEach(closeModal);
    hideContextMenu();
  }

  // ---------- context menu ----------
  function hideContextMenu() {
    els.contextMenu.classList.add('hidden');
    els.contextMenu.innerHTML = '';
  }

  function showContextMenu(x, y, taskId) {
    const task = state.tasks.find((t) => t.id === taskId);
    if (!task) return;
    els.contextMenu.innerHTML = `
      <button type="button" class="w-full text-left px-3.5 py-2 hover:bg-skin-hover text-skin-heading" data-ctx="edit">编辑</button>
      <button type="button" class="w-full text-left px-3.5 py-2 hover:bg-skin-hover text-skin-heading" data-ctx="toggle">${task.completed ? '标记未完成' : '标记完成'}</button>
      <button type="button" class="w-full text-left px-3.5 py-2 hover:bg-skin-hover text-red-500" data-ctx="delete">删除</button>
    `;
    els.contextMenu.classList.remove('hidden');
    const rect = els.contextMenu.getBoundingClientRect();
    const left = Math.min(x, window.innerWidth - rect.width - 8);
    const top = Math.min(y, window.innerHeight - rect.height - 8);
    els.contextMenu.style.left = `${left}px`;
    els.contextMenu.style.top = `${top}px`;
    els.contextMenu.dataset.taskId = taskId;
  }

  function openEditModal(taskId) {
    const task = state.tasks.find((t) => t.id === taskId);
    if (!task) return;
    renderLabelSelects();
    $('#edit-id').value = task.id;
    $('#edit-text').value = task.text;
    $('#edit-label').value = task.labelId || '';
    $('#edit-due').value = toDatetimeLocal(task.dueDate, task.dueTime);
    openModal($('#modal-edit'));
  }

  // ---------- sidebar mobile ----------
  function openSidebar() {
    document.body.classList.add('sidebar-open');
    els.backdrop.classList.remove('hidden');
  }

  function closeSidebar() {
    document.body.classList.remove('sidebar-open');
    els.backdrop.classList.add('hidden');
  }

  // ---------- events ----------
  function bindEvents() {
    // nav filters
    $('#nav-filters').addEventListener('click', (e) => {
      const btn = e.target.closest('[data-filter]');
      if (!btn) return;
      state.filter = btn.dataset.filter;
      state.labelFilter = null;
      saveState();
      render();
      closeSidebar();
    });

    // labels — filter tasks by label
    els.labelList.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-label-id]');
      if (!btn) return;
      e.preventDefault();
      const id = btn.getAttribute('data-label-id');
      if (!id) return;
      if (state.labelFilter === id) {
        state.labelFilter = null;
      } else {
        state.labelFilter = id;
      }
      saveState();
      render();
      closeSidebar();
    });

    // label context: right-click to delete
    els.labelList.addEventListener('contextmenu', async (e) => {
      const btn = e.target.closest('[data-label-id]');
      if (!btn) return;
      e.preventDefault();
      const id = btn.getAttribute('data-label-id');
      const label = getLabel(id);
      if (!label) return;
      const ok = await showConfirm({
        title: '删除标签',
        message: `确定删除标签「${label.name}」？相关任务将变为无标签。`,
        confirmText: '删除',
        danger: true,
      });
      if (ok) deleteLabel(id);
    });

    // add task — due from top-right picker; label via #tag
    els.addForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const raw = els.taskInput.value.trim();
      if (!raw) return;
      hideHashSuggest();
      addTask(raw);
      els.taskInput.value = '';
      els.taskInput.focus();
    });

    // # autocomplete
    els.taskInput.addEventListener('input', () => {
      const ctx = getActiveHashQuery(els.taskInput.value, els.taskInput.selectionStart);
      if (ctx) {
        hashActiveIndex = 0;
        showHashSuggest(ctx.query);
      } else {
        hideHashSuggest();
      }
    });

    els.taskInput.addEventListener('keydown', (e) => {
      const open = !els.hashSuggest.classList.contains('hidden');
      if (!open) return;
      const items = $$('.hash-item', els.hashSuggest);
      if (!items.length) return;
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        hashActiveIndex = (hashActiveIndex + 1) % items.length;
        items.forEach((el, i) => el.classList.toggle('active', i === hashActiveIndex));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        hashActiveIndex = (hashActiveIndex - 1 + items.length) % items.length;
        items.forEach((el, i) => el.classList.toggle('active', i === hashActiveIndex));
      } else if (e.key === 'Enter' || e.key === 'Tab') {
        const active = items[hashActiveIndex];
        if (active) {
          e.preventDefault();
          applyHashSuggestion(active.getAttribute('data-hash-name'));
        }
      } else if (e.key === 'Escape') {
        hideHashSuggest();
      }
    });

    els.hashSuggest.addEventListener('mousedown', (e) => {
      const item = e.target.closest('[data-hash-name]');
      if (!item) return;
      e.preventDefault();
      applyHashSuggestion(item.getAttribute('data-hash-name'));
    });

    document.addEventListener('click', (e) => {
      if (!els.hashSuggest.contains(e.target) && e.target !== els.taskInput) {
        hideHashSuggest();
      }
    });

    // panels delegation
    els.panels.addEventListener('click', (e) => {
      const sectionBtn = e.target.closest('[data-action="toggle-section"]');
      if (sectionBtn) {
        const key = sectionBtn.dataset.section;
        state.collapsed[key] = !state.collapsed[key];
        saveState();
        sectionBtn.classList.toggle('collapsed');
        return;
      }

      const row = e.target.closest('[data-task-id]');
      if (!row) return;
      const id = row.dataset.taskId;
      const action = e.target.closest('[data-action]')?.dataset.action;
      if (action === 'toggle') {
        toggleTask(id);
      } else if (action === 'menu') {
        const r = e.target.closest('[data-action="menu"]').getBoundingClientRect();
        showContextMenu(r.right - 160, r.bottom + 4, id);
      }
    });

    // context menu
    els.contextMenu.addEventListener('click', async (e) => {
      const action = e.target.closest('[data-ctx]')?.dataset.ctx;
      const id = els.contextMenu.dataset.taskId;
      hideContextMenu();
      if (!action || !id) return;
      if (action === 'edit') openEditModal(id);
      else if (action === 'toggle') toggleTask(id);
      else if (action === 'delete') {
        const ok = await showConfirm({
          title: '删除任务',
          message: '确定删除此任务？删除后无法恢复。',
          confirmText: '删除',
          danger: true,
        });
        if (ok) deleteTask(id);
      }
    });

    document.addEventListener('click', (e) => {
      if (!els.contextMenu.contains(e.target) && !e.target.closest('[data-action="menu"]')) {
        hideContextMenu();
      }
    });

    // date / time chip — only sets due for new tasks; list "今天" uses calendar today
    els.datetimeInput.addEventListener('change', () => {
      if (!els.datetimeInput.value) return;
      const { dueDate, dueTime } = fromDatetimeLocal(els.datetimeInput.value);
      state.selectedDate = dueDate || realToday();
      state.selectedTime = dueTime || '09:00';
      saveState();
      syncDateUI();
    });

    els.datetimeInput.addEventListener('input', () => {
      if (!els.datetimeInput.value) return;
      const { dueDate, dueTime } = fromDatetimeLocal(els.datetimeInput.value);
      if (!dueDate) return;
      state.selectedDate = dueDate;
      state.selectedTime = dueTime || state.selectedTime || '09:00';
      if (els.dateDisplay) els.dateDisplay.textContent = dueDate;
    });

    // settings
    $('#btn-settings').addEventListener('click', () => {
      openModal($('#modal-settings'));
      closeSidebar();
    });

    $('#btn-theme').addEventListener('click', () => {
      renderThemeGrid();
      openModal($('#modal-theme'));
      closeSidebar();
    });

    els.themeGrid.addEventListener('click', (e) => {
      const card = e.target.closest('[data-theme-id]');
      if (!card) return;
      applyTheme(card.dataset.themeId);
      toast(`已切换：${THEMES.find((t) => t.id === card.dataset.themeId)?.name}`);
    });

    // add label
    let pendingLabelColor = 'blue';
    $('#btn-add-label').addEventListener('click', () => {
      pendingLabelColor = 'blue';
      $('#label-name').value = '';
      renderLabelColors(pendingLabelColor);
      openModal($('#modal-label'));
    });

    $('#label-colors').addEventListener('click', (e) => {
      const btn = e.target.closest('[data-color]');
      if (!btn) return;
      pendingLabelColor = btn.dataset.color;
      renderLabelColors(pendingLabelColor);
    });

    $('#label-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const name = $('#label-name').value.trim();
      if (!name) return;
      addLabel(name, pendingLabelColor);
      closeModal($('#modal-label'));
    });

    // edit form — also support #tag in text
    $('#edit-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const id = $('#edit-id').value;
      const raw = $('#edit-text').value.trim();
      if (!raw) return;
      const { text, tagNames } = parseTaskInput(raw);
      if (!text) {
        toast('请输入任务内容', 'warning');
        return;
      }
      const { dueDate, dueTime } = fromDatetimeLocal($('#edit-due').value);
      let labelId = $('#edit-label').value || null;
      if (tagNames.length) {
        labelId = ensureLabel(tagNames[tagNames.length - 1]).id;
      }
      updateTask(id, {
        text,
        labelId,
        dueDate,
        dueTime,
      });
      closeModal($('#modal-edit'));
    });

    $('#btn-delete-task').addEventListener('click', async () => {
      const id = $('#edit-id').value;
      const ok = await showConfirm({
        title: '删除任务',
        message: '确定删除此任务？删除后无法恢复。',
        confirmText: '删除',
        danger: true,
      });
      if (ok) {
        deleteTask(id);
        closeModal($('#modal-edit'));
      }
    });

    // import / export
    $('#btn-export').addEventListener('click', () => exportData());
    $('#btn-import').addEventListener('click', () => $('#import-file').click());
    $('#import-file').addEventListener('change', (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      const mode = $$('input[name="import-mode"]').find((r) => r.checked)?.value || 'merge';
      importData(file, mode);
      e.target.value = '';
    });

    $('#btn-clear-all').addEventListener('click', () => clearAllData());

    $('#btn-clear-completed').addEventListener('click', async () => {
      const ok = await showConfirm({
        title: '清除已完成',
        message: '清除所有已完成任务？此操作不可撤销。',
        confirmText: '清除',
        danger: true,
      });
      if (!ok) return;
      state.tasks = state.tasks.filter((t) => !t.completed);
      saveState();
      render();
      toast('已清除已完成任务', 'success');
    });

    $('#btn-reset-demo').addEventListener('click', async () => {
      const ok = await showConfirm({
        title: '恢复示例数据',
        message: '恢复示例数据？当前任务与标签将被替换。',
        confirmText: '恢复',
        danger: true,
      });
      if (!ok) return;
      const theme = state.theme;
      state = defaultState();
      state.theme = theme;
      saveState();
      applyTheme(theme);
      render();
      toast('已恢复示例数据', 'success');
      closeModal($('#modal-settings'));
    });

    // modal close
    $$('.modal').forEach((modal) => {
      modal.addEventListener('click', (e) => {
        if (e.target.matches('[data-close]') || e.target.closest('[data-close]')) {
          closeModal(modal);
        }
      });
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        if (!$('#dialog-confirm').classList.contains('hidden')) {
          closeConfirm(false);
          return;
        }
        if (!els.hashSuggest.classList.contains('hidden')) {
          hideHashSuggest();
          return;
        }
        closeAllModals();
      }
    });

    // mobile sidebar
    $('#btn-open-sidebar').addEventListener('click', openSidebar);
    $('#btn-close-sidebar').addEventListener('click', closeSidebar);
    els.backdrop.addEventListener('click', closeSidebar);
  }

  // ---------- init ----------
  function init() {
    applyTheme(state.theme);
    updateGreeting();
    bindConfirmDialog();
    bindEvents();
    render();
  }

  init();
})();
