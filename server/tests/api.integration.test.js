import 'dotenv/config';
import test, { before, after } from 'node:test';
import assert from 'node:assert/strict';
import mongoose from 'mongoose';
import app from '../app.js';
import { connectDatabase } from '../config/db.js';
import User from '../models/User.js';
import Application from '../models/Application.js';

process.env.JWT_SECRET = process.env.JWT_SECRET || 'hiretrack-integration-test-secret-at-least-32';
process.env.GEMINI_API_KEY = '';

let server;
let baseUrl;
const runId = Date.now();
const email = `test_${runId}@example.com`;
const otherEmail = `other_${runId}@example.com`;
const password = 'IntegrationTest123!';
let cookie = '';
let applicationId = '';
let otherCookie = '';

async function request(path, { method = 'GET', body, session = cookie, headers = {} } = {}) {
  const response = await fetch(`${baseUrl}${path}`, {
    method,
    headers: {
      ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}),
      ...(session ? { Cookie: session } : {}),
      ...headers
    },
    body: body !== undefined ? JSON.stringify(body) : undefined
  });
  const setCookie = response.headers.get('set-cookie');
  if (setCookie) session = setCookie.split(';', 1)[0];
  const text = await response.text();
  let data = {};
  if (text) data = JSON.parse(text);
  return { response, data, cookie: session };
}

before(async () => {
  await connectDatabase(process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/hiretrack-ai');
  await User.deleteMany({ email: { $in: [email, otherEmail] } });
  server = app.listen(0);
  await new Promise((resolve) => server.once('listening', resolve));
  baseUrl = `http://127.0.0.1:${server.address().port}`;
});

after(async () => {
  await Application.deleteMany({ userId: { $in: await User.find({ email: { $in: [email, otherEmail] } }).distinct('_id') } });
  await User.deleteMany({ email: { $in: [email, otherEmail] } });
  await new Promise((resolve) => server?.close(resolve));
  await mongoose.disconnect();
});

test('prevents unauthenticated access to protected routes', async () => {
  const { response, data } = await request('/api/applications', { session: '' });
  assert.equal(response.status, 401);
  assert.match(data.message, /sign in/i);
});

test('registers a user and creates an authenticated session', async () => {
  const result = await request('/api/auth/register', {
    method: 'POST',
    session: '',
    body: { name: 'Integration Tester', email, password, confirmPassword: password }
  });
  assert.equal(result.response.status, 201);
  assert.equal(result.data.user.email, email);
  assert.ok(result.cookie);
  cookie = result.cookie;
});

test('logs in and restores the account', async () => {
  const result = await request('/api/auth/login', {
    method: 'POST',
    session: '',
    body: { email, password }
  });
  assert.equal(result.response.status, 200);
  assert.equal(result.data.user.email, email);
  cookie = result.cookie;
});

test('creates, searches, filters, edits, and reads an application', async () => {
  const created = await request('/api/applications', {
    method: 'POST',
    body: {
      companyName: 'Test Company',
      jobTitle: 'Internship Engineer',
      jobType: 'Internship',
      location: 'Remote',
      applicationDate: '2026-12-24',
      status: 'Applied',
      jobUrl: 'https://example.com/job',
      notes: 'Integration test'
    }
  });
  assert.equal(created.response.status, 201);
  applicationId = created.data.application._id;
  assert.ok(applicationId);

  const searched = await request('/api/applications?search=Test&status=Applied&sort=newest');
  assert.equal(searched.response.status, 200);
  assert.equal(searched.data.applications.length, 1);

  const edited = await request(`/api/applications/${applicationId}`, {
    method: 'PUT',
    body: {
      companyName: 'Test Company',
      jobTitle: 'Internship Engineer',
      jobType: 'Internship',
      location: 'Hybrid',
      applicationDate: '2026-12-24',
      status: 'Interview',
      jobUrl: 'https://example.com/job',
      notes: 'Updated integration test',
      interviewDate: '2026-12-30T10:30:00.000Z'
    }
  });
  assert.equal(edited.response.status, 200);
  assert.equal(edited.data.application.status, 'Interview');
  assert.equal(edited.data.application.location, 'Hybrid');
});

test('returns MongoDB-backed dashboard and profile data', async () => {
  const dashboard = await request('/api/dashboard/stats');
  assert.equal(dashboard.response.status, 200);
  assert.equal(dashboard.data.stats.total, 1);
  assert.equal(dashboard.data.statuses.Interview, 1);

  const profile = await request('/api/profile', {
    method: 'PUT',
    body: { name: 'Integration Tester', skills: ['JavaScript', 'React'], preferredRoles: ['Frontend Engineer'] }
  });
  assert.equal(profile.response.status, 200);
  assert.deepEqual(profile.data.user.skills, ['JavaScript', 'React']);
});

test('prevents one user from reading or changing another user application', async () => {
  const other = await request('/api/auth/register', {
    method: 'POST',
    session: '',
    body: { name: 'Other Tester', email: otherEmail, password, confirmPassword: password }
  });
  assert.equal(other.response.status, 201);
  otherCookie = other.cookie;

  const owned = await request(`/api/applications/${applicationId}`, { session: otherCookie });
  assert.equal(owned.response.status, 404);

  const update = await request(`/api/applications/${applicationId}`, {
    method: 'PUT',
    session: otherCookie,
    body: {
      companyName: 'Unauthorized',
      jobTitle: 'Unauthorized',
      status: 'Rejected'
    }
  });
  assert.equal(update.response.status, 404);
});

test('deletes an owned application and verifies dashboard removal', async () => {
  const deleted = await request(`/api/applications/${applicationId}`, { method: 'DELETE' });
  assert.equal(deleted.response.status, 204);

  const dashboard = await request('/api/dashboard/stats');
  assert.equal(dashboard.data.stats.total, 0);
});

test('returns a clear configuration error when Gemini is unavailable', async () => {
  const analysis = await request('/api/ai/analyze-job', {
    method: 'POST',
    body: { jobDescription: 'Build and test a responsive web application using JavaScript and React.', skills: ['React'] }
  });
  assert.equal(analysis.response.status, 503);
  assert.match(analysis.data.message, /GEMINI_API_KEY/i);

  const questions = await request('/api/ai/interview-questions', {
    method: 'POST',
    body: { role: 'Frontend Engineer', company: '', interviewType: 'Technical', difficulty: 'Medium' }
  });
  assert.equal(questions.response.status, 503);
});

test('logs out the authenticated user', async () => {
  const loggedOut = await request('/api/auth/logout', { method: 'POST' });
  assert.equal(loggedOut.response.status, 204);

  const me = await request('/api/auth/me', { session: loggedOut.cookie });
  assert.equal(me.response.status, 401);
});
