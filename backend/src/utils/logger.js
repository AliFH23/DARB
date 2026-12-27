const write = (level, event, details = {}) => {
  const entry = JSON.stringify({
    time: new Date().toISOString(),
    level,
    event,
    ...details,
  });

  if (level === 'info') {
    console.info(entry);
  } else {
    console.error(entry);
  }
};

export const maskEmail = (email) => {
  if (typeof email !== 'string' || !email.includes('@')) return undefined;
  const [name, domain] = email.split('@');
  return `${name.slice(0, 1)}***@${domain}`;
};

export const securityLog = {
  info: (event, details) => write('info', event, details),
  warn: (event, details) => write('warn', event, details),
};