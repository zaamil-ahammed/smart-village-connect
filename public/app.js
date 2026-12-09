/* ============================================================
   SMART VILLAGE CONNECT - Application Logic (Phase 2)
   Shared across all pages. Data lives in browser localStorage.
   ============================================================ */

// ------------------------------------------------------------------
// STORAGE KEYS
// ------------------------------------------------------------------
const STORAGE = {
  VILLAGES: 'svc_villages',
  ISSUES:   'svc_issues',
  DONORS:   'svc_donors',
  JOBS:     'svc_jobs'
};

// ------------------------------------------------------------------
// STORAGE HELPERS
// ------------------------------------------------------------------
function getStore(key) {
  const raw = localStorage.getItem(key);
  return raw ? JSON.parse(raw) : [];
}

function setStore(key, items) {
  localStorage.setItem(key, JSON.stringify(items));
}

function slugify(value) {
  return String(value || '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-');
}

function statusClassName(status) {
  if (status === 'In Progress') return 'status-inprogress';
  if (status === 'Resolved') return 'status-resolved';
  return 'status-submitted';
}

// ------------------------------------------------------------------
// SAMPLE DATA
// ------------------------------------------------------------------
function loadSampleData() {
  if (localStorage.getItem(STORAGE.VILLAGES)) return;

  const villages = [
    { id: 'v1', name: 'Green Valley', slug: 'green-valley', district: 'Ernakulam', description: 'A quiet village known for paddy fields and coir making.', createdAt: new Date().toISOString() },
    { id: 'v2', name: 'Hillside', slug: 'hillside', district: 'Idukki', description: 'Hilly village with spice plantations and a beautiful waterfall.', createdAt: new Date().toISOString() },
    { id: 'v3', name: 'Riverbank', slug: 'riverbank', district: 'Thrissur', description: 'Located by the river, famous for its annual boat race.', createdAt: new Date().toISOString() }
  ];
  setStore(STORAGE.VILLAGES, villages);

  const issues = [
    { id: 'i1', villageId: 'v1', villageName: 'Green Valley', name: 'Ravi Kumar', type: 'Road', description: 'Pothole near the main temple junction.', status: 'Submitted', createdAt: new Date().toISOString() },
    { id: 'i2', villageId: 'v2', villageName: 'Hillside', name: 'Suma', type: 'Water', description: 'No water supply for two days in Ward 3.', status: 'In Progress', createdAt: new Date().toISOString() },
    { id: 'i3', villageId: 'v3', villageName: 'Riverbank', name: 'Arjun', type: 'Light', description: 'Streetlight not working near the bus stop.', status: 'Resolved', createdAt: new Date().toISOString() }
  ];
  setStore(STORAGE.ISSUES, issues);

  const donors = [
    { id: 'd1', villageId: 'v1', villageName: 'Green Valley', name: 'Anjali Menon', group: 'O+', phone: '9876543210', consent: true, available: true, createdAt: new Date().toISOString() },
    { id: 'd2', villageId: 'v1', villageName: 'Green Valley', name: 'Rohit Nair', group: 'A+', phone: '9123456789', consent: true, available: true, createdAt: new Date().toISOString() },
    { id: 'd3', villageId: 'v2', villageName: 'Hillside', name: 'Meera', group: 'B-', phone: '9988776655', consent: true, available: false, createdAt: new Date().toISOString() }
  ];
  setStore(STORAGE.DONORS, donors);

  const jobs = [
    { id: 'j1', villageId: 'v1', villageName: 'Green Valley', title: 'Electrician', employer: 'Village Panchayat', closingDate: '2026-12-20', createdAt: new Date().toISOString() },
    { id: 'j2', villageId: 'v2', villageName: 'Hillside', title: 'Teaching Assistant', employer: 'Government LP School', closingDate: '2026-12-15', createdAt: new Date().toISOString() }
  ];
  setStore(STORAGE.JOBS, jobs);
}

// ------------------------------------------------------------------
// HOME DASHBOARD STATS (Real LocalStorage Counts)
// ------------------------------------------------------------------
function renderDashboardStats() {
  const vEl = document.getElementById('stat-villages');
  const iEl = document.getElementById('stat-issues');
  const dEl = document.getElementById('stat-donors');
  const jEl = document.getElementById('stat-jobs');
  if (!vEl && !iEl && !dEl && !jEl) return;

  const villages = getStore(STORAGE.VILLAGES);
  const issues = getStore(STORAGE.ISSUES);
  const donors = getStore(STORAGE.DONORS).filter(d => d.available && d.consent);
  const jobs = getStore(STORAGE.JOBS);

  if (vEl) vEl.textContent = String(villages.length);
  if (iEl) iEl.textContent = String(issues.filter(i => i.status !== 'Resolved').length);
  if (dEl) dEl.textContent = String(donors.length);
  if (jEl) jEl.textContent = String(jobs.length);
}

// ------------------------------------------------------------------
// VILLAGE DIRECTORY
// ------------------------------------------------------------------
function renderDirectory() {
  const container = document.getElementById('directory-list');
  if (!container) return;

  const search = document.getElementById('dir-search') ? document.getElementById('dir-search').value.toLowerCase().trim() : '';
  const villages = getStore(STORAGE.VILLAGES);

  const filtered = villages.filter(v =>
    v.name.toLowerCase().includes(search) ||
    v.district.toLowerCase().includes(search)
  );

  const countEl = document.getElementById('dir-count');
  if (countEl) {
    countEl.textContent = `${filtered.length} ${filtered.length === 1 ? 'village' : 'villages'}`;
  }

  if (filtered.length === 0) {
    container.innerHTML = '<div class="empty">No matching villages found. Try clearing your search filter.</div>';
    return;
  }

  container.innerHTML = filtered.map(v => `
    <article class="entity-card">
      <div class="entity-title">${escapeHtml(v.name)}</div>
      <div class="entity-meta">
        <span>${escapeHtml(v.district)} District</span>
        <span aria-hidden="true">&middot;</span>
        <span>/village/${escapeHtml(v.slug || slugify(v.name))}</span>
      </div>
      <p class="entity-body">${escapeHtml(v.description || 'No description yet.')}</p>
    </article>
  `).join('');
}

// ------------------------------------------------------------------
// VILLAGE SELECT DROPDOWNS
// ------------------------------------------------------------------
function populateVillageSelects() {
  const villages = getStore(STORAGE.VILLAGES);
  const selects = document.querySelectorAll('select[id$="-village"], select[id$="village"]');
  selects.forEach(select => {
    const currentValue = select.value;
    const isFilter = select.id === 'blood-village';
    select.innerHTML = `<option value="">${isFilter ? 'All villages' : 'Select a village'}</option>`;
    villages.forEach(v => {
      select.innerHTML += `<option value="${v.id}">${escapeHtml(v.name)} (${escapeHtml(v.district)})</option>`;
    });
    if (currentValue) select.value = currentValue;
    if (select.id === 'job-village' && typeof isVillageAdmin === 'function' && isVillageAdmin()) {
      const u = typeof getUser === 'function' ? getUser() : null;
      if (u && u.villageId) {
        select.value = u.villageId;
        select.disabled = true;
      }
    }
  });
}

// ------------------------------------------------------------------
// ISSUES
// ------------------------------------------------------------------
function submitIssue(event) {
  event.preventDefault();
  if (!isLoggedIn()) {
    showToast('Please sign in to submit an issue.');
    window.location.href = 'login.html';
    return;
  }

  const villageId = document.getElementById('issue-village') ? document.getElementById('issue-village').value : '';
  const name = document.getElementById('issue-name') ? document.getElementById('issue-name').value.trim() : '';
  const type = document.getElementById('issue-type') ? document.getElementById('issue-type').value : 'Road';
  const desc = document.getElementById('issue-desc') ? document.getElementById('issue-desc').value.trim() : '';

  if (!villageId) { showToast('Please select a village.'); return; }
  if (!desc) { showToast('Please describe the issue.'); return; }

  const village = getStore(STORAGE.VILLAGES).find(v => v.id === villageId);
  const user = getUser();

  const issue = {
    id: 'i' + Date.now(),
    villageId,
    villageName: village ? village.name : '',
    name: name || user?.name || 'Anonymous',
    reporterEmail: user?.email || '',
    type,
    description: desc,
    status: 'Submitted',
    createdAt: new Date().toISOString()
  };

  const issues = getStore(STORAGE.ISSUES);
  issues.unshift(issue);
  setStore(STORAGE.ISSUES, issues);

  const form = document.getElementById('issue-form');
  if (form) form.reset();

  const result = document.getElementById('issue-result');
  if (result) result.textContent = 'Report submitted. Your village administrator will review it.';
  showToast('Issue reported');
  renderMyIssues();
}

function renderMyIssues() {
  const container = document.getElementById('my-issues');
  if (!container) return;

  const user = typeof getUser === 'function' ? getUser() : null;
  const allIssues = getStore(STORAGE.ISSUES);
  const issues = (user && !isPlatformAdmin() && !isVillageAdmin())
    ? allIssues.filter(i => (i.reporterEmail && i.reporterEmail === user.email) || i.name === user.name)
    : allIssues;
  if (issues.length === 0) {
    container.innerHTML = '<div class="empty">No reports submitted yet.</div>';
    return;
  }

  container.className = 'feed-list';
  container.innerHTML = issues.map(i => `
    <div class="feed-item">
      <div class="feed-item-head">
        <span class="feed-item-title">${escapeHtml(i.villageName)}</span>
        <span class="status-text ${statusClassName(i.status)}">${escapeHtml(i.status)}</span>
      </div>
      <div class="feed-item-meta">
        <span>${escapeHtml(i.type)}</span>
        <span aria-hidden="true">&middot;</span>
        <span>Reported by ${escapeHtml(i.name)}</span>
        <span aria-hidden="true">&middot;</span>
        <span>${new Date(i.createdAt).toLocaleDateString()}</span>
      </div>
      <p class="feed-item-desc">${escapeHtml(i.description)}</p>
    </div>
  `).join('');
}

function renderAdminIssues() {
  const container = document.getElementById('admin-issues');
  if (!container) return;

  const user = typeof getUser === 'function' ? getUser() : null;
  let issues = getStore(STORAGE.ISSUES);
  if (typeof isVillageAdmin === 'function' && isVillageAdmin() && user && user.villageId) {
    issues = issues.filter(i => i.villageId === user.villageId);
  }
  if (issues.length === 0) {
    container.innerHTML = '<div class="empty">No issue reports submitted yet.</div>';
    return;
  }

  container.innerHTML = `
    <table>
      <thead>
        <tr>
          <th>Village</th>
          <th>Reporter</th>
          <th>Category</th>
          <th>Description</th>
          <th>Status</th>
          <th>Update Status</th>
        </tr>
      </thead>
      <tbody>
        ${issues.map(i => `
          <tr>
            <td><strong>${escapeHtml(i.villageName)}</strong></td>
            <td>${escapeHtml(i.name)}</td>
            <td>${escapeHtml(i.type)}</td>
            <td>${escapeHtml(i.description)}</td>
            <td><span class="status-text ${statusClassName(i.status)}">${escapeHtml(i.status)}</span></td>
            <td>
              <select aria-label="Update status for ${escapeHtml(i.villageName)} issue" onchange="updateIssueStatus('${i.id}', this.value)">
                <option value="Submitted" ${i.status === 'Submitted' ? 'selected' : ''}>Submitted</option>
                <option value="In Progress" ${i.status === 'In Progress' ? 'selected' : ''}>In Progress</option>
                <option value="Resolved" ${i.status === 'Resolved' ? 'selected' : ''}>Resolved</option>
              </select>
            </td>
          </tr>
        `).join('')}
      </tbody>
    </table>
  `;
}

function updateIssueStatus(issueId, newStatus) {
  if (!isVillageAdmin() && !isPlatformAdmin()) {
    showToast('Only admins can update issue status.');
    return;
  }

  const user = typeof getUser === 'function' ? getUser() : null;
  const issues = getStore(STORAGE.ISSUES);
  const issue = issues.find(i => i.id === issueId);
  if (issue && isVillageAdmin() && user?.villageId && issue.villageId !== user.villageId) {
    showToast('You can only update issues for your assigned village.');
    return;
  }
  if (issue) {
    issue.status = newStatus;
    setStore(STORAGE.ISSUES, issues);
    renderAdminIssues();
    showToast(`Issue status updated to ${newStatus}`);
  }
}

// ------------------------------------------------------------------
// BLOOD DONORS
// ------------------------------------------------------------------
function renderDonors() {
  const container = document.getElementById('donor-list');
  if (!container) return;

  const villageId = document.getElementById('blood-village') ? document.getElementById('blood-village').value : '';
  const group = document.getElementById('blood-group') ? document.getElementById('blood-group').value : '';

  const donors = getStore(STORAGE.DONORS).filter(d =>
    d.available && d.consent &&
    (!villageId || d.villageId === villageId) &&
    (!group || d.group === group)
  );

  if (donors.length === 0) {
    container.innerHTML = '<div class="empty">No matching donors available for the selected filters.</div>';
    return;
  }

  container.innerHTML = donors.map(d => `
    <article class="entity-card">
      <div class="entity-title">${escapeHtml(d.name)}</div>
      <div class="entity-meta">
        <span class="mono-num" style="font-weight: 600; color: var(--primary-dark);">Group ${escapeHtml(d.group)}</span>
        <span aria-hidden="true">&middot;</span>
        <span>${escapeHtml(d.villageName)}</span>
      </div>
      <p class="entity-body" style="font-size: 0.8125rem; color: var(--text-muted);">
        Available for requests &middot; Phone kept private
      </p>
    </article>
  `).join('');
}

function registerDonor(event) {
  event.preventDefault();
  if (!isLoggedIn()) {
    showToast('Please sign in to register as a donor.');
    window.location.href = 'login.html';
    return;
  }

  const villageId = document.getElementById('donor-village') ? document.getElementById('donor-village').value : '';
  const name = document.getElementById('donor-name') ? document.getElementById('donor-name').value.trim() : '';
  const group = document.getElementById('donor-group') ? document.getElementById('donor-group').value : '';
  const phone = document.getElementById('donor-phone') ? document.getElementById('donor-phone').value.trim() : '';
  const consent = document.getElementById('donor-consent') ? document.getElementById('donor-consent').checked : false;

  if (!villageId) { showToast('Please select a village.'); return; }
  if (!name || !group || !phone) { showToast('Please fill in all fields.'); return; }
  if (!consent) { showToast('Consent is required to register.'); return; }

  const village = getStore(STORAGE.VILLAGES).find(v => v.id === villageId);

  const donor = {
    id: 'd' + Date.now(),
    villageId,
    villageName: village ? village.name : '',
    name,
    group,
    phone,
    consent,
    available: true,
    createdAt: new Date().toISOString()
  };

  const donors = getStore(STORAGE.DONORS);
  donors.unshift(donor);
  setStore(STORAGE.DONORS, donors);

  const form = document.getElementById('donor-form');
  if (form) form.reset();

  const result = document.getElementById('donor-result');
  if (result) result.textContent = 'Thank you. You are registered in the voluntary donor network.';
  renderDonors();
  showToast('Donor registered');
}

// ------------------------------------------------------------------
// JOBS
// ------------------------------------------------------------------
function renderJobs() {
  const container = document.getElementById('jobs-list');
  if (!container) return;

  const jobs = getStore(STORAGE.JOBS);
  if (jobs.length === 0) {
    container.innerHTML = '<div class="empty">No job vacancies posted yet.</div>';
    return;
  }

  container.className = 'feed-list';
  container.innerHTML = jobs.map(j => `
    <div class="feed-item">
      <div class="feed-item-head">
        <span class="feed-item-title">${escapeHtml(j.title)}</span>
        <span class="mono-num" style="font-size: 0.8125rem; color: var(--text-muted);">Closes ${new Date(j.closingDate).toLocaleDateString()}</span>
      </div>
      <div class="feed-item-meta">
        <span>${escapeHtml(j.employer)}</span>
        <span aria-hidden="true">&middot;</span>
        <span>${escapeHtml(j.villageName)}</span>
      </div>
    </div>
  `).join('');
}

function postJob(event) {
  event.preventDefault();
  if (!isVillageAdmin() && !isPlatformAdmin()) {
    showToast('Only village admins and platform admins can post jobs.');
    return;
  }

  const villageId = document.getElementById('job-village') ? document.getElementById('job-village').value : '';
  const title = document.getElementById('job-title') ? document.getElementById('job-title').value.trim() : '';
  const employer = document.getElementById('job-employer') ? document.getElementById('job-employer').value.trim() : '';
  const closingDate = document.getElementById('job-date') ? document.getElementById('job-date').value : '';

  const user = typeof getUser === 'function' ? getUser() : null;
  if (isVillageAdmin() && user?.villageId && villageId !== user.villageId) {
    showToast('Village admins can only post jobs for their own village.');
    return;
  }
  if (!villageId || !title || !employer || !closingDate) {
    showToast('Please fill in all fields.');
    return;
  }

  const village = getStore(STORAGE.VILLAGES).find(v => v.id === villageId);

  const job = {
    id: 'j' + Date.now(),
    villageId,
    villageName: village ? village.name : '',
    title,
    employer,
    closingDate,
    createdAt: new Date().toISOString()
  };

  const jobs = getStore(STORAGE.JOBS);
  jobs.unshift(job);
  setStore(STORAGE.JOBS, jobs);

  const form = document.getElementById('job-form');
  if (form) form.reset();

  const result = document.getElementById('job-result');
  if (result) result.textContent = 'Job vacancy posted successfully.';
  renderJobs();
  showToast('Job posted');
}

// ------------------------------------------------------------------
// ADMIN: CREATE VILLAGE & LISTS
// ------------------------------------------------------------------
function createVillage(event) {
  event.preventDefault();
  if (!isPlatformAdmin()) {
    showToast('Only Platform Admins can create villages.');
    return;
  }

  const name = document.getElementById('village-name') ? document.getElementById('village-name').value.trim() : '';
  const slugInput = document.getElementById('village-slug') ? document.getElementById('village-slug').value.trim() : '';
  const slug = slugify(slugInput || name);
  const district = document.getElementById('village-district') ? document.getElementById('village-district').value.trim() : '';
  const desc = document.getElementById('village-desc') ? document.getElementById('village-desc').value.trim() : '';

  if (!name || !district || !slug) {
    showToast('Please enter village name, URL slug, and district.');
    return;
  }

  const villages = getStore(STORAGE.VILLAGES);
  if (villages.some(v => (v.slug || slugify(v.name)) === slug)) {
    showToast(`Slug "${slug}" already exists. Choose a unique slug.`);
    return;
  }

  const village = {
    id: 'v' + Date.now(),
    name,
    slug,
    district,
    description: desc,
    createdAt: new Date().toISOString()
  };

  villages.push(village);
  setStore(STORAGE.VILLAGES, villages);

  const form = document.getElementById('village-form');
  if (form) form.reset();

  const result = document.getElementById('village-result');
  if (result) result.textContent = `Village "${name}" created.`;
  renderVillageList();
  populateVillageSelects();
  renderDirectory();
  showToast('Village created');
}

function renderVillageList() {
  const container = document.getElementById('village-list');
  if (!container) return;

  const villages = getStore(STORAGE.VILLAGES);
  if (villages.length === 0) {
    container.innerHTML = '<div class="empty">No villages registered yet.</div>';
    return;
  }

  container.innerHTML = `
    <table>
      <thead>
        <tr>
          <th>Village</th>
          <th>URL Slug</th>
          <th>District</th>
          <th>Description</th>
        </tr>
      </thead>
      <tbody>
        ${villages.map(v => `
          <tr>
            <td><strong>${escapeHtml(v.name)}</strong></td>
            <td><code>/village/${escapeHtml(v.slug || slugify(v.name))}</code></td>
            <td>${escapeHtml(v.district)}</td>
            <td style="color: var(--text-secondary);">${escapeHtml(v.description || '—')}</td>
          </tr>
        `).join('')}
      </tbody>
    </table>
  `;
}

// ------------------------------------------------------------------
// SECURITY HELPER
// ------------------------------------------------------------------
function escapeHtml(text) {
  if (text == null) return '';
  return String(text)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

// ------------------------------------------------------------------
// INIT
// ------------------------------------------------------------------
document.addEventListener('DOMContentLoaded', () => {
  loadSampleData();
  populateVillageSelects();
  renderDashboardStats();

  const dirSearch = document.getElementById('dir-search');
  if (dirSearch) {
    dirSearch.addEventListener('input', renderDirectory);
  }

  const bloodVillage = document.getElementById('blood-village');
  const bloodGroup = document.getElementById('blood-group');
  if (bloodVillage) bloodVillage.addEventListener('change', renderDonors);
  if (bloodGroup) bloodGroup.addEventListener('change', renderDonors);

  const villageNameInput = document.getElementById('village-name');
  const villageSlugInput = document.getElementById('village-slug');
  if (villageNameInput && villageSlugInput) {
    let slugManuallyEdited = false;
    villageSlugInput.addEventListener('input', () => {
      slugManuallyEdited = villageSlugInput.value.trim().length > 0;
    });
    villageNameInput.addEventListener('input', () => {
      if (!slugManuallyEdited) {
        villageSlugInput.value = slugify(villageNameInput.value);
      }
    });
  }
});

window.getStore = getStore;
window.setStore = setStore;
window.loadSampleData = loadSampleData;
window.renderDashboardStats = renderDashboardStats;
window.renderDirectory = renderDirectory;
window.populateVillageSelects = populateVillageSelects;
window.submitIssue = submitIssue;
window.renderMyIssues = renderMyIssues;
window.renderAdminIssues = renderAdminIssues;
window.updateIssueStatus = updateIssueStatus;
window.renderDonors = renderDonors;
window.registerDonor = registerDonor;
window.renderJobs = renderJobs;
window.postJob = postJob;
window.createVillage = createVillage;
window.renderVillageList = renderVillageList;
window.escapeHtml = escapeHtml;
