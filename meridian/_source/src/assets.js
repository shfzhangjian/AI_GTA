// Vite supplies "./" for relocatable builds and "/" in development.
// Plain Node callers (including the terrain test) use public-root paths.
export const publicBase = import.meta.env ? import.meta.env.BASE_URL : '/'
