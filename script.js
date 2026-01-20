/* ---------------- Sample Data ---------------- */
const students = [
  { id: 'S1001', name: 'Daya Willons', rfid: 'RF1001' },
  { id: 'S1002', name: 'Arjun Seth', rfid: 'RF1002' },
  { id: 'S1003', name: 'Maya Linton', rfid: 'RF1003' },
  { id: 'S1004', name: 'Kanhaiya Sen', rfid: 'RF1004' }
];

const faculty = [
  { id: 'F2001', name: 'Prof. A. Kumar' },
  { id: 'F2002', name: 'Dr. N. Verma' }
];

const classes = [
  { id: 'C1', title: 'Database Systems', day: 1, start: '09:00', end: '10:30', room: 'R101', instructor: 'Prof. A. Kumar' },
  { id: 'C2', title: 'Software Engineering', day: 1, start: '11:00', end: '12:30', room: 'R102', instructor: 'Dr. N. Verma' },
  { id: 'C3', title: 'Computer Networks', day: 2, start: '10:00', end: '11:30', room: 'Lab A', instructor: 'Prof. A. Kumar' },
  { id: 'C4', title: 'AI Foundations', day: 4, start: '14:00', end: '15:30', room: 'R103', instructor: 'Dr. N. Verma' }
];

const facilities = [
  { id: 'R101', name: 'Lecture Room 101', capacity: 60 },
  { id: 'R102', name: 'Lecture Room 102', capacity: 50 },
  { id: 'LabA', name: 'Computer Lab A', capacity: 30 },
  { id: 'Aud', name: 'Auditorium', capacity: 200 }
];

const campusSpaces = [
  { name: 'Library West', vibe: 'Quiet', occupancy: 0.42 },
  { name: 'Innovation Hub', vibe: 'Active', occupancy: 0.68 },
  { name: 'Student Center', vibe: 'Social', occupancy: 0.74 },
  { name: 'Research Commons', vibe: 'Focused', occupancy: 0.36 }
];

const shuttleRoutes = [
  { route: 'North Loop', nextMins: 6, status: 'On time' },
  { route: 'South Loop', nextMins: 3, status: 'Arriving' },
  { route: 'City Connector', nextMins: 12, status: 'On time' }
];

const pulseAlerts = [
  'Lab A HVAC check scheduled at 3:30 PM',
  'Auditorium lighting set to energy saver mode',
  'Library West reaching optimal quiet capacity',
  'South Gate shuttle delay cleared'
];

let bookings = [
  { facility: 'R101', date: todayPlusDays(1), start: '09:00', end: '11:00', requester: 'Prof. A. Kumar' }
];

let attendanceRecords = [];
let focusMode = false;
let lastOccupancy = null;

const weekdayLabels = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

/* ---------------- Utilities ---------------- */
function todayPlusDays(n = 0) {
  const d = new Date();
  d.setDate(d.getDate() + n);
  return d.toISOString().slice(0, 10);
}

function timeToMinutes(t) {
  const [hh, mm] = t.split(':').map(Number);
  return hh * 60 + mm;
}

function minutesToTime(m) {
  const hh = Math.floor(m / 60).toString().padStart(2, '0');
  const mm = (m % 60).toString().padStart(2, '0');
  return `${hh}:${mm}`;
}

function overlaps(aStart, aEnd, bStart, bEnd) {
  return Math.max(aStart, bStart) < Math.min(aEnd, bEnd);
}

function clamp(value, min, max) {
  return Math.min(Math.max(value, min), max);
}

/* ---------------- UI: Navigation & initial setup ---------------- */
document.addEventListener('DOMContentLoaded', () => {
  document.querySelectorAll('.nav-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.nav-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      showScreen(btn.dataset.screen);
    });
  });

  document.getElementById('role').addEventListener('change', () => {
    renderSchedule();
    updateBrief();
  });

  document.getElementById('week-start').value = todayPlusDays(0);
  document.getElementById('refresh-schedule').addEventListener('click', renderSchedule);

  document.getElementById('generate-brief').addEventListener('click', updateBrief);
  document.getElementById('toggle-focus').addEventListener('click', toggleFocusMode);

  populateClassSelect();
  document.getElementById('auto-mark').addEventListener('click', autoMarkAttendance);
  document.getElementById('save-attendance').addEventListener('click', saveAttendance);

  populateFacilities();
  renderBookings();
  document.getElementById('booking-form').addEventListener('submit', handleBooking);
  document.getElementById('clear-booking').addEventListener('click', () => {
    document.getElementById('booking-form').reset();
    updateFacilityCapacity();
    updateBookingSuggestion();
  });
  document.getElementById('facility').addEventListener('change', () => {
    updateFacilityCapacity();
    updateBookingSuggestion();
  });
  ['booking-date', 'start-time', 'end-time'].forEach(id => {
    document.getElementById(id).addEventListener('input', updateBookingSuggestion);
  });

  renderSchedule();
  showScreen('schedule');
  renderAdmin();
  updateClock();
  updatePulse();
  updateBrief();
  renderPulse();

  setInterval(updateClock, 30000);
  setInterval(updatePulse, 8000);
});

/* ---------------- Screen helpers ---------------- */
function showScreen(name) {
  document.querySelectorAll('.screen').forEach(screen => {
    screen.classList.add('hidden');
    screen.classList.remove('active');
  });
  const target = document.getElementById('screen-' + name);
  target.classList.remove('hidden');
  requestAnimationFrame(() => target.classList.add('active'));
}

/* ---------------- Schedule Screen ---------------- */
function renderSchedule() {
  const timetable = document.getElementById('timetable');
  timetable.innerHTML = '';

  const times = ['08:00', '09:00', '10:00', '11:00', '12:00', '13:00', '14:00', '15:00', '16:00'];
  timetable.appendChild(el('div', { class: 'time-col' }, 'Time'));
  ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'].forEach(day => {
    timetable.appendChild(el('div', { class: 'day-col day-header' }, day));
  });

  times.forEach(t => {
    timetable.appendChild(el('div', { class: 'time-col' }, t));
    for (let d = 1; d <= 5; d++) {
      const cell = el('div', { class: 'day-col', 'data-day': d, 'data-time': t });
      const matched = classes.filter(c => c.day === d && timeToMinutes(c.start) <= timeToMinutes(t) && timeToMinutes(c.end) > timeToMinutes(t));
      matched.forEach(m => {
        const slot = el('div', { class: 'slot' }, `${m.title} - ${m.room} (${m.start}-${m.end})`);
        cell.appendChild(slot);
      });
      if (matched.length === 0) {
        cell.classList.add('free-slot');
      }
      timetable.appendChild(cell);
    }
  });
}

/* ---------------- Attendance Screen ---------------- */
function populateClassSelect() {
  const sel = document.getElementById('class-select');
  sel.innerHTML = '';
  classes.forEach(c => {
    const opt = document.createElement('option');
    opt.value = c.id;
    opt.textContent = `${c.title} - ${c.room} (${c.start})`;
    sel.appendChild(opt);
  });
  sel.addEventListener('change', renderAttendanceList);
  renderAttendanceList();
}

function renderAttendanceList() {
  const list = document.getElementById('attendance-list');
  list.innerHTML = '';

  students.forEach(s => {
    const row = el('div', { class: 'student-row', 'data-student': s.id },
      el('div', {}, el('div', { class: 'student-name' }, s.name), el('div', { class: 'muted small' }, s.id)),
      el('div', {},
        el('button', { class: 'present-btn', role: 'switch', 'aria-pressed': 'false' }, 'Mark Present')
      )
    );
    list.appendChild(row);
  });

  list.querySelectorAll('.present-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      const row = e.target.closest('.student-row');
      row.classList.toggle('present');
      const isActive = row.classList.contains('present');
      e.target.classList.toggle('active', isActive);
      e.target.setAttribute('aria-pressed', isActive);
      e.target.textContent = isActive ? 'Present' : 'Mark Present';
      updateAttendanceSummary();
    });
  });

  updateAttendanceSummary();
}

function updateAttendanceSummary() {
  const rows = document.querySelectorAll('.student-row');
  const present = [...rows].filter(row => row.classList.contains('present')).length;
  const total = rows.length;
  const absent = total - present;
  const rate = total > 0 ? Math.round((present / total) * 100) : 0;

  document.getElementById('attendance-present').textContent = present;
  document.getElementById('attendance-absent').textContent = absent;
  document.getElementById('attendance-rate').textContent = rate + '%';
}

function autoMarkAttendance() {
  document.querySelectorAll('.student-row .present-btn').forEach(btn => {
    const shouldBePresent = Math.random() > 0.4;
    btn.classList.toggle('active', shouldBePresent);
    btn.textContent = shouldBePresent ? 'Present' : 'Mark Present';
    btn.setAttribute('aria-pressed', shouldBePresent);
    btn.closest('.student-row').classList.toggle('present', shouldBePresent);
  });
  updateAttendanceSummary();
  showMessage('Auto-mark applied (simulation)', 'success', 'attendance-message');
}

function saveAttendance() {
  const classId = document.getElementById('class-select').value;
  const date = new Date().toISOString().slice(0, 10);
  const records = [];
  document.querySelectorAll('.student-row').forEach(row => {
    const id = row.getAttribute('data-student');
    const status = row.classList.contains('present') ? 'Present' : 'Absent';
    records.push({ studentId: id, status });
  });
  attendanceRecords.push({ classId, date, records });
  showMessage('Attendance saved for ' + date, 'success', 'attendance-message');
  renderAdmin();
}

/* ---------------- Booking Screen ---------------- */
function populateFacilities() {
  const sel = document.getElementById('facility');
  sel.innerHTML = '';
  facilities.forEach(f => {
    const opt = document.createElement('option');
    opt.value = f.id;
    opt.textContent = `${f.name} (${f.id})`;
    sel.appendChild(opt);
  });
  updateFacilityCapacity();
}

function updateFacilityCapacity() {
  const facilityId = document.getElementById('facility').value;
  const facility = facilities.find(f => f.id === facilityId);
  const capacityText = facility ? `Capacity: ${facility.capacity}` : 'Capacity: --';
  document.getElementById('facility-capacity').textContent = capacityText;
}

function renderBookings() {
  const tbody = document.querySelector('#bookings-table tbody');
  tbody.innerHTML = '';
  bookings.forEach(b => {
    const tr = document.createElement('tr');
    tr.innerHTML = `<td>${getFacilityName(b.facility)}</td><td>${b.date}</td><td>${b.start}</td><td>${b.end}</td><td>${b.requester}</td>`;
    tbody.appendChild(tr);
  });

  const adminTbody = document.querySelector('#admin-bookings-table tbody');
  adminTbody.innerHTML = '';
  bookings.slice(-6).reverse().forEach(b => {
    const tr = document.createElement('tr');
    tr.innerHTML = `<td>${getFacilityName(b.facility)}</td><td>${b.date}</td><td>${b.start} - ${b.end}</td><td>${b.requester}</td>`;
    adminTbody.appendChild(tr);
  });

  updateBrief();
  renderAdmin();
}

function getFacilityName(id) {
  const f = facilities.find(x => x.id === id);
  return f ? f.name : id;
}

function handleBooking(e) {
  e.preventDefault();
  const facilityId = document.getElementById('facility').value;
  const date = document.getElementById('booking-date').value;
  const start = document.getElementById('start-time').value;
  const end = document.getElementById('end-time').value;
  const requester = document.getElementById('requester').value.trim();

  if (!date || !start || !end || !requester) {
    showMessage('Please fill all fields', 'danger', 'booking-message');
    updateBookingSuggestion();
    return;
  }

  const s = timeToMinutes(start);
  const en = timeToMinutes(end);
  if (s >= en) {
    showMessage('End time must be after start time', 'danger', 'booking-message');
    updateBookingSuggestion();
    return;
  }

  const conflicts = bookings.filter(b => b.facility === facilityId && b.date === date && overlaps(timeToMinutes(b.start), timeToMinutes(b.end), s, en));
  if (conflicts.length > 0) {
    const alternatives = findAvailableFacilities(date, start, end, facilityId);
    const suggestion = alternatives.length > 0
      ? `Try ${alternatives[0].name} instead.`
      : 'No alternate spaces are free for that time.';
    showMessage(`Conflict: ${conflicts.length} booking(s) already exist. ${suggestion}`, 'danger', 'booking-message');
    document.getElementById('booking-suggestion').textContent = suggestion;
    return;
  }

  bookings.push({ facility: facilityId, date, start, end, requester });
  document.getElementById('booking-form').reset();
  updateFacilityCapacity();
  updateBookingSuggestion();
  showMessage('Booking confirmed', 'success', 'booking-message');
  renderBookings();
}

function updateBookingSuggestion() {
  const facilityId = document.getElementById('facility').value;
  const date = document.getElementById('booking-date').value;
  const start = document.getElementById('start-time').value;
  const end = document.getElementById('end-time').value;
  const suggestionEl = document.getElementById('booking-suggestion');

  if (!facilityId || !date || !start || !end) {
    suggestionEl.textContent = 'Select a facility and time to see recommendations.';
    return;
  }

  const s = timeToMinutes(start);
  const en = timeToMinutes(end);
  if (s >= en) {
    suggestionEl.textContent = 'Choose a valid time window to see options.';
    return;
  }

  const conflicts = bookings.filter(b => b.facility === facilityId && b.date === date && overlaps(timeToMinutes(b.start), timeToMinutes(b.end), s, en));
  if (conflicts.length > 0) {
    const alternatives = findAvailableFacilities(date, start, end, facilityId);
    suggestionEl.textContent = alternatives.length > 0
      ? `This slot is busy. Consider ${alternatives[0].name} (${alternatives[0].id}).`
      : 'This slot is busy across nearby spaces.';
    return;
  }

  suggestionEl.textContent = 'Space looks clear. Recommend a 10 minute setup buffer before start.';
}

function findAvailableFacilities(date, start, end, excludeId) {
  const s = timeToMinutes(start);
  const en = timeToMinutes(end);
  return facilities.filter(f => f.id !== excludeId && !bookings.some(b => b.facility === f.id && b.date === date && overlaps(timeToMinutes(b.start), timeToMinutes(b.end), s, en)));
}

function showMessage(msg, type = 'info', containerId = 'booking-message') {
  const messageEl = document.getElementById(containerId);
  messageEl.textContent = msg;
  messageEl.className = 'message';
  messageEl.classList.add(type);
  setTimeout(() => {
    if (messageEl.textContent === msg) {
      messageEl.textContent = '';
      messageEl.className = 'message';
    }
  }, 4000);
}

/* ---------------- Campus Pulse ---------------- */
function updatePulse() {
  const occupancy = clamp(Math.round(62 + Math.random() * 25), 40, 95);
  const energy = clamp(Math.round(48 + Math.random() * 35), 35, 95);
  const air = clamp(Math.round(70 + Math.random() * 20), 55, 95);

  const trend = lastOccupancy === null ? 'Stable' : occupancy > lastOccupancy ? 'Rising' : occupancy < lastOccupancy ? 'Cooling' : 'Stable';
  lastOccupancy = occupancy;

  campusSpaces.forEach(space => {
    const delta = (Math.random() - 0.5) * 0.08;
    space.occupancy = clamp(space.occupancy + delta, 0.2, 0.95);
  });

  shuttleRoutes.forEach(route => {
    const delta = Math.round((Math.random() - 0.5) * 4);
    route.nextMins = clamp(route.nextMins + delta, 2, 15);
    route.status = route.nextMins <= 4 ? 'Arriving' : 'On time';
  });

  document.getElementById('stat-occupancy').textContent = occupancy;
  document.getElementById('stat-occupancy-trend').textContent = trend;
  document.getElementById('campus-status').textContent = `Campus: Open | ${occupancy}% full`;

  document.getElementById('pulse-energy').textContent = energy + '%';
  document.getElementById('pulse-air').textContent = air + '%';
  document.getElementById('pulse-energy-bar').style.width = energy + '%';
  document.getElementById('pulse-air-bar').style.width = air + '%';

  const mode = occupancy >= 85 ? 'Peak Flow' : occupancy >= 70 ? 'Busy' : 'Normal';
  document.getElementById('pulse-mode').textContent = 'Mode: ' + mode;
  document.getElementById('pulse-updated').textContent = 'Updated: ' + new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

  renderPulse();
}

function renderPulse() {
  const alertList = document.getElementById('pulse-alerts');
  alertList.innerHTML = '';
  pulseAlerts.forEach(alert => {
    const item = document.createElement('li');
    item.textContent = alert;
    alertList.appendChild(item);
  });

  const shuttleContainer = document.getElementById('pulse-shuttles');
  shuttleContainer.innerHTML = '';
  shuttleRoutes.forEach(route => {
    const row = document.createElement('div');
    row.className = 'pulse-item';
    row.innerHTML = `<div>${route.route}</div><span>${route.nextMins} min - ${route.status}</span>`;
    shuttleContainer.appendChild(row);
  });

  const spaceContainer = document.getElementById('pulse-spaces');
  spaceContainer.innerHTML = '';
  [...campusSpaces]
    .sort((a, b) => b.occupancy - a.occupancy)
    .forEach(space => {
      const row = document.createElement('div');
      row.className = 'pulse-item';
      row.innerHTML = `<div>${space.name} (${space.vibe})</div><span>${Math.round(space.occupancy * 100)}%</span>`;
      spaceContainer.appendChild(row);
    });
}

/* ---------------- Overview Brief ---------------- */
function updateBrief() {
  const role = document.getElementById('role').value;
  const now = new Date();
  const greeting = now.getHours() < 12 ? 'Good morning' : now.getHours() < 18 ? 'Good afternoon' : 'Good evening';
  const roleLabel = role.charAt(0).toUpperCase() + role.slice(1);

  document.getElementById('brief-title').textContent = `${greeting}, ${roleLabel}.`;

  const briefCopy = {
    student: 'Stay on track with your next learning block and space availability.',
    faculty: 'Teaching windows are synced with room readiness and attendance.',
    admin: 'Operational priorities are highlighted for quick approvals.'
  };
  document.getElementById('brief-text').textContent = briefCopy[role] || briefCopy.student;

  const nextClass = getNextClass(now);
  const nextLabel = nextClass ? `${nextClass.classInfo.title} at ${nextClass.classInfo.start}` : 'No upcoming classes';
  const nextRoom = nextClass ? `${nextClass.classInfo.room} on ${nextClass.dayLabel}` : 'Schedule cleared';

  document.getElementById('brief-next').textContent = `Next class: ${nextLabel}`;
  document.getElementById('stat-next-class').textContent = nextLabel;
  document.getElementById('stat-next-room').textContent = nextRoom;

  const quietWindow = getLargestGapForDay(now.getDay());
  document.getElementById('brief-quiet').textContent = quietWindow
    ? `Quiet window: ${quietWindow}`
    : 'Quiet window: Not available';

  const space = getRecommendedSpace();
  document.getElementById('brief-space').textContent = `Recommended space: ${space.name}`;

  const pendingRequests = Math.max(1, Math.round(bookings.length * 0.7));
  document.getElementById('stat-requests').textContent = pendingRequests;
  document.getElementById('stat-requests-note').textContent = pendingRequests > 1 ? 'Review approvals' : 'All caught up';

}

function getNextClass(referenceDate) {
  const startDay = referenceDate.getDay();
  const startMinutes = referenceDate.getHours() * 60 + referenceDate.getMinutes();

  for (let offset = 0; offset < 7; offset++) {
    const dayIndex = (startDay + offset) % 7;
    if (dayIndex < 1 || dayIndex > 5) {
      continue;
    }

    const dayClasses = classes
      .filter(c => c.day === dayIndex && (offset > 0 || timeToMinutes(c.start) >= startMinutes))
      .sort((a, b) => timeToMinutes(a.start) - timeToMinutes(b.start));

    if (dayClasses.length > 0) {
      return {
        classInfo: dayClasses[0],
        dayLabel: weekdayLabels[dayIndex]
      };
    }
  }

  return null;
}

function getLargestGapForDay(dayIndex) {
  if (dayIndex < 1 || dayIndex > 5) {
    return null;
  }

  const dayStart = 8 * 60;
  const dayEnd = 17 * 60;
  const dayClasses = classes
    .filter(c => c.day === dayIndex)
    .sort((a, b) => timeToMinutes(a.start) - timeToMinutes(b.start));

  let maxGap = { start: dayStart, end: dayStart, length: 0 };
  let cursor = dayStart;

  dayClasses.forEach(c => {
    const gap = timeToMinutes(c.start) - cursor;
    if (gap > maxGap.length) {
      maxGap = { start: cursor, end: timeToMinutes(c.start), length: gap };
    }
    cursor = Math.max(cursor, timeToMinutes(c.end));
  });

  const endGap = dayEnd - cursor;
  if (endGap > maxGap.length) {
    maxGap = { start: cursor, end: dayEnd, length: endGap };
  }

  if (maxGap.length < 30) {
    return null;
  }

  return `${minutesToTime(maxGap.start)}-${minutesToTime(maxGap.end)}`;
}

function getRecommendedSpace() {
  return [...campusSpaces].sort((a, b) => a.occupancy - b.occupancy)[0];
}

function toggleFocusMode() {
  focusMode = !focusMode;
  document.body.classList.toggle('focus-mode', focusMode);
  document.getElementById('toggle-focus').textContent = `Focus Mode: ${focusMode ? 'On' : 'Off'}`;
}

function updateClock() {
  const now = new Date();
  const time = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  const day = now.toLocaleDateString([], { weekday: 'short', month: 'short', day: 'numeric' });
  document.getElementById('campus-clock').textContent = `${day} ${time}`;
}

/* ---------------- Admin Dashboard ---------------- */
function renderAdmin() {
  document.getElementById('card-students').textContent = students.length;
  document.getElementById('card-classes').textContent = classes.length;
  document.getElementById('card-bookings').textContent = bookings.length;

  let avg = 0;
  if (attendanceRecords.length) {
    let tot = 0;
    let pres = 0;
    attendanceRecords.forEach(ar => {
      ar.records.forEach(r => {
        tot++;
        if (r.status === 'Present') pres++;
      });
    });
    avg = tot > 0 ? Math.round((pres / tot) * 100) : 0;
  }
  document.getElementById('card-attendance').textContent = avg + '%';
}

function el(tag, attrs = {}, content = null) {
  const element = document.createElement(tag);
  for (const k in attrs) {
    element.setAttribute(k, attrs[k]);
  }
  if (content !== null) {
    if (typeof content === 'string') element.textContent = content;
    else element.appendChild(content);
  }
  return element;
}
