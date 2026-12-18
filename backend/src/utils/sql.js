export const buildUpdateSet = (data, columns, startIndex = 1) => {
  const entries = Object.entries(columns).filter(([key]) => data[key] !== undefined);

  const set = entries.map(([, column], index) => `${column} = $${index + startIndex}`).join(', ');
  const values = entries.map(([key]) => data[key]);

  return { set, values };
};