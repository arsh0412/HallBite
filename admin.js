
let adminTab = 'overview';

const adminBlocked = document.getElementById('adminBlocked');
const adminApp = document.getElementById('adminApp');

document.getElementById('adminLogoutBtn').addEventListener('click', () => {
  hbSetSession(null);
  window.location.href = 'index.html';
});

function switchAdminTab(tab) {
  adminTab = tab;
  document.querySelectorAll('.tab-btn').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.tab === tab);
  });
  document.querySelectorAll('.tab-panel').forEach((panel) => {
    panel.classList.toggle('hidden', panel.id !== 'tab-' + tab);
  });
  renderAdminTab();
}

document.querySelectorAll('.tab-btn').forEach((btn) => {
  btn.addEventListener('click', () => switchAdminTab(btn.dataset.tab));
});

function renderAdminTab() {
  if (adminTab === 'overview') renderOverview();
  else if (adminTab === 'menu') renderAdminMenu();
  else if (adminTab === 'feedback') renderAdminFeedback();
  else if (adminTab === 'polls') renderAdminPolls();
}

function renderOverview() {
  const menu = hbRead(HB_KEYS.menu, []);
  const ratings = hbRead(HB_KEYS.ratings, {});
  const feedback = hbRead(HB_KEYS.feedback, []);
  const polls = hbRead(HB_KEYS.polls, []);

  let totalSum = 0;
  let totalCount = 0;
  menu.forEach((d) => {
    const list = ratings[d.id] || [];
    list.forEach((v) => {
      totalSum += v;
      totalCount += 1;
    });
  });

  const avgRating = totalCount ? (totalSum / totalCount).toFixed(2) : '0.00';
  const pendingCount = feedback.filter((f) => f.status === 'Pending').length;
  const resolvedCount = feedback.filter((f) => f.status === 'Resolved').length;
  const reviewedCount = feedback.filter((f) => f.status === 'Reviewed').length;
  const popular = hbGetPopularDish(menu, ratings);
  const totalPollVotes = polls.reduce((sum, p) => sum + p.options.reduce((s, o) => s + o.votes, 0), 0);

  const stats = [
    { label: 'Dishes', value: String(menu.length), note: 'Mon-Sun' },
    { label: 'Average rating', value: avgRating + '/5', note: totalCount + ' ratings' },
    { label: 'Feedback', value: String(feedback.length), note: reviewedCount + ' reviewed' },
    { label: 'Pending', value: String(pendingCount), note: '' },
    { label: 'Resolved', value: String(resolvedCount), note: '' },
    {
      label: 'Top dish',
      value: popular ? popular.dish.name : 'None',
      note: popular ? popular.avg.toFixed(1) + '/5 (' + popular.count + '), ' + totalPollVotes + ' poll votes' : totalPollVotes + ' poll votes'
    }
  ];

  const grid = document.getElementById('adminStatsGrid');
  grid.innerHTML = '';
  stats.forEach((s) => {
    const box = document.createElement('div');
    box.className = 'stat-box';
    box.innerHTML =
      '<p class="stat-label">' + hbEscape(s.label) + '</p>' +
      '<p class="stat-value" style="font-size:20px;">' + hbEscape(s.value) + '</p>' +
      '<p class="muted small" style="margin:4px 0 0;">' + hbEscape(s.note) + '</p>';
    grid.appendChild(box);
  });

  const pollBox = document.getElementById('adminOverviewPolls');
  pollBox.innerHTML = '';
  if (!polls.length) {
    pollBox.innerHTML = '<div class="empty-box">No polls created yet.</div>';
  } else {
    polls.forEach((poll) => {
      const card = document.createElement('div');
      card.className = 'poll-card';
      const total = poll.options.reduce((s, o) => s + o.votes, 0);
      const maxVotes = Math.max(0, ...poll.options.map((o) => o.votes));
      const winner = total > 0 ? poll.options.find((o) => o.votes === maxVotes) : null;

      card.innerHTML =
        '<strong>' + hbEscape(poll.question) + '</strong> ' +
        '<span class="tag">' + (poll.active ? 'Open' : 'Closed') + '</span>' +
        '<p class="muted small" style="margin:4px 0 10px;">Votes: ' + total +
        (winner ? ', leading: ' + hbEscape(winner.label) : '') + '</p>';

      poll.options.forEach((opt) => {
        const pct = total > 0 ? Math.round((opt.votes / total) * 100) : 0;
        const row = document.createElement('div');
        row.className = 'poll-option';
        row.innerHTML =
          '<div class="poll-option-row"><span>' + hbEscape(opt.label) + '</span>' +
          '<span class="muted small">' + opt.votes + ' (' + pct + '%)</span></div>' +
          '<div class="meter-bar-track"><div class="meter-bar-fill' + (total > 0 && opt.votes === maxVotes ? ' good' : '') + '" style="width:' + pct + '%"></div></div>';
        card.appendChild(row);
      });

      pollBox.appendChild(card);
    });
  }

  const snap = document.getElementById('adminRatingSnapshot');
  snap.innerHTML = '';
  const rated = menu
    .map((d) => ({ dish: d, stats: hbGetRatingStats(d.id, ratings) }))
    .filter((x) => x.stats.count > 0);

  const top3 = rated.slice().sort((a, b) => b.stats.avg - a.stats.avg || b.stats.count - a.stats.count).slice(0, 3);
  const low3 = rated.slice().sort((a, b) => a.stats.avg - b.stats.avg || b.stats.count - a.stats.count).slice(0, 3);

  snap.appendChild(buildSnapshotBox('Top 3 Dishes', top3, 'good'));
  snap.appendChild(buildSnapshotBox('Lowest 3 Dishes', low3, 'low'));
}

function buildSnapshotBox(title, items, fillClass) {
  const box = document.createElement('div');
  box.className = 'box';
  const heading = document.createElement('h3');
  heading.textContent = title;
  box.appendChild(heading);

  if (!items.length) {
    const p = document.createElement('p');
    p.className = 'muted small';
    p.textContent = 'No ratings recorded yet.';
    box.appendChild(p);
    return box;
  }

  items.forEach((x) => {
    const div = document.createElement('div');
    div.className = 'poll-option';
    const pct = Math.round((x.stats.avg / 5) * 100);
    div.innerHTML =
      '<div class="poll-option-row"><span>' + hbEscape(x.dish.name) + ' <span class="muted small">(' + hbEscape(x.dish.day.slice(0, 3)) + ')</span></span>' +
      '<span class="small">' + x.stats.avg.toFixed(1) + '/5</span></div>' +
      '<div class="meter-bar-track"><div class="meter-bar-fill ' + fillClass + '" style="width:' + pct + '%"></div></div>';
    box.appendChild(div);
  });
  return box;
}

function populateDishFormOptions() {
  const daySel = document.getElementById('dishDay');
  const mealSel = document.getElementById('dishMeal');

  if (!daySel.options.length) {
    HB_DAYS.forEach((d) => daySel.add(new Option(d, d)));
  }
  if (!mealSel.options.length) {
    HB_MEALS.forEach((m) => mealSel.add(new Option(m, m)));
  }
}

function clearDishForm() {
  document.getElementById('editDishId').value = '';
  document.getElementById('dishFormTitle').textContent = 'Add New Dish';
  document.getElementById('saveDishBtn').textContent = 'Add Dish';
  document.getElementById('cancelEditBtn').classList.add('hidden');
  document.getElementById('dishName').value = '';
  document.getElementById('dishSpecial').checked = false;
}

document.getElementById('cancelEditBtn').addEventListener('click', clearDishForm);

document.getElementById('dishForm').addEventListener('submit', (e) => {
  e.preventDefault();
  const editId = document.getElementById('editDishId').value;
  const day = document.getElementById('dishDay').value;
  const meal = document.getElementById('dishMeal').value;
  const type = document.getElementById('dishType').value;
  const name = document.getElementById('dishName').value.trim();
  const special = document.getElementById('dishSpecial').checked;
  const notice = document.getElementById('dishNotice');

  if (!name) return;

  const menu = hbRead(HB_KEYS.menu, []);
  const existing = editId ? menu.find((d) => d.id === editId) : null;
  const dishObj = {
    id: editId || 'dish_' + Date.now(),
    day: day,
    meal: meal,
    name: name,
    desc: '',
    type: type,
    special: special,
    image: existing ? existing.image : 'images/mix-veg.jpg'
  };

  if (editId) {
    const idx = menu.findIndex((d) => d.id === editId);
    if (idx >= 0) menu[idx] = dishObj;
    notice.textContent = 'Dish updated.';
  } else {
    menu.push(dishObj);
    notice.textContent = 'Dish added.';
  }

  hbWrite(HB_KEYS.menu, menu);
  clearDishForm();
  renderAdminMenu();
  setTimeout(() => { notice.textContent = ''; }, 2500);
});

function startEditDish(dish) {
  document.getElementById('editDishId').value = dish.id;
  document.getElementById('dishFormTitle').textContent = 'Edit Dish';
  document.getElementById('saveDishBtn').textContent = 'Save Changes';
  document.getElementById('cancelEditBtn').classList.remove('hidden');

  document.getElementById('dishDay').value = dish.day;
  document.getElementById('dishMeal').value = dish.meal;
  document.getElementById('dishType').value = dish.type;
  document.getElementById('dishName').value = dish.name;
  document.getElementById('dishSpecial').checked = Boolean(dish.special);

  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function renderAdminMenu() {
  populateDishFormOptions();
  const menu = hbRead(HB_KEYS.menu, []);
  const ratings = hbRead(HB_KEYS.ratings, {});
  const tbody = document.getElementById('adminMenuBody');
  tbody.innerHTML = '';

  const shown = menu.slice();
  shown.sort((a, b) => {
    const dayDiff = HB_DAYS.indexOf(a.day) - HB_DAYS.indexOf(b.day);
    if (dayDiff !== 0) return dayDiff;
    return HB_MEALS.indexOf(a.meal) - HB_MEALS.indexOf(b.meal);
  });

  if (!shown.length) {
    const tr = document.createElement('tr');
    tr.innerHTML = '<td colspan="7" class="muted">No dishes found.</td>';
    tbody.appendChild(tr);
    return;
  }

  shown.forEach((dish) => {
    const stats = hbGetRatingStats(dish.id, ratings);
    const tr = document.createElement('tr');

    tr.innerHTML =
      '<td>' + hbEscape(dish.day.slice(0, 3)) + '</td>' +
      '<td>' + hbEscape(dish.meal) + '</td>' +
      '<td><strong>' + hbEscape(dish.name) + '</strong></td>' +
      '<td>' + hbEscape(dish.type) + '</td>' +
      '<td>' + (dish.special ? '<span class="tag tag-special">Yes</span>' : 'No') + '</td>' +
      '<td>' + (stats.count ? stats.avg.toFixed(1) + ' (' + stats.count + ')' : '-') + '</td>';

    const actionTd = document.createElement('td');
    actionTd.style.whiteSpace = 'nowrap';

    const editBtn = document.createElement('button');
    editBtn.type = 'button';
    editBtn.className = 'btn btn-sm';
    editBtn.textContent = 'Edit';
    editBtn.style.marginRight = '4px';
    editBtn.addEventListener('click', () => startEditDish(dish));

    const spBtn = document.createElement('button');
    spBtn.type = 'button';
    spBtn.className = 'btn btn-sm';
    spBtn.textContent = dish.special ? 'Unmark' : 'Special';
    spBtn.style.marginRight = '4px';
    spBtn.addEventListener('click', () => {
      const list = hbRead(HB_KEYS.menu, []);
      const target = list.find((d) => d.id === dish.id);
      if (target) target.special = !target.special;
      hbWrite(HB_KEYS.menu, list);
      renderAdminMenu();
    });

    const delBtn = document.createElement('button');
    delBtn.type = 'button';
    delBtn.className = 'btn btn-sm btn-danger';
    delBtn.textContent = 'Delete';
    delBtn.addEventListener('click', () => {
      if (!confirm('Delete "' + dish.name + '"?')) return;
      const list = hbRead(HB_KEYS.menu, []).filter((d) => d.id !== dish.id);
      hbWrite(HB_KEYS.menu, list);
      renderAdminMenu();
    });

    actionTd.append(editBtn, spBtn, delBtn);
    tr.appendChild(actionTd);
    tbody.appendChild(tr);
  });
}

function renderAdminFeedback() {
  const feedback = hbRead(HB_KEYS.feedback, []);
  const filter = document.getElementById('adminFbFilter').value;

  const trends = document.getElementById('adminFeedbackTrends');
  trends.innerHTML = '';

  const statusBox = document.createElement('div');
  statusBox.className = 'box';
  statusBox.innerHTML = '<h3>By Status</h3>';
  HB_FEEDBACK_STATUSES.forEach((st) => {
    const count = feedback.filter((f) => f.status === st).length;
    const pct = feedback.length ? Math.round((count / feedback.length) * 100) : 0;
    const cls = st === 'Resolved' ? 'good' : st === 'Pending' ? 'low' : '';
    const div = document.createElement('div');
    div.className = 'poll-option';
    div.innerHTML =
      '<div class="poll-option-row"><span>' + hbEscape(st) + '</span><span class="muted small">' + count + '</span></div>' +
      '<div class="meter-bar-track"><div class="meter-bar-fill ' + cls + '" style="width:' + pct + '%"></div></div>';
    statusBox.appendChild(div);
  });

  trends.appendChild(statusBox);

  const tbody = document.getElementById('adminFeedbackBody');
  tbody.innerHTML = '';
  const shown = filter === 'all' ? feedback : feedback.filter((f) => f.status === filter);

  if (!shown.length) {
    const tr = document.createElement('tr');
    tr.innerHTML = '<td colspan="4" class="muted">No feedback entries found.</td>';
    tbody.appendChild(tr);
    return;
  }

  shown.forEach((item) => {
    const tr = document.createElement('tr');
    tr.innerHTML =
      '<td style="white-space:nowrap;">' + hbEscape(item.date) + '</td>' +
      '<td>' + hbEscape(item.text) + '</td>';

    const statusTd = document.createElement('td');
    const sel = document.createElement('select');
    sel.className = 'select';
    HB_FEEDBACK_STATUSES.forEach((st) => sel.add(new Option(st, st)));
    sel.value = item.status;
    sel.addEventListener('change', () => {
      const list = hbRead(HB_KEYS.feedback, []);
      const target = list.find((f) => f.id === item.id);
      if (target) target.status = sel.value;
      hbWrite(HB_KEYS.feedback, list);
      renderAdminFeedback();
    });
    statusTd.appendChild(sel);

    const delTd = document.createElement('td');
    const delBtn = document.createElement('button');
    delBtn.type = 'button';
    delBtn.className = 'btn btn-sm btn-danger';
    delBtn.textContent = 'Delete';
    delBtn.addEventListener('click', () => {
      if (!confirm('Delete this feedback entry?')) return;
      const list = hbRead(HB_KEYS.feedback, []).filter((f) => f.id !== item.id);
      hbWrite(HB_KEYS.feedback, list);
      renderAdminFeedback();
    });
    delTd.appendChild(delBtn);

    tr.append(statusTd, delTd);
    tbody.appendChild(tr);
  });
}

document.getElementById('adminFbFilter').addEventListener('change', renderAdminFeedback);

document.getElementById('pollForm').addEventListener('submit', (e) => {
  e.preventDefault();
  const question = document.getElementById('pollQuestion').value.trim();
  const lines = document.getElementById('pollOptions').value
    .split('\n')
    .map((s) => s.trim())
    .filter(Boolean);
  const notice = document.getElementById('pollNotice');

  if (!question || lines.length < 2) {
    notice.style.color = 'var(--nonveg)';
    notice.textContent = 'Enter a question and at least 2 options.';
    return;
  }

  const polls = hbRead(HB_KEYS.polls, []);
  polls.unshift({
    id: 'poll_' + Date.now(),
    question: question,
    active: true,
    createdAt: hbGetTodayDate(),
    options: lines.map((label, idx) => ({ id: 'o_' + Date.now() + '_' + idx, label: label, votes: 0 }))
  });
  hbWrite(HB_KEYS.polls, polls);

  document.getElementById('pollQuestion').value = '';
  document.getElementById('pollOptions').value = '';
  notice.style.color = 'var(--veg)';
  notice.textContent = 'Poll created.';
  setTimeout(() => { notice.textContent = ''; }, 2500);
  renderAdminPolls();
});

function renderAdminPolls() {
  const polls = hbRead(HB_KEYS.polls, []);
  const holder = document.getElementById('adminPollsList');
  holder.innerHTML = '';

  if (!polls.length) {
    holder.innerHTML = '<div class="empty-box">No polls created yet.</div>';
    return;
  }

  polls.forEach((poll) => {
    const card = document.createElement('div');
    card.className = 'poll-card';
    const total = poll.options.reduce((s, o) => s + o.votes, 0);
    const maxVotes = Math.max(0, ...poll.options.map((o) => o.votes));
    const winner = total > 0 ? poll.options.find((o) => o.votes === maxVotes) : null;

    const head = document.createElement('div');
    head.className = 'dish-top';
    const title = document.createElement('div');
    title.innerHTML = '<strong>' + hbEscape(poll.question) + '</strong> ' +
      '<span class="tag">' + (poll.active ? 'Open' : 'Closed') + '</span>';

    const headBtns = document.createElement('div');
    headBtns.style.display = 'flex';
    headBtns.style.gap = '6px';

    const toggleBtn = document.createElement('button');
    toggleBtn.type = 'button';
    toggleBtn.className = 'btn btn-sm';
    toggleBtn.textContent = poll.active ? 'Close Poll' : 'Reopen Poll';
    toggleBtn.addEventListener('click', () => {
      const list = hbRead(HB_KEYS.polls, []);
      const target = list.find((p) => p.id === poll.id);
      if (target) target.active = !target.active;
      hbWrite(HB_KEYS.polls, list);
      renderAdminPolls();
    });

    const delBtn = document.createElement('button');
    delBtn.type = 'button';
    delBtn.className = 'btn btn-sm btn-danger';
    delBtn.textContent = 'Delete';
    delBtn.addEventListener('click', () => {
      if (!confirm('Delete this poll?')) return;
      const list = hbRead(HB_KEYS.polls, []).filter((p) => p.id !== poll.id);
      hbWrite(HB_KEYS.polls, list);
      renderAdminPolls();
    });

    headBtns.append(toggleBtn, delBtn);
    head.append(title, headBtns);

    const sub = document.createElement('p');
    sub.className = 'muted small';
    sub.style.margin = '4px 0 10px';
    sub.textContent = poll.createdAt + ', votes: ' + total +
      (winner ? ', leading: ' + winner.label : '');

    card.append(head, sub);

    poll.options.forEach((opt) => {
      const pct = total > 0 ? Math.round((opt.votes / total) * 100) : 0;
      const row = document.createElement('div');
      row.className = 'poll-option';

      const top = document.createElement('div');
      top.className = 'poll-option-row';

      const lbl = document.createElement('span');
      lbl.textContent = opt.label;

      const right = document.createElement('div');
      right.style.display = 'flex';
      right.style.alignItems = 'center';
      right.style.gap = '6px';

      const stats = document.createElement('span');
      stats.className = 'muted small';
      stats.textContent = opt.votes + ' (' + pct + '%)';

      const renameBtn = document.createElement('button');
      renameBtn.type = 'button';
      renameBtn.className = 'btn btn-sm';
      renameBtn.textContent = 'Rename';
      renameBtn.addEventListener('click', () => {
        const next = prompt('Rename poll option:', opt.label);
        if (!next || !next.trim()) return;
        const list = hbRead(HB_KEYS.polls, []);
        const p = list.find((item) => item.id === poll.id);
        const o = p && p.options.find((item) => item.id === opt.id);
        if (o) o.label = next.trim();
        hbWrite(HB_KEYS.polls, list);
        renderAdminPolls();
      });

      right.append(stats, renameBtn);

      if (poll.options.length > 2) {
        const rmBtn = document.createElement('button');
        rmBtn.type = 'button';
        rmBtn.className = 'btn btn-sm';
        rmBtn.textContent = 'Remove';
        rmBtn.addEventListener('click', () => {
          const list = hbRead(HB_KEYS.polls, []);
          const p = list.find((item) => item.id === poll.id);
          if (p) p.options = p.options.filter((item) => item.id !== opt.id);
          hbWrite(HB_KEYS.polls, list);
          renderAdminPolls();
        });
        right.appendChild(rmBtn);
      }

      top.append(lbl, right);

      const track = document.createElement('div');
      track.className = 'meter-bar-track';
      const fill = document.createElement('div');
      fill.className = 'meter-bar-fill' + (total > 0 && opt.votes === maxVotes ? ' good' : '');
      fill.style.width = pct + '%';
      track.appendChild(fill);

      row.append(top, track);
      card.appendChild(row);
    });

    const addRow = document.createElement('div');
    addRow.style.display = 'flex';
    addRow.style.gap = '6px';
    addRow.style.marginTop = '12px';

    const newOptInput = document.createElement('input');
    newOptInput.type = 'text';
    newOptInput.className = 'input';

    const addBtn = document.createElement('button');
    addBtn.type = 'button';
    addBtn.className = 'btn btn-sm';
    addBtn.textContent = 'Add Option';
    addBtn.addEventListener('click', () => {
      const val = newOptInput.value.trim();
      if (!val) return;
      const list = hbRead(HB_KEYS.polls, []);
      const p = list.find((item) => item.id === poll.id);
      if (p) p.options.push({ id: 'o_' + Date.now(), label: val, votes: 0 });
      hbWrite(HB_KEYS.polls, list);
      renderAdminPolls();
    });

    addRow.append(newOptInput, addBtn);
    card.appendChild(addRow);

    holder.appendChild(card);
  });
}

const session = hbGetSession();
if (!session || session.role !== 'admin') {
  adminBlocked.classList.remove('hidden');
} else {
  adminApp.classList.remove('hidden');
  renderAdminTab();
}
