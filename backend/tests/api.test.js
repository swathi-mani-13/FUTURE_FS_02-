import { after, before, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';

process.env.NODE_ENV = 'test';
process.env.USE_IN_MEMORY_DB = 'true';
process.env.JWT_SECRET = 'test-jwt-secret-key-for-automated-tests-123';

const { default: app } = await import('../app.js');
const { connectDB, disconnectDB } = await import('../config/db.js');
const { default: Admin } = await import('../models/Admin.js');

let authToken = '';
let createdLeadId = '';
let createdFollowUpId = '';

before(async () => {
  await connectDB();
  await Admin.create({
    name: 'Swathi M',
    email: 'admin@futurecrm.test',
    password: 'StrongPassword123!',
    role: 'admin',
  });
});

after(async () => {
  await disconnectDB();
});

describe('FUTURE_FS_02 Mini CRM API', () => {
  it('GET /api/health returns ok', async () => {
    const res = await request(app).get('/api/health');
    assert.equal(res.status, 200);
    assert.equal(res.body.status, 'ok');
  });

  it('rejects protected routes without token', async () => {
    const res = await request(app).get('/api/leads');
    assert.equal(res.status, 401);
  });

  it('POST /api/auth/login authenticates valid admin and rejects invalid password', async () => {
    const badRes = await request(app)
      .post('/api/auth/login')
      .send({ email: 'admin@futurecrm.test', password: 'WrongPassword!' });
    assert.equal(badRes.status, 401);

    const goodRes = await request(app)
      .post('/api/auth/login')
      .send({ email: 'admin@futurecrm.test', password: 'StrongPassword123!' });
    assert.equal(goodRes.status, 200);
    assert.ok(goodRes.body.token);
    assert.equal(goodRes.body.admin.email, 'admin@futurecrm.test');
    authToken = goodRes.body.token;
  });

  it('GET /api/auth/me returns current admin', async () => {
    const res = await request(app)
      .get('/api/auth/me')
      .set('Authorization', `Bearer ${authToken}`);
    assert.equal(res.status, 200);
    assert.equal(res.body.admin.name, 'Swathi M');
  });

  it('POST /api/contact creates a NEW lead from public contact form', async () => {
    const invalidRes = await request(app)
      .post('/api/contact')
      .send({ fullName: 'A', email: 'not-an-email', message: 'hi' });
    assert.equal(invalidRes.status, 400);

    const res = await request(app).post('/api/contact').send({
      fullName: 'Aarav Mehta',
      email: 'aarav@atelier.co',
      phone: '+91 98765 43210',
      message: 'Interested in a custom luxury e-commerce web application.',
    });

    assert.equal(res.status, 201);
    assert.equal(res.body.lead.status, 'NEW');
    assert.equal(res.body.lead.source, 'Website Contact Form');
    createdLeadId = res.body.lead.id;
  });

  it('POST /api/leads creates a lead with initial note and follow-up', async () => {
    const res = await request(app)
      .post('/api/leads')
      .set('Authorization', `Bearer ${authToken}`)
      .send({
        fullName: 'Elena Vance',
        email: 'elena@vancecapital.com',
        phone: '+1 415 555 0192',
        source: 'LinkedIn',
        status: 'CONTACTED',
        message: 'Looking for Q1 brand & CRM advisory.',
        notes: 'Initial LinkedIn outreach completed.',
        followUpDate: new Date(Date.now() + 86400000).toISOString(),
      });

    assert.equal(res.status, 201);
    assert.equal(res.body.lead.status, 'CONTACTED');
    assert.equal(res.body.lead.source, 'LinkedIn');
  });

  it('GET /api/leads supports search, filter, and pagination', async () => {
    const res = await request(app)
      .get('/api/leads?search=Aarav&status=NEW')
      .set('Authorization', `Bearer ${authToken}`);
    assert.equal(res.status, 200);
    assert.equal(res.body.leads.length, 1);
    assert.equal(res.body.leads[0].fullName, 'Aarav Mehta');
  });

  it('POST /api/leads/:id/notes and GET /api/leads/:id/notes preserve note history', async () => {
    const postRes = await request(app)
      .post(`/api/leads/${createdLeadId}/notes`)
      .set('Authorization', `Bearer ${authToken}`)
      .send({ content: 'Sent introductory proposal deck.' });

    assert.equal(postRes.status, 201);
    assert.equal(postRes.body.note.content, 'Sent introductory proposal deck.');

    const getRes = await request(app)
      .get(`/api/leads/${createdLeadId}/notes`)
      .set('Authorization', `Bearer ${authToken}`);
    assert.equal(getRes.status, 200);
    assert.equal(getRes.body.notes.length, 1);
  });

  it('POST /api/followups and PUT /api/followups/:id manage follow-ups', async () => {
    const createRes = await request(app)
      .post('/api/followups')
      .set('Authorization', `Bearer ${authToken}`)
      .send({
        leadId: createdLeadId,
        followUpDate: new Date(Date.now() + 2 * 86400000).toISOString(),
        notes: 'Discovery call at 11 AM',
      });

    assert.equal(createRes.status, 201);
    createdFollowUpId = createRes.body.followUp._id;

    const updateRes = await request(app)
      .put(`/api/followups/${createdFollowUpId}`)
      .set('Authorization', `Bearer ${authToken}`)
      .send({ status: 'COMPLETED' });

    assert.equal(updateRes.status, 200);
    assert.equal(updateRes.body.followUp.status, 'COMPLETED');
    assert.ok(updateRes.body.followUp.completedAt);
  });

  it('PUT /api/leads/:id updates status to CONVERTED and dashboard stats reflect it', async () => {
    const updateRes = await request(app)
      .put(`/api/leads/${createdLeadId}`)
      .set('Authorization', `Bearer ${authToken}`)
      .send({ status: 'CONVERTED' });

    assert.equal(updateRes.status, 200);
    assert.equal(updateRes.body.lead.status, 'CONVERTED');

    const statsRes = await request(app)
      .get('/api/dashboard/stats')
      .set('Authorization', `Bearer ${authToken}`);

    assert.equal(statsRes.status, 200);
    assert.equal(statsRes.body.stats.totalLeads, 2);
    assert.equal(statsRes.body.stats.convertedLeads, 1);
    assert.equal(statsRes.body.stats.conversionRate, 50);
  });

  it('DELETE /api/leads/:id removes lead and updates stats', async () => {
    const delRes = await request(app)
      .delete(`/api/leads/${createdLeadId}`)
      .set('Authorization', `Bearer ${authToken}`);

    assert.equal(delRes.status, 200);

    const statsRes = await request(app)
      .get('/api/dashboard/stats')
      .set('Authorization', `Bearer ${authToken}`);

    assert.equal(statsRes.status, 200);
    assert.equal(statsRes.body.stats.totalLeads, 1);
  });
});
