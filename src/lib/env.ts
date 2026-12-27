export interface ClientEnv {
  readonly appName: string;
  readonly appEnv: string;
}

/**
 * Reads safe, public client-side configuration exposed by Vite.
 * Secret credentials must never use the VITE_ prefix.
 */
export function getClientEnv(): ClientEnv {
  const rawName = import.meta.env.VITE_APP_NAME;
  const rawEnv = import.meta.env.VITE_APP_ENV;

  return {
    appName: typeof rawName === 'string' && rawName.trim().length > 0 ? rawName.trim() : 'Forma',
    appEnv:
      typeof rawEnv === 'string' && rawEnv.trim().length > 0 ? rawEnv.trim() : import.meta.env.MODE,
  };
}
