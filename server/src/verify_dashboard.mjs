import { MongoMemoryServer } from 'mongodb-memory-server';
import { spawn } from 'child_process';
import { resolve } from 'path';

const SERVER_DIR = resolve('C:\\Users\\iampr\\OneDrive\\Desktop\\TaskFlow\\server');
const JWT_SECRET = '01234567890123456789012345678901';

let child;
let mongoServer;

const base = 'http://localhost:5000';

const fetchJson = async (path, opts = {}) => {
  const res = await fetch(`${base}${path}`, {
    ...opts,
    headers: { 'Content-Type': 'application/json', ...opts.headers },
  });
  let body;
  try {
    body = await res.json();
  } catch {
    body = null;
  }
  return { status: res.status, body };
};

const waitForMongo = async () => {
  for (let i = 0; i < 50; i++) {
    try {
      const r = await fetchJson('/health/mongo');
      if (r.status === 200 && r.body.database === 'connected') return;
    } catch {}
    await new Promise((r) => setTimeout(r, 500));
  }
  throw new Error('MongoDB did not connect');
};

const assert = (cond, msg) => {
  if (!cond) {
    console.error(`FAIL: ${msg}`);
    process.exitCode = 1;
  } else {
    console.log(`PASS: ${msg}`);
  }
};

const iso = (offsetDays) => new Date(Date.now() + offsetDays * 24 * 60 * 60 * 1000).toISOString();

(async () => {
  try {
    mongoServer = await MongoMemoryServer.create();
    const uri = mongoServer.getUri();

    child = spawn(
      'node',
      ['src/server.js'],
      {
        cwd: SERVER_DIR,
        env: { ...process.env, PORT: '5000', MONGODB_URI: uri, JWT_SECRET, CLIENT_URL: 'http://localhost:5173', NODE_ENV: 'development' },
        stdio: ['ignore', 'pipe', 'pipe'],
      }
    );

    child.stdout.on('data', (d) => process.stdout.write(`[server] ${d}`));
    child.stderr.on('data', (d) => process.stderr.write(`[server] ${d}`));

    await waitForMongo();
    console.log('Server + MongoDB ready');

    // 1. Register + login (owner)
    let r = await fetchJson('/api/v1/auth/register', { method: 'POST', body: JSON.stringify({ email: 'owner@example.com', password: 'SecurePass123' }) });
    assert(r.status === 201, 'owner registers');
    r = await fetchJson('/api/v1/auth/login', { method: 'POST', body: JSON.stringify({ email: 'owner@example.com', password: 'SecurePass123' }) });
    assert(r.status === 200 && r.body.data.accessToken, 'owner logs in');
    const ownerToken = r.body.data.accessToken;

    // member user (needed for member workflows)
    r = await fetchJson('/api/v1/auth/register', { method: 'POST', body: JSON.stringify({ email: 'member@example.com', password: 'SecurePass123' }) });
    r = await fetchJson('/api/v1/auth/login', { method: 'POST', body: JSON.stringify({ email: 'member@example.com', password: 'SecurePass123' }) });
    const memberToken = r.body.data.accessToken;
    const me = await fetchJson('/api/v1/auth/me', { headers: { Authorization: `Bearer ${memberToken}` } });
    const memberId = me.body.data.user.id;

    // 2. Create a project
    r = await fetchJson('/api/v1/projects', { method: 'POST', headers: { Authorization: `Bearer ${ownerToken}` }, body: JSON.stringify({ name: 'Dashboard Project', description: 'stats project' }) });
    assert(r.status === 201, 'project created');
    const projectId = r.body.data.project.id;

    // 3. Add project member
    r = await fetchJson(`/api/v1/projects/${projectId}/members`, { method: 'POST', headers: { Authorization: `Bearer ${ownerToken}` }, body: JSON.stringify({ userId: memberId }) });
    assert(r.status === 200, 'member added');

    // 4. Create tasks with mixed statuses/due dates
    const tasks = [
      { title: 'Done Task', status: 'Done', priority: 'High' },
      { title: 'Overdue Task', status: 'Todo', priority: 'Medium', dueDate: iso(-1) },
      { title: 'Upcoming Task', status: 'Todo', priority: 'Low', dueDate: iso(3) },
      { title: 'In Progress Task', status: 'In Progress', priority: 'Medium' },
      { title: 'Far Future Task', status: 'Todo', priority: 'Low', dueDate: iso(30) },
    ];
    for (const t of tasks) {
      r = await fetchJson(`/api/v1/projects/${projectId}/tasks`, { method: 'POST', headers: { Authorization: `Bearer ${ownerToken}` }, body: JSON.stringify(t) });
      assert(r.status === 201, `task created: ${t.title}`);
    }

    // 8. Update due date on a task
    const list1 = await fetchJson(`/api/v1/projects/${projectId}/tasks`, { headers: { Authorization: `Bearer ${ownerToken}` } });
    const overdueTask = list1.body.data.tasks.find((t) => t.title === 'Overdue Task');
    const newDue = iso(5);
    r = await fetchJson(`/api/v1/projects/${projectId}/tasks/${overdueTask.id}`, { method: 'PUT', headers: { Authorization: `Bearer ${ownerToken}` }, body: JSON.stringify({ dueDate: newDue, status: 'In Progress' }) });
    assert(r.status === 200 && new Date(r.body.data.task.dueDate).toISOString() === new Date(newDue).toISOString() && r.body.data.task.status === 'In Progress', 'task due date and status updated');

    // 10. Dashboard statistics
    const projectsRes = await fetchJson('/api/v1/projects', { headers: { Authorization: `Bearer ${ownerToken}` } });
    const projects = projectsRes.body.data.projects;
    const tasksRes = await fetchJson(`/api/v1/projects/${projectId}/tasks`, { headers: { Authorization: `Bearer ${ownerToken}` } });
    const allTasks = tasksRes.body.data.tasks;

    const now = new Date();
    const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const weekFromNow = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);

    const totalProjects = projects.length;
    const totalTasks = allTasks.length;
    const completedTasks = allTasks.filter((t) => t.status === 'Done').length;
    const overdueTasks = allTasks.filter((t) => t.dueDate && new Date(t.dueDate) < todayStart && t.status !== 'Done').length;
    const upcomingDeadlines = allTasks
      .filter((t) => t.dueDate && new Date(t.dueDate) >= todayStart && new Date(t.dueDate) <= weekFromNow && t.status !== 'Done')
      .sort((a, b) => new Date(a.dueDate) - new Date(b.dueDate))
      .slice(0, 5);

    assert(totalProjects === 1, `dashboard totalProjects = 1 (got ${totalProjects})`);
    assert(totalTasks === 5, `dashboard totalTasks = 5 (got ${totalTasks})`);
    assert(completedTasks === 1, `dashboard completed = 1 (got ${completedTasks})`);
    assert(overdueTasks === 0, `dashboard overdue = 0 after due-date update (got ${overdueTasks})`);
assert(upcomingDeadlines.length === 2, `dashboard upcoming = 2 (got ${upcomingDeadlines.length})`);
assert(upcomingDeadlines.map((t) => t.title).sort().join(',') === 'Overdue Task,Upcoming Task', `upcoming deadlines are the two within-7-days tasks (got ${upcomingDeadlines.map((t) => t.title).join(', ')})`);

    // 11. Unauthorized users cannot access another project's tasks
    r = await fetchJson('/api/v1/projects', { method: 'POST', headers: { Authorization: `Bearer ${ownerToken}` }, body: JSON.stringify({ name: 'Other Project' }) });
    const otherProjectId = r.body.data.project.id;
    r = await fetchJson(`/api/v1/projects/${otherProjectId}/tasks`, { method: 'POST', headers: { Authorization: `Bearer ${ownerToken}` }, body: JSON.stringify({ title: 'Other Task' }) });
    const otherTaskId = r.body.data.task.id;
    r = await fetchJson(`/api/v1/projects/${projectId}/tasks/${otherTaskId}`, { headers: { Authorization: `Bearer ${ownerToken}` } });
    assert(r.status === 404, 'cross-project task access rejected with 404');

    console.log('\nAll dashboard + E2E checks complete.');
  } catch (err) {
    console.error('ERROR:', err);
    process.exitCode = 1;
  } finally {
    if (child) child.kill();
    if (mongoServer) await mongoServer.stop();
  }
})();
