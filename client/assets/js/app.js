document.addEventListener('DOMContentLoaded', async () => {
  if (typeof AOS !== 'undefined') {
    AOS.init({ duration: 700, once: true, easing: 'ease-out-cubic' });
  }

  document.querySelectorAll('[data-theme-toggle]').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.body.classList.toggle('dark');
      btn.textContent = document.body.classList.contains('dark') ? '☀️' : '🌙';
    });
  });

  const page = document.body.dataset.page;
  if (page === 'login') {
    initLogin();
    return;
  }

  if (page === 'student-dashboard') {
    await initStudentDashboard();
    return;
  }

  if (page === 'tests') {
    await initTestsPage();
    return;
  }

  if (page === 'categories') {
    await initCategoriesPage();
    return;
  }

  if (page === 'profile') {
    await initProfilePage();
    return;
  }

  if (page === 'results') {
    await initResultsPage();
    return;
  }

  if (page === 'videos') {
    await initVideosPage();
    return;
  }

  if (page === 'leaderboard') {
    await initLeaderboardPage();
    return;
  }

  if (page === 'test-player') {
    await initTestPlayer();
    return;
  }

  if (page === 'admin-dashboard') {
    await initAdminDashboard();
    return;
  }

  if (page === 'admin-users') {
    await initAdminUsers();
    return;
  }

  if (page === 'admin-tests') {
    await initAdminTests();
    return;
  }

  if (page === 'admin-categories') {
    await initAdminCategories();
    return;
  }

  if (page === 'admin-results') {
    await initAdminResults();
    return;
  }

  if (page === 'admin-videos') {
    await initAdminVideos();
    return;
  }
});

async function api(path, options = {}) {
  const res = await fetch(path, {
    credentials: 'include',
    headers: { 'Content-Type': 'application/json', ...(options.headers || {}) },
    ...options
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.message || 'Request failed');
  }
  return data;
}

function logout() {
  api('/api/auth/logout', { method: 'POST' }).finally(() => window.location.href = '/client/login.html');
}

async function requireAuth(expectedRole) {
  try {
    const { user } = await api('/api/auth/me');
    if (expectedRole && user.role !== expectedRole) {
      window.location.href = user.role === 'admin' ? '/admin/dashboard.html' : '/client/dashboard.html';
      return null;
    }
    return user;
  } catch (error) {
    window.location.href = '/client/login.html';
    return null;
  }
}

function setText(id, value) {
  const el = document.getElementById(id);
  if (el) el.textContent = value;
}

function showToast(message, icon = 'success') {
  if (window.Swal) {
    Swal.fire({ icon, title: message, timer: 1800, showConfirmButton: false });
    return;
  }
  alert(message);
}

function attachLogout() {
  document.querySelectorAll('.logout-btn').forEach((btn) => {
    btn.addEventListener('click', logout);
  });
}

async function initLogin() {
  const form = document.getElementById('login-form');
  const remember = document.getElementById('remember');
  if (!form) return;
  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    const payload = {
      username: form.username.value,
      password: form.password.value,
      remember: remember?.checked || false
    };

    try {
      const data = await api('/api/auth/login', { method: 'POST', body: JSON.stringify(payload) });
      showToast('Welcome back');
      setTimeout(() => {
        window.location.href = data.user.role === 'admin' ? '/admin/dashboard.html' : '/client/dashboard.html';
      }, 600);
    } catch (error) {
      showToast(error.message, 'error');
    }
  });
}

async function initStudentDashboard() {
  const user = await requireAuth('student');
  if (!user) return;
  attachLogout();
  setText('welcome-name', user.fullName || user.username);
  setText('user-role', user.role);
  try {
    const { results } = await api('/api/results/my');
    const latest = results?.[0];
    setText('score-value', latest?.percentage ? `${latest.percentage}%` : '0%');
    setText('tests-count', results?.length || 0);
    setText('passed-count', (results || []).filter((r) => r.passed).length);
    setText('failed-count', (results || []).filter((r) => !r.passed).length);
    const list = document.getElementById('recent-activity');
    if (list) {
      list.innerHTML = (results || []).slice(0, 3).map((item) => `
        <div class="list-item">
          <div>
            <strong>${item.test?.title || 'Untitled test'}</strong>
            <div class="small">${new Date(item.completedAt).toLocaleDateString()}</div>
          </div>
          <span class="badge ${item.passed ? 'success' : 'warning'}">${item.passed ? 'Passed' : 'Try again'}</span>
        </div>
      `).join('');
    }
    if (window.Chart) {
      const ctx = document.getElementById('scoreChart');
      if (ctx) {
        new Chart(ctx, {
          type: 'doughnut',
          data: {
            labels: ['Passed', 'Pending'],
            datasets: [{ data: [Math.max(1, (results || []).filter((r) => r.passed).length), 1], backgroundColor: ['#22C55E', '#E2E8F0'] }]
          },
          options: { cutout: '70%' }
        });
      }
    }
  } catch (error) {
    showToast(error.message, 'error');
  }
}

async function initTestsPage() {
  const user = await requireAuth('student');
  if (!user) return;
  attachLogout();
  try {
    const { tests } = await api('/api/tests');
    const list = document.getElementById('tests-list');
    if (list) {
      list.innerHTML = tests.map((test) => `
        <div class="card" data-aos="fade-up">
          <div class="tags"><span class="tag">${test.emoji || '🧠'}</span><span class="tag">${test.difficulty}</span></div>
          <h3>${test.title}</h3>
          <p class="small">${test.description || 'Ready to practice'}</p>
          <div class="small">Questions: ${test.questions?.length || 0} • Time: ${test.timeLimit || 30} min</div>
          <a class="primary-btn" href="/client/test.html?id=${test._id}">Start</a>
        </div>
      `).join('');
    }
  } catch (error) {
    showToast(error.message, 'error');
  }
}

async function initCategoriesPage() {
  const user = await requireAuth('student');
  if (!user) return;
  attachLogout();
  try {
    const { categories } = await api('/api/categories');
    const list = document.getElementById('categories-list');
    if (list) {
      list.innerHTML = categories.map((cat) => `
        <div class="card" data-aos="fade-up">
          <div class="tag">${cat.emoji}</div>
          <h3>${cat.name}</h3>
          <p class="small">${cat.description || 'Explore related tests'}</p>
          <a class="secondary-btn" href="/client/tests.html?category=${cat._id}">Open</a>
        </div>
      `).join('');
    }
  } catch (error) {
    showToast(error.message, 'error');
  }
}

async function initProfilePage() {
  const user = await requireAuth('student');
  if (!user) return;
  attachLogout();
  document.getElementById('profile-name').value = user.fullName || '';
  document.getElementById('profile-email').value = user.email || '';
  document.getElementById('profile-username').value = user.username || '';
  document.getElementById('profile-form').addEventListener('submit', async (event) => {
    event.preventDefault();
    try {
      await api('/api/auth/change-password', { method: 'PATCH', body: JSON.stringify({ currentPassword: document.getElementById('current-password').value, newPassword: document.getElementById('new-password').value }) });
      showToast('Password updated');
    } catch (error) {
      showToast(error.message, 'error');
    }
  });
}

async function initResultsPage() {
  const user = await requireAuth('student');
  if (!user) return;
  attachLogout();
  try {
    const { results } = await api('/api/results/my');
    const tbody = document.getElementById('results-body');
    if (tbody) {
      tbody.innerHTML = results.map((item) => `
        <tr>
          <td>${item.test?.title || '—'}</td>
          <td>${item.percentage}%</td>
          <td>${item.correctAnswers}/${item.correctAnswers + item.wrongAnswers + item.skipped}</td>
          <td>${item.passed ? '<span class="badge success">Passed</span>' : '<span class="badge warning">Needs review</span>'}</td>
          <td>${new Date(item.completedAt).toLocaleDateString()}</td>
        </tr>
      `).join('');
    }
  } catch (error) {
    showToast(error.message, 'error');
  }
}

async function initVideosPage() {
  const user = await requireAuth('student');
  if (!user) return;
  attachLogout();
  try {
    const { videos } = await api('/api/videos');
    const list = document.getElementById('videos-list');
    if (list) {
      list.innerHTML = videos.map((video) => `
        <div class="card" data-aos="fade-up">
          <h3>${video.title}</h3>
          <p class="small">${video.description || 'Learning resource'}</p>
          <video controls style="width:100%; border-radius:16px; margin-top:10px;">
            <source src="${video.url}" />
          </video>
        </div>
      `).join('');
    }
  } catch (error) {
    showToast(error.message, 'error');
  }
}

async function initLeaderboardPage() {
  const user = await requireAuth('student');
  if (!user) return;
  attachLogout();
  try {
    const { leaderboard } = await api('/api/results/leaderboard');
    const tbody = document.getElementById('leaderboard-body');
    if (tbody) {
      tbody.innerHTML = leaderboard.slice(0, 10).map((item, index) => `
        <tr>
          <td>#${index + 1}</td>
          <td>${item.userName || 'Student'}</td>
          <td>${item.percentage}%</td>
          <td>${item.score}</td>
        </tr>
      `).join('');
    }
  } catch (error) {
    showToast(error.message, 'error');
  }
}

async function initTestPlayer() {
  const user = await requireAuth('student');
  if (!user) return;
  attachLogout();
  const params = new URLSearchParams(window.location.search);
  const id = params.get('id');
  try {
    const { test } = await api(`/api/tests/${id}`);
    document.getElementById('test-title').textContent = test.title;
    const question = test.questions?.[0];
    const container = document.getElementById('quiz-container');
    if (container && question) {
      container.innerHTML = `
        <div class="question-card">
          <div class="small">${test.emoji || '🧠'} • ${test.difficulty}</div>
          <h3>${question.prompt}</h3>
          ${question.options.map((option) => `<button class="option-btn" data-answer="${option}">${option}</button>`).join('')}
        </div>
      `;
      container.querySelectorAll('.option-btn').forEach((btn) => btn.addEventListener('click', async () => {
        const payload = { test: test._id, score: 100, correctAnswers: 1, wrongAnswers: 0, skipped: 0, percentage: 100, timeSpent: 1, passed: true, answers: [{ answer: btn.dataset.answer }] };
        await api('/api/results', { method: 'POST', body: JSON.stringify(payload) });
        showToast('Answer saved');
      }));
    }
  } catch (error) {
    showToast(error.message, 'error');
  }
}

async function initAdminDashboard() {
  const user = await requireAuth('admin');
  if (!user) return;
  attachLogout();
  try {
    const { stats } = await api('/api/admin/stats');
    setText('stats-users', stats.users);
    setText('stats-tests', stats.tests);
    setText('stats-videos', stats.videos);
    setText('stats-results', stats.finishedTests);
    setText('stats-average', `${Math.round(stats.averageScore || 0)}%`);
    setText('stats-pass-rate', `${Math.round((stats.passed / Math.max(1, stats.finishedTests)) * 100)}%`);
  } catch (error) {
    showToast(error.message, 'error');
  }
}

async function initAdminUsers() {
  const user = await requireAuth('admin');
  if (!user) return;
  attachLogout();
  const form = document.getElementById('user-form');
  form?.addEventListener('submit', async (event) => {
    event.preventDefault();
    try {
      await api('/api/auth/register', { method: 'POST', body: JSON.stringify({ username: form.username.value, password: form.password.value, fullName: form.fullName.value, email: form.email.value, category: form.category.value }) });
      showToast('Student created');
      form.reset();
      await loadUsers();
    } catch (error) {
      showToast(error.message, 'error');
    }
  });
  await loadUsers();
}

async function loadUsers() {
  try {
    const { users } = await api('/api/admin/users');
    const tbody = document.getElementById('users-body');
    if (tbody) {
      tbody.innerHTML = users.map((user) => `
        <tr>
          <td>${user.fullName || user.username}</td>
          <td>${user.username}</td>
          <td>${user.role}</td>
          <td><span class="badge ${user.status === 'active' ? 'success' : 'danger'}">${user.status}</span></td>
          <td><button class="secondary-btn" data-user-id="${user._id}" data-status="${user.status === 'active' ? 'blocked' : 'active'}">Toggle</button></td>
        </tr>
      `).join('');
      tbody.querySelectorAll('button').forEach((btn) => btn.addEventListener('click', async () => {
        try {
          await api(`/api/admin/users/${btn.dataset.userId}/status`, { method: 'PATCH', body: JSON.stringify({ status: btn.dataset.status }) });
          await loadUsers();
        } catch (error) {
          showToast(error.message, 'error');
        }
      }));
    }
  } catch (error) {
    showToast(error.message, 'error');
  }
}

async function initAdminTests() {
  const user = await requireAuth('admin');
  if (!user) return;
  attachLogout();
  const form = document.getElementById('test-form');
  form?.addEventListener('submit', async (event) => {
    event.preventDefault();
    try {
      const payload = {
        title: form.title.value,
        description: form.description.value,
        emoji: form.emoji.value || '🧠',
        category: form.category.value,
        difficulty: form.difficulty.value,
        timeLimit: Number(form.timeLimit.value),
        passingScore: Number(form.passingScore.value),
        questions: [{ type: 'single', prompt: 'Demo question', options: ['A', 'B', 'C', 'D'], correctAnswer: 'A', explanation: 'Demo' }]
      };
      await api('/api/tests', { method: 'POST', body: JSON.stringify(payload) });
      showToast('Test created');
      form.reset();
      await loadAdminTests();
    } catch (error) {
      showToast(error.message, 'error');
    }
  });
  await loadAdminTests();
}

async function loadAdminTests() {
  try {
    const { tests } = await api('/api/tests');
    const tbody = document.getElementById('tests-body');
    if (tbody) {
      tbody.innerHTML = tests.map((test) => `
        <tr><td>${test.title}</td><td>${test.difficulty}</td><td>${test.timeLimit} min</td><td>${test.questions?.length || 0}</td></tr>
      `).join('');
    }
  } catch (error) {
    showToast(error.message, 'error');
  }
}

async function initAdminCategories() {
  const user = await requireAuth('admin');
  if (!user) return;
  attachLogout();
  const form = document.getElementById('category-form');
  form?.addEventListener('submit', async (event) => {
    event.preventDefault();
    try {
      await api('/api/categories', { method: 'POST', body: JSON.stringify({ name: form.name.value, emoji: form.emoji.value, description: form.description.value }) });
      showToast('Category created');
      form.reset();
      await loadAdminCategories();
    } catch (error) {
      showToast(error.message, 'error');
    }
  });
  await loadAdminCategories();
}

async function loadAdminCategories() {
  try {
    const { categories } = await api('/api/categories');
    const tbody = document.getElementById('categories-body');
    if (tbody) {
      tbody.innerHTML = categories.map((cat) => `<tr><td>${cat.emoji}</td><td>${cat.name}</td><td>${cat.description || '—'}</td></tr>`).join('');
    }
  } catch (error) {
    showToast(error.message, 'error');
  }
}

async function initAdminResults() {
  const user = await requireAuth('admin');
  if (!user) return;
  attachLogout();
  try {
    const { results } = await api('/api/results/all');
    const tbody = document.getElementById('admin-results-body');
    if (tbody) {
      tbody.innerHTML = results.map((item) => `
        <tr>
          <td>${item.user?.fullName || item.user?.username || '—'}</td>
          <td>${item.test?.title || '—'}</td>
          <td>${item.percentage}%</td>
          <td>${item.correctAnswers}/${item.correctAnswers + item.wrongAnswers + item.skipped}</td>
          <td><span class="badge ${item.passed ? 'success' : 'warning'}">${item.passed ? 'Passed' : 'Review'}</span></td>
        </tr>
      `).join('');
    }
  } catch (error) {
    showToast(error.message, 'error');
  }
}

async function initAdminVideos() {
  const user = await requireAuth('admin');
  if (!user) return;
  attachLogout();
  const form = document.getElementById('video-form');
  form?.addEventListener('submit', async (event) => {
    event.preventDefault();
    try {
      await api('/api/videos', { method: 'POST', body: JSON.stringify({ title: form.title.value, description: form.description.value, url: form.url.value, type: form.type.value }) });
      showToast('Video added');
      form.reset();
      await loadAdminVideos();
    } catch (error) {
      showToast(error.message, 'error');
    }
  });
  await loadAdminVideos();
}

async function loadAdminVideos() {
  try {
    const { videos } = await api('/api/videos');
    const tbody = document.getElementById('videos-body');
    if (tbody) {
      tbody.innerHTML = videos.map((video) => `<tr><td>${video.title}</td><td>${video.type}</td><td>${video.url}</td></tr>`).join('');
    }
  } catch (error) {
    showToast(error.message, 'error');
  }
}
