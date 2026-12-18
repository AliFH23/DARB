export const unwrap = (request) => request.then((response) => response.data.data);

export const compact = (object = {}) =>
  Object.fromEntries(
    Object.entries(object).filter(([, value]) => value !== '' && value !== null && value !== undefined),
  );

export const toFormData = (payload, file, fileField = 'image') => {
  const formData = new FormData();
  Object.entries(compact(payload)).forEach(([key, value]) => formData.append(key, value));
  if (file) formData.append(fileField, file);
  return formData;
};

export const buildBody = (payload, file, fileField) =>
  file ? toFormData(payload, file, fileField) : compact(payload);