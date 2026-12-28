import pool from '../config/db.js';
import { getForPush as getNotification } from './notification.service.js';
import { getForPush as getMessage } from './message.service.js';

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

const sendTo = (userIds, event, data) => {
  const payload = `event: ${event}\ndata: ${JSON.stringify(data)}\n\n`;

  userIds.forEach((userId) => {
    connections.get(userId)?.forEach((res) => res.write(payload));
  });
};

const isOnline = (userIds) => userIds.some((userId) => connections.has(userId));

const CHANNELS = {
  new_notification: async ({ id, userId }) => {
    if (!isOnline([userId])) {
      return;
    }

    const notification = await getNotification(id);

    if (notification) {
      sendTo([userId], 'notification', notification);
    }
  },

  new_message: async ({ id, senderId, recipientId }) => {
    const targets = [recipientId, senderId];

    if (!isOnline(targets)) {
      return;
    }

    const message = await getMessage(id);

    if (message) {
      sendTo(targets, 'message', message);
    }
  },
};

const listen = async () => {
  try {
    const client = await pool.connect();

    client.on('notification', ({ channel, payload }) => {
      CHANNELS[channel]?.(JSON.parse(payload)).catch((error) => {
        console.error(`Realtime push failed on ${channel}:`, error.message);
      });
    });

    client.on('error', (error) => {
      console.error('Realtime listener lost connection:', error.message);
      client.release(true);
      setTimeout(listen, RETRY_MS);
    });

    for (const channel of Object.keys(CHANNELS)) {
      await client.query(`LISTEN ${channel}`);
    }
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