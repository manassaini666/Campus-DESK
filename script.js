// ---------------- ATTENDANCE ----------------
function getAttendanceStats(sub) {
  const marks = Object.values(sub.marks || {});
  const todayPresent = marks.filter((m) => m === "present").length;
  const todayAbsent = marks.filter((m) => m === "absent").length;
  const attended = (sub.pastPresent || 0) + todayPresent;
  const total = attended + (sub.pastAbsent || 0) + todayAbsent;
  return { attended, total };
}

function getAttendanceTag(attended, total, min) {
  if (total === 0) return { text: "No classes logged yet", tone: "" };

  const pct = (attended / total) * 100;
  if (pct >= min) {
    const canSkip = Math.floor((100 * attended - min * total) / min);
    if (canSkip > 0) {
      return { text: `You can skip ${canSkip} more ${canSkip === 1 ? "class" : "classes"}`, tone: "ok" };
    }
    return { text: "On the line: attend the next class", tone: "warn" };
  }

  const need = Math.ceil((min * total - 100 * attended) / (100 - min));
  return { text: `Attend the next ${need} ${need === 1 ? "class" : "classes"} to reach ${min}%`, tone: "bad" };
}

function markToday(id, status) {
  const today = todayDate();
  const sub = subjects.find((s) => s.id === id);
  if (!sub) return;
  sub.marks = sub.marks || {};
  if (sub.marks[today] === status) {
    delete sub.marks[today];
  } else {
    sub.marks[today] = status;
  }
  renderAttendance();
}

function addPast(id, type) {
  const sub = subjects.find((s) => s.id === id);
  if (!sub) return;
  if (type === "present") sub.pastPresent = (sub.pastPresent || 0) + 1;
  else sub.pastAbsent = (sub.pastAbsent || 0) + 1;
  renderAttendance();
}

function deleteSubject(id) {
  if (!confirm("Delete this subject and its attendance?")) return;
  subjects = subjects.filter((s) => s.id !== id);
  renderAttendance();
}
// ---------------- EXPENSES ----------------
const expDate = document.getElementById("exp-date");
const expMonth = document.getElementById("exp-month");
expDate.value = todayDate();
expMonth.value = todayDate().slice(0, 7);
expMonth.onchange = renderExpenses;

function deleteExpense(id) {
  expenses = expenses.filter((item) => item.id !== id);
  renderExpenses();
}

function renderExpenses() {
  const month = expMonth.value || todayDate().slice(0, 7);
  const monthly = expenses
    .filter((item) => item.date.startsWith(month))
    .sort((a, b) => b.date.localeCompare(a.date));

  const total = monthly.reduce((sum, item) => sum + item.amount, 0);
  document.getElementById("exp-total").textContent = " ₹ " + total.toLocaleString("en-IN");

  // Category breakdown
  const breakdown = document.getElementById("exp-breakdown");
  if (monthly.length === 0) {
    breakdown.innerHTML = `<p class="muted" style="margin-top:10px">Nothing logged for this month yet.</p>`;
  } else {
    const sums = {};
    monthly.forEach((item) => {
      sums[item.category] = (sums[item.category] || 0) + item.amount;
    });
    const sorted = Object.entries(sums).sort((a, b) => b[1] - a[1]);
    breakdown.innerHTML = sorted.map(([cat, amt]) => `
      <div class="break-row">
        <div class="between"><strong>${escapeHTML(cat)}</strong><span> ₹ ${amt.toLocaleString("en-IN")}</span> </div>
        <div class="bar"><div class="bar-fill" style="width: ${(amt / total) * 100}%"></div></div>
      </div>`).join("");
  }

  // Entries list
  const list = document.getElementById("exp-list");
  if (monthly.length === 0) {
    list.innerHTML = `<p class="muted">No entries yet.</p>`;
  } else {
    list.innerHTML = monthly.map((item) => `
      <div class="list-item">
        <div>
          <strong> ₹ ${item.amount.toLocaleString("en-IN")} ${escapeHTML(item.category)}</strong>
          <div class="muted">${item.date}${item.note ? " · " + escapeHTML(item.note) : ""}</div>
        </div>
        <button class="btn sm danger" onclick="deleteExpense(${item.id})">Delete</button>
      </div>`).join("");
  }
}

document.getElementById("expense-form").onsubmit = (e) => {
  e.preventDefault();
  const amountInput = document.getElementById("exp-amount");
  const amount = Number(amountInput.value);
  if (!amount || amount <= 0) return amountInput.focus();

  const date = expDate.value || todayDate();
  const category = document.getElementById("exp-cat").value;
  const note = document.getElementById("exp-note").value.trim();

  expenses.push({ id: makeId(), amount, category, date, note });
  amountInput.value = "";
  document.getElementById("exp-note").value = "";
  expMonth.value = date.slice(0, 7);
  renderExpenses();
};
```[cite: 1, 2]



// ---------------- TASKS ----------------
function moveTask(id, step) {
  const task = tasks.find((t) => t.id === id);
  if (!task) return;
  const next = STATUSES[STATUSES.indexOf(task.status) + step];
  if (!next) return;
  task.status = next;
  task.finishedDate = next === "done" ? todayDate() : null;
  renderTasks();
}

function deleteTask(id) {
  tasks = tasks.filter((t) => t.id !== id);
  renderTasks();
}

function addSubtask(e, taskId) {
  e.preventDefault();
  const input = e.target.querySelector("input");
  const title = input.value.trim();
  if (!title) return;
  const task = tasks.find((t) => t.id === taskId);
  if (!task) return;
  task.subtasks.push({ id: makeId(), title, done: false });
  renderTasks();
}

function toggleSubtask(taskId, subId) {
  const task = tasks.find((t) => t.id === taskId);
  const sub = task && task.subtasks.find((s) => s.id === subId);
  if (!sub) return;
  sub.done = !sub.done;
  renderTasks();
}

function deleteSubtask(taskId, subId) {
  const task = tasks.find((t) => t.id === taskId);
  if (!task) return;
  task.subtasks = task.subtasks.filter((s) => s.id !== subId);
  renderTasks();
}

function renderTasks() {
  const today = todayDate();

  STATUSES.forEach((status) => {
    const col = document.getElementById("col-" + status);
    const list = tasks
      .filter((t) => t.status === status)
      .sort((a, b) => (a.deadline || "9999-99-99").localeCompare(b.deadline || "9999-99-99"));

    document.getElementById("count-" + status).textContent = list.length;

    if (list.length === 0) {
      col.innerHTML = `<p class="muted">Empty</p>`;
      return;
    }

    col.innerHTML = list.map((task) => {
      const overdue = task.deadline && task.deadline < today && task.status !== "done";
      let dateText = "No deadline";
      if (task.status === "done") dateText = "Finished " + (task.finishedDate || today);
      else if (overdue) dateText = "Overdue, was due " + task.deadline;
      else if (task.deadline) dateText = "Due " + task.deadline;

      const subs = task.subtasks || [];
      const doneCount = subs.filter((s) => s.done).length;
      const allDone = subs.length > 0 && doneCount === subs.length && task.status !== "done";

      return `
        <div class="task ${overdue ? "overdue" : ""}">
          <strong>${escapeHTML(task.title)}</strong>
          <div class="muted date-text">${dateText}</div>
          ${subs.length ? `
            <div class="muted">${doneCount}/${subs.length} done</div>
            <div class="bar"><div class="bar-fill ok" style="width:${(doneCount / subs.length) * 100}%"></div></div>
            ${allDone ? `<span class="tag ok">All subtasks done. Move it to Done?</span>` : ""}
            ${subs.map((s) => `
              <div class="sub-row ${s.done ? "done" : ""}">
                <label>
                  <input type="checkbox" ${s.done ? "checked" : ""} onchange="toggleSubtask(${task.id}, ${s.id})" />
                  <span>${escapeHTML(s.title)}</span>
                </label>
                <button class="btn sm" onclick="deleteSubtask(${task.id}, ${s.id})">×</button>
              </div>`).join("")}
          ` : ""}
          <form class="sub-form" onsubmit="addSubtask(event, ${task.id})">
            <input type="text" placeholder="Add a subtask" maxlength="100" />
            <button class="btn sm" type="submit">Add</button>
          </form>
          <div class="between">
            <div class="gap">
              ${task.status !== "todo" ? `<button class="btn sm" onclick="moveTask(${task.id}, -1)">←</button>` : ""}
              ${task.status !== "done" ? `<button class="btn sm" onclick="moveTask(${task.id}, 1)">→</button>` : ""}
            </div>
            <button class="btn sm danger" onclick="deleteTask(${task.id})">Delete</button>
          </div>
        </div>`;
    }).join("");
  });
}

document.getElementById("task-form").onsubmit = (e) => {
  e.preventDefault();
  const titleInput = document.getElementById("task-title");
  const title = titleInput.value.trim();
  if (!title) return titleInput.focus();

  const deadline = document.getElementById("task-deadline").value;
  tasks.push({ id: makeId(), title, deadline, status: "todo", finishedDate: null, subtasks: [] });
  titleInput.value = "";
  document.getElementById("task-deadline").value = "";
  renderTasks();
};

// Start app
showTab("attendance");
renderAttendance();
renderExpenses();
renderTasks();

// ---------------- EXPENSES ----------------
const expDate = document.getElementById("exp-date");
const expMonth = document.getElementById("exp-month");
expDate.value = todayDate();
expMonth.value = todayDate().slice(0, 7);
expMonth.onchange = renderExpenses;

function deleteExpense(id) {
  expenses = expenses.filter((item) => item.id !== id);
  renderExpenses();
}

function renderExpenses() {
  const month = expMonth.value || todayDate().slice(0, 7);
  const monthly = expenses
    .filter((item) => item.date.startsWith(month))
    .sort((a, b) => b.date.localeCompare(a.date));

  const total = monthly.reduce((sum, item) => sum + item.amount, 0);
  document.getElementById("exp-total").textContent = " ₹ " + total.toLocaleString("en-IN");

  // Category breakdown
  const breakdown = document.getElementById("exp-breakdown");
  if (monthly.length === 0) {
    breakdown.innerHTML = `<p class="muted" style="margin-top:10px">Nothing logged for this month yet.</p>`;
  } else {
    const sums = {};
    monthly.forEach((item) => {
      sums[item.category] = (sums[item.category] || 0) + item.amount;
    });
    const sorted = Object.entries(sums).sort((a, b) => b[1] - a[1]);
    breakdown.innerHTML = sorted.map(([cat, amt]) => `
      <div class="break-row">
        <div class="between"><strong>${escapeHTML(cat)}</strong><span> ₹ ${amt.toLocaleString("en-IN")}</span> </div>
        <div class="bar"><div class="bar-fill" style="width: ${(amt / total) * 100}%"></div></div>
      </div>`).join("");
  }

  // Entries list
  const list = document.getElementById("exp-list");
  if (monthly.length === 0) {
    list.innerHTML = `<p class="muted">No entries yet.</p>`;
  } else {
    list.innerHTML = monthly.map((item) => `
      <div class="list-item">
        <div>
          <strong> ₹ ${item.amount.toLocaleString("en-IN")} ${escapeHTML(item.category)}</strong>
          <div class="muted">${item.date}${item.note ? " · " + escapeHTML(item.note) : ""}</div>
        </div>
        <button class="btn sm danger" onclick="deleteExpense(${item.id})">Delete</button>
      </div>`).join("");
  }
}

document.getElementById("expense-form").onsubmit = (e) => {
  e.preventDefault();
  const amountInput = document.getElementById("exp-amount");
  const amount = Number(amountInput.value);
  if (!amount || amount <= 0) return amountInput.focus();

  const date = expDate.value || todayDate();
  const category = document.getElementById("exp-cat").value;
  const note = document.getElementById("exp-note").value.trim();

  expenses.push({ id: makeId(), amount, category, date, note });
  amountInput.value = "";
  document.getElementById("exp-note").value = "";
  expMonth.value = date.slice(0, 7);
  renderExpenses();
};
```[cite: 1, 2]
