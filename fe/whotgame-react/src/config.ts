export default {
  apiBaseUrl:
    import.meta.env.DEV || import.meta.env.MODE === 'development'
      ? 'https://localhost:7219'
      : import.meta.env.VITE_API_BASE_URL || 'https://localhost:7219',
}
