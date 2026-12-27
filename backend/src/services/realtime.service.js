import pool from '../config/db.js';
import { getForPush } from './notification.service.js';

const CHANNEL = 'new_notification';
const MAX_CONNECTIONS_PER_USER = 5;
const HEARTBEAT_MS = 25_000;
const RETRY_MS = 5_000;

const connections = new Map();

export const canSubscribe = (userId) =>
  (connections.get(userId)?.size ?? 0) < MAX_CONNECTIONS_PER_USER;

export const subscribe = (userId, res) => {
  if (!connections.has(userId)) {
    connections.set(userId, new Set());
  }
  connections.get(userId).add(res);
};

export const unsubscribe = (userId, res) => {
  const userConnections = connections.get(userId);

  if (!userConnections) {
    return;
  }

  userConnections.delete(res);

  if (userConnections.size === 0) {
    connections.delete(userId);
  }
};

const send = (res, event, data) => {
  res.write(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`);
};

const handleMessage = async (message) => {
  const { id, userId } = JSON.parse(message.payload);
  const targets = connections.get(userId);

  if (!targets) {
    return;
  }

  const notification = await getForPush(id);

  if (notification) {
    targets.forEach((res) => send(res, 'notification', notification));
  }
};

const listen = async () => {
  try {
    const client = await pool.connect();

    client.on('notification', (message) => {
      handleMessage(message).catch((error) => {
        console.error('Realtime push failed:', error.message);
      });
    });

    client.on('error', (error) => {
      console.error('Realtime listener lost connection:', error.message);
      client.release(true);
      setTimeout(listen, RETRY_MS);
    });

    await client.query(`LISTEN ${CHANNEL}`);
  } catch (error) {
    console.error('Realtime listener failed to start:', error.message);
    setTimeout(listen, RETRY_MS);
  }
};

export const startRealtime = () => {
  listen();

  setInterval(() => {
    connections.forEach((userConnections) => {
      userConnections.forEach((res) => res.write(': ping\n\n'));
    });
  }, HEARTBEAT_MS).unref();
};