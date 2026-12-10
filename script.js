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