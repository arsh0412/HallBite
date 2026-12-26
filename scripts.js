
let currentUser = null;
let currentTab = 'home';
let selectedDay = hbGetTodayName();

const loginView = document.getElementById('loginView');
const studentView = document.getElementById('studentView');

document.getElementById('studentLoginForm').addEventListener('submit', (e) => {
  e.preventDefault();
  const name = document.getElementById('studentName').value.trim();
  const roll = document.getElementById('studentRoll').value.trim().toUpperCase();
  const errEl = document.getElementById('studentLoginError');
  errEl.textContent = '';

  if (!name || !roll) {
    errEl.textContent = 'Please enter both name and roll number.';
    return;
  }

  currentUser = { role: 'student', name: name, roll: roll };
  hbSetSession(currentUser);
  openStudentPortal();
});

document.getElementById('adminLoginForm').addEventListener('submit', (e) => {
  e.preventDefault();
  const username = document.getElementById('adminUser').value.trim();
  const password = document.getElementById('adminPass').value;
  const errEl = document.getElementById('adminLoginError');
  errEl.textContent = '';

  const found = HB_ADMINS.find((a) => a.username === username && a.password === password);
  if (!found) {
    errEl.textContent = 'Wrong username or password.';
    return;
  }

  hbSetSession({ role: 'admin', username: found.username, name: found.name });
  window.location.href = 'admin.html';
});

document.getElementById('logoutBtn').addEventListener('click', () => {
  hbSetSession(null);
  currentUser = null;
  studentView.classList.add('hidden');
  loginView.classList.remove('hidden');
  document.title = 'HallBite - Login';
});

document.getElementById('profileBtn').addEventListener('click', () => {
  if (!currentUser) return;
  alert('Name: ' + currentUser.name + '\nRoll No: ' + currentUser.roll);
});

function switchTab(tabName) {
  currentTab = tabName;
  document.querySelectorAll('.tab-btn').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.tab === tabName);
  });
  document.querySelectorAll('.tab-panel').forEach((panel) => {
    panel.classList.toggle('hidden', panel.id !== 'tab-' + tabName);
  });
  renderCurrentTab();
}

document.querySelectorAll('.tab-btn').forEach((btn) => {
  btn.addEventListener('click', () => switchTab(btn.dataset.tab));
});

document.getElementById('goTodayMenuBtn').addEventListener('click', () => {
  selectedDay = hbGetTodayName();
  document.getElementById('menuSearch').value = '';
  document.getElementById('filterDay').value = 'all';
  document.getElementById('filterMeal').value = 'all';
  document.getElementById('filterType').value = 'all';
  switchTab('menu');
});

function rateDish(dishId, stars) {
  const ratings = hbRead(HB_KEYS.ratings, {});
  if (!ratings[dishId]) ratings[dishId] = [];
  ratings[dishId].push(stars);
  hbWrite(HB_KEYS.ratings, ratings);
  renderCurrentTab();
}

function tagClass(type) {
  if (type === 'Veg') return 'tag tag-veg';
  if (type === 'Non-Veg') return 'tag tag-nonveg';
  if (type === 'Special') return 'tag tag-special';
  if (type === 'Dessert') return 'tag tag-dessert';
  return 'tag';
}

function buildDishCard(dish, ratingsMap, showSlot) {
  const stats = hbGetRatingStats(dish.id, ratingsMap);

  const card = document.createElement('div');
  card.className = 'dish-card' + (dish.special ? ' special-card' : '');

  const img = document.createElement('img');
  img.src = dish.image || 'images/mix-veg.jpg';
  img.alt = dish.name;
  img.onerror = function () {
    this.src = 'images/mix-veg.jpg';
  };

  const info = document.createElement('div');
  info.className = 'dish-info';

  const topWrap = document.createElement('div');

  const name = document.createElement('h3');
  name.className = 'dish-name';
  name.textContent = dish.name;

  const tags = document.createElement('div');
  tags.className = 'tag-row';
  tags.style.marginTop = '6px';

  const typeTag = document.createElement('span');
  typeTag.className = tagClass(dish.type);
  typeTag.textContent = dish.type;
  tags.appendChild(typeTag);

  if (dish.special && dish.type !== 'Special') {
    const spTag = document.createElement('span');
    spTag.className = 'tag tag-special';
    spTag.textContent = 'Special';
    tags.appendChild(spTag);
  }

  if (showSlot) {
    const slotTag = document.createElement('span');
    slotTag.className = 'tag';
    slotTag.textContent = dish.day.slice(0, 3) + ' - ' + dish.meal;
    tags.appendChild(slotTag);
  }

  topWrap.append(name, tags);

  const bottom = document.createElement('div');
  bottom.className = 'dish-bottom';

  const scoreText = document.createElement('span');
  scoreText.className = 'muted';
  scoreText.textContent = stats.count > 0
    ? stats.avg.toFixed(1) + '/5 (' + stats.count + ')'
    : 'No ratings yet';

  const starBox = buildStars(dish.id, Math.round(stats.avg));
  bottom.append(scoreText, starBox);

  info.append(topWrap, bottom);
  card.append(img, info);
  return card;
}

function buildStars(dishId, filledCount) {
  const wrap = document.createElement('div');
  wrap.className = 'stars';
  wrap.setAttribute('aria-label', 'Rate dish');
  for (let i = 1; i <= 5; i++) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'star-btn' + (i <= filledCount ? ' on' : '');
    btn.textContent = '\u2605';
    btn.title = 'Rate ' + i + ' star' + (i > 1 ? 's' : '');
    btn.addEventListener('click', () => rateDish(dishId, i));
    wrap.appendChild(btn);
  }
  return wrap;
}

function emptyMessage(text) {
  const div = document.createElement('div');
  div.className = 'empty-box';
  div.textContent = text;
  return div;
}

function renderHome() {
  const menu = hbRead(HB_KEYS.menu, []);
  const ratings = hbRead(HB_KEYS.ratings, {});
  const today = hbGetTodayName();

  document.getElementById('welcomeHeading').textContent = 'Hi, ' + currentUser.name;
  document.getElementById('welcomeSub').textContent = currentUser.roll + ' - ' + today;

  const specialsBox = document.getElementById('homeSpecialList');
  specialsBox.innerHTML = '';
  const todaySpecials = menu.filter((d) => d.day === today && d.special);
  const shownSpecials = todaySpecials.length ? todaySpecials : menu.filter((d) => d.day === today).slice(0, 2);
  if (!shownSpecials.length) {
    specialsBox.appendChild(emptyMessage('Nothing listed for today.'));
  } else {
    shownSpecials.forEach((d) => specialsBox.appendChild(buildDishCard(d, ratings, false)));
  }

  const topBox = document.getElementById('homeTopRated');
  topBox.innerHTML = '';
  const ranked = menu
    .map((d) => ({ dish: d, stats: hbGetRatingStats(d.id, ratings) }))
    .filter((x) => x.stats.count > 0)
    .sort((a, b) => b.stats.avg - a.stats.avg || b.stats.count - a.stats.count)
    .slice(0, 4);

  if (!ranked.length) {
    topBox.appendChild(emptyMessage('No ratings yet.'));
  } else {
    ranked.forEach((item) => topBox.appendChild(buildDishCard(item.dish, ratings, false)));
  }
}

function populateMenuFilters() {
  const daySel = document.getElementById('filterDay');
  const mealSel = document.getElementById('filterMeal');
  if (daySel.options.length === 1) {
    HB_DAYS.forEach((day) => {
      const opt = document.createElement('option');
      opt.value = day;
      opt.textContent = day;
      daySel.appendChild(opt);
    });
  }
  if (mealSel.options.length === 1) {
    HB_MEALS.forEach((meal) => {
      const opt = document.createElement('option');
      opt.value = meal;
      opt.textContent = meal;
      mealSel.appendChild(opt);
    });
  }
}

function renderDayButtons(disableActive) {
  const holder = document.getElementById('dayButtons');
  holder.innerHTML = '';
  HB_DAYS.forEach((day) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'day-btn' + (!disableActive && day === selectedDay ? ' active' : '');
    btn.textContent = day.slice(0, 3);
    btn.addEventListener('click', () => {
      selectedDay = day;
      document.getElementById('filterDay').value = 'all';
      renderMenu();
    });
    holder.appendChild(btn);
  });
}

function renderMenu() {
  const menu = hbRead(HB_KEYS.menu, []);
  const ratings = hbRead(HB_KEYS.ratings, {});
  const query = document.getElementById('menuSearch').value.trim().toLowerCase();
  const fDay = document.getElementById('filterDay').value;
  const fMeal = document.getElementById('filterMeal').value;
  const fType = document.getElementById('filterType').value;

  const isGlobalSearch = Boolean(query) || fDay !== 'all' || fMeal !== 'all' || fType !== 'all';
  renderDayButtons(isGlobalSearch && fDay === 'all');

  const container = document.getElementById('menuContainer');
  const statusEl = document.getElementById('menuStatus');
  container.innerHTML = '';

  if (isGlobalSearch) {
    const matches = menu.filter((d) => {
      if (query) {
        const hay = (d.name + ' ' + d.desc + ' ' + d.day + ' ' + d.meal + ' ' + d.type).toLowerCase();
        if (!hay.includes(query)) return false;
      }
      if (fDay !== 'all' && d.day !== fDay) return false;
      if (fMeal !== 'all' && d.meal !== fMeal) return false;
      if (fType === 'Special') {
        if (d.type !== 'Special' && !d.special) return false;
      } else if (fType !== 'all' && d.type !== fType) {
        return false;
      }
      return true;
    });

    statusEl.textContent = '';
    statusEl.classList.add('hidden');
    if (!matches.length) {
      container.appendChild(emptyMessage('No dishes found.'));
      return;
    }

    const grid = document.createElement('div');
    grid.className = 'dish-grid';
    matches.forEach((d) => grid.appendChild(buildDishCard(d, ratings, true)));
    container.appendChild(grid);
    return;
  }

  statusEl.textContent = '';
  statusEl.classList.add('hidden');

  const dayItems = menu.filter((d) => d.day === selectedDay);
  if (!dayItems.length) {
    container.appendChild(emptyMessage('Nothing added for ' + selectedDay + '.'));
    return;
  }

  HB_MEALS.forEach((meal) => {
    const list = dayItems.filter((d) => d.meal === meal);
    const title = document.createElement('h2');
    title.className = 'section-title';
    title.textContent = meal + ' (' + HB_MEAL_TIMES[meal].label + ')';
    container.appendChild(title);

    if (!list.length) {
      container.appendChild(emptyMessage('Nothing listed.'));
      return;
    }

    const grid = document.createElement('div');
    grid.className = 'dish-grid';
    list.forEach((d) => grid.appendChild(buildDishCard(d, ratings, false)));
    container.appendChild(grid);
  });
}

document.getElementById('menuSearch').addEventListener('input', renderMenu);
document.getElementById('filterDay').addEventListener('change', renderMenu);
document.getElementById('filterMeal').addEventListener('change', renderMenu);
document.getElementById('filterType').addEventListener('change', renderMenu);
document.getElementById('clearFiltersBtn').addEventListener('click', () => {
  document.getElementById('menuSearch').value = '';
  document.getElementById('filterDay').value = 'all';
  document.getElementById('filterMeal').value = 'all';
  document.getElementById('filterType').value = 'all';
  selectedDay = hbGetTodayName();
  renderMenu();
});

function renderMeter() {
  const menu = hbRead(HB_KEYS.menu, []);
  const ratings = hbRead(HB_KEYS.ratings, {});

  const rows = menu.map((d) => ({ dish: d, stats: hbGetRatingStats(d.id, ratings) }));
  const ratedOnly = rows.filter((x) => x.stats.count > 0);
  const totalVotes = ratedOnly.reduce((s, x) => s + x.stats.count, 0);

  const highest = ratedOnly.length
    ? ratedOnly.slice().sort((a, b) => b.stats.avg - a.stats.avg || b.stats.count - a.stats.count)[0]
    : null;
  const lowest = ratedOnly.length > 1
    ? ratedOnly.slice().sort((a, b) => a.stats.avg - b.stats.avg || b.stats.count - a.stats.count)[0]
    : null;

  document.getElementById('meterMeta').textContent =
    totalVotes + ' ratings (' + ratedOnly.length + '/' + menu.length + ' dishes)';

  rows.sort((a, b) => b.stats.avg - a.stats.avg || b.stats.count - a.stats.count);

  const list = document.getElementById('meterList');
  list.innerHTML = '';

  rows.forEach((row) => {
    const item = document.createElement('div');
    item.className = 'meter-row';

    const left = document.createElement('div');
    const title = document.createElement('div');
    let labelBadge = '';
    if (highest && row.dish.id === highest.dish.id) {
      labelBadge = ' <span class="tag tag-veg">Highest Rated</span>';
    } else if (lowest && row.dish.id === lowest.dish.id && (!highest || lowest.dish.id !== highest.dish.id)) {
      labelBadge = ' <span class="tag tag-nonveg">Least Rated</span>';
    }

    title.innerHTML =
      '<strong>' + hbEscape(row.dish.name) + '</strong>' + labelBadge + ' ' +
      '<span class="muted small">(' + hbEscape(row.dish.day) + ', ' + hbEscape(row.dish.meal) + ')</span>';

    const meta = document.createElement('div');
    meta.className = 'muted small';
    meta.textContent = row.stats.count > 0
      ? row.stats.avg.toFixed(1) + '/5 (' + row.stats.count + ')'
      : 'No ratings yet';

    const track = document.createElement('div');
    track.className = 'meter-bar-track';
    const fill = document.createElement('div');
    fill.className = 'meter-bar-fill';
    if (row.stats.avg >= 4) fill.classList.add('good');
    if (row.stats.count > 0 && row.stats.avg < 2.8) fill.classList.add('low');
    fill.style.width = ((row.stats.avg / 5) * 100).toFixed(0) + '%';
    track.appendChild(fill);

    left.append(title, meta, track);

    const right = document.createElement('div');
    right.appendChild(buildStars(row.dish.id, Math.round(row.stats.avg)));

    item.append(left, right);
    list.appendChild(item);
  });
}

function voteInPoll(pollId, optionId) {
  const votes = hbRead(HB_KEYS.votes, {});
  const key = pollId + '__' + currentUser.roll;
  if (votes[key]) return;

  const polls = hbRead(HB_KEYS.polls, []);
  const poll = polls.find((p) => p.id === pollId);
  if (!poll || !poll.active) return;

  const opt = poll.options.find((o) => o.id === optionId);
  if (!opt) return;

  opt.votes += 1;
  votes[key] = optionId;
  hbWrite(HB_KEYS.polls, polls);
  hbWrite(HB_KEYS.votes, votes);
  renderCommunity();
}

function renderPolls() {
  const polls = hbRead(HB_KEYS.polls, []);
  const votes = hbRead(HB_KEYS.votes, {});
  const holder = document.getElementById('pollsContainer');
  holder.innerHTML = '';

  if (!polls.length) {
    holder.appendChild(emptyMessage('No polls right now.'));
    return;
  }

  polls.forEach((poll) => {
    const card = document.createElement('div');
    card.className = 'poll-card';

    const total = poll.options.reduce((s, o) => s + o.votes, 0);
    const userVote = votes[poll.id + '__' + currentUser.roll] || null;

    const head = document.createElement('div');
    head.className = 'dish-top';
    head.innerHTML =
      '<strong>' + hbEscape(poll.question) + '</strong>' +
      '<span class="tag">' + (poll.active ? 'Open' : 'Closed') + '</span>';

    const sub = document.createElement('p');
    sub.className = 'muted small';
    sub.style.margin = '4px 0 10px';
    sub.textContent = userVote
      ? 'Voted. Total votes: ' + total
      : poll.active
        ? 'Votes: ' + total
        : 'Closed. Total votes: ' + total;

    card.append(head, sub);

    poll.options.forEach((opt) => {
      const pct = total > 0 ? Math.round((opt.votes / total) * 100) : 0;

      const wrap = document.createElement('div');
      wrap.className = 'poll-option';

      const row = document.createElement('div');
      row.className = 'poll-option-row';

      const labelWrap = document.createElement('div');
      labelWrap.textContent = opt.label;

      const right = document.createElement('div');
      right.style.display = 'flex';
      right.style.alignItems = 'center';
      right.style.gap = '8px';

      const countSpan = document.createElement('span');
      countSpan.className = 'muted small';
      countSpan.textContent = opt.votes + ' (' + pct + '%)';
      right.appendChild(countSpan);

      if (poll.active && !userVote) {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'btn btn-sm';
        btn.textContent = 'Vote';
        btn.addEventListener('click', () => voteInPoll(poll.id, opt.id));
        right.appendChild(btn);
      } else if (userVote === opt.id) {
        const tag = document.createElement('span');
        tag.className = 'tag tag-special';
        tag.textContent = 'Your vote';
        right.appendChild(tag);
      }

      row.append(labelWrap, right);

      const track = document.createElement('div');
      track.className = 'meter-bar-track';
      const fill = document.createElement('div');
      fill.className = 'meter-bar-fill';
      fill.style.width = pct + '%';
      track.appendChild(fill);

      wrap.append(row, track);
      card.appendChild(wrap);
    });

    holder.appendChild(card);
  });
}

function statusClass(status) {
  if (status === 'Reviewed') return 'status-badge status-reviewed';
  if (status === 'Resolved') return 'status-badge status-resolved';
  return 'status-badge status-pending';
}

function renderFeedbackBoard() {
  const feedback = hbRead(HB_KEYS.feedback, []);
  const board = document.getElementById('feedbackBoard');
  board.innerHTML = '';

  if (!feedback.length) {
    board.appendChild(emptyMessage('No feedback yet.'));
    return;
  }

  feedback.forEach((item) => {
    const div = document.createElement('div');
    div.className = 'feedback-item';

    const head = document.createElement('div');
    head.className = 'feedback-head';

    const status = document.createElement('span');
    status.className = statusClass(item.status);
    status.textContent = item.status;

    if (item.category && item.category !== 'General') {
      const cat = document.createElement('span');
      cat.className = 'tag';
      cat.textContent = item.category;
      head.append(cat, status);
    } else {
      head.appendChild(status);
    }

    const text = document.createElement('p');
    text.style.margin = '4px 0';
    text.textContent = item.text;

    const meta = document.createElement('p');
    meta.className = 'muted small';
    meta.style.margin = '0';
    meta.textContent = item.author + ', ' + item.date;

    div.append(head, text, meta);
    board.appendChild(div);
  });
}

function renderCommunity() {
  renderPolls();
  renderFeedbackBoard();
}

document.getElementById('feedbackForm').addEventListener('submit', (e) => {
  e.preventDefault();
  const text = document.getElementById('fbText').value.trim();
  const notice = document.getElementById('fbNotice');

  if (!text) return;

  const feedback = hbRead(HB_KEYS.feedback, []);
  feedback.unshift({
    id: 'fb_' + Date.now(),
    category: 'General',
    text: text,
    author: 'Anonymous',
    date: hbGetTodayDate(),
    status: 'Pending'
  });
  hbWrite(HB_KEYS.feedback, feedback);

  document.getElementById('fbText').value = '';
  notice.textContent = 'Posted.';
  setTimeout(() => { notice.textContent = ''; }, 2500);
  renderFeedbackBoard();
});

function renderCurrentTab() {
  if (currentTab === 'home') renderHome();
  else if (currentTab === 'menu') renderMenu();
  else if (currentTab === 'meter') renderMeter();
  else if (currentTab === 'community') renderCommunity();
}

function openStudentPortal() {
  populateMenuFilters();
  loginView.classList.add('hidden');
  studentView.classList.remove('hidden');
  document.title = 'HallBite - Student Portal';
  switchTab(currentTab);
}

const savedSession = hbGetSession();
if (savedSession && savedSession.role === 'student') {
  currentUser = savedSession;
  openStudentPortal();
} else if (savedSession && savedSession.role === 'admin') {
  document.getElementById('adminLoginError').textContent = '';
}
