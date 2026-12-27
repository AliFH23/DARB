import { beforeAll, describe, expect, it } from 'vitest';
import request from 'supertest';
import app from '../src/app.js';
import { getCookie, resetDatabase } from './helpers.js';

const LINA = { email: 'lina@darb.jo', password: 'Password123!' };

beforeAll(() => resetDatabase());

describe('POST /api/auth/register', () => {
  it('creates a user and ignores a role sent by the client', async () => {
    const res = await request(app).post('/api/auth/register').send({
      fullName: 'Test User',
      email: 'Test@Darb.jo',
      password: 'Password123',
      role: 'admin',
    });

    expect(res.status).toBe(201);
    expect(res.body.data.email).toBe('test@darb.jo');
    expect(res.body.data.role).toBe('user');
    expect(res.body.data).not.toHaveProperty('password_hash');
  });

  it('rejects a duplicate email', async () => {
    const res = await request(app).post('/api/auth/register').send({
      fullName: 'Another User',
      email: 'lina@darb.jo',
      password: 'Password123',
    });

    expect(res.status).toBe(409);
  });

  it('rejects a weak password with field errors', async () => {
    const res = await request(app).post('/api/auth/register').send({
      fullName: 'Weak Password',
      email: 'weak@darb.jo',
      password: '123',
    });

    expect(res.status).toBe(400);
    expect(res.body.errors.map((error) => error.field)).toContain('password');
  });
});

describe('POST /api/auth/login', () => {
  it('sets HttpOnly auth cookies on success', async () => {
    const res = await request(app).post('/api/auth/login').send(LINA);
    const cookies = res.headers['set-cookie'].join(';');

    expect(res.status).toBe(200);
    expect(cookies).toMatch(/accessToken=[^;]+;.*HttpOnly/);
    expect(cookies).toMatch(/refreshToken=[^;]+;.*HttpOnly/);
  });

  it('returns the same generic message for a wrong password and an unknown email', async () => {
    const wrongPassword = await request(app)
      .post('/api/auth/login')
      .send({ email: LINA.email, password: 'WrongPass1' });
    const unknownEmail = await request(app)
      .post('/api/auth/login')
      .send({ email: 'nobody@darb.jo', password: 'WrongPass1' });

    expect(wrongPassword.status).toBe(401);
    expect(unknownEmail.status).toBe(401);
    expect(wrongPassword.body.message).toBe(unknownEmail.body.message);
  });

  it('blocks a suspended user', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: 'nour@darb.jo', password: 'Password123!' });

    expect(res.status).toBe(403);
  });
});

describe('session lifecycle', () => {
  it('rotates the refresh token and revokes every session when an old one is reused', async () => {
    const agent = request.agent(app);
    const login = await agent.post('/api/auth/login').send(LINA);
    const stolenToken = getCookie(login, 'refreshToken');

    await agent.get('/api/auth/me').expect(200);
    await agent.post('/api/auth/refresh').expect(200);

    const attacker = await request(app)
      .post('/api/auth/refresh')
      .set('Cookie', `refreshToken=${stolenToken}`);

    expect(attacker.status).toBe(401);
    await agent.post('/api/auth/refresh').expect(401);
  });

  it('logs out and rejects the session afterwards', async () => {
    const agent = request.agent(app);
    await agent.post('/api/auth/login').send(LINA).expect(200);

    await agent.post('/api/auth/logout').expect(200);
    await agent.get('/api/auth/me').expect(401);
  });
});