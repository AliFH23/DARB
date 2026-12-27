import { execSync } from 'node:child_process';
import request from 'supertest';
import app from '../src/app.js';

export const resetDatabase = () =>
  execSync('node src/db/seed.js', {
    stdio: 'ignore',
    env: { ...process.env, NODE_ENV: 'test' },
  });

export const loginAs = async (email, password = 'Password123!') => {
  const agent = request.agent(app);
  const res = await agent.post('/api/auth/login').send({ email, password });

  if (res.status !== 200) {
    throw new Error(`Login failed for ${email}: ${res.status}`);
  }

  return agent;
};

export const getCookie = (res, name) => {
  const header = res.headers['set-cookie'] ?? [];
  const cookie = header.find((value) => value.startsWith(`${name}=`));
  return cookie?.split(';')[0].split('=')[1];
};