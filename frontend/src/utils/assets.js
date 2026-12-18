const API_ORIGIN = new URL(import.meta.env.VITE_API_URL).origin;

export const assetUrl = (path) => (path ? `${API_ORIGIN}${path}` : undefined);