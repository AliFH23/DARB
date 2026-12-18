export const createFilterBuilder = (initialParams = []) => {
  const params = [...initialParams];
  const conditions = [];

  const add = (sql, value) => {
    if (value === undefined || value === null || value === '') return;
    params.push(value);
    conditions.push(sql.replaceAll('?', `$${params.length}`));
  };

  const addRaw = (sql) => conditions.push(sql);

  const where = () => (conditions.length ? `WHERE ${conditions.join(' AND ')}` : '');

  const nextParam = (value) => {
    params.push(value);
    return `$${params.length}`;
  };

  return { add, addRaw, where, nextParam, params };
};