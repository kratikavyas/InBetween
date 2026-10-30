/**
 * Supabase Client & PostgREST REST Bridge
 *
 * Designed to connect to Supabase without requiring heavy external dependencies.
 * Uses native fetch and conforms to PostgREST 12 standards.
 *
 * Client uses ONLY the public anonymous key (NEXT_PUBLIC_SUPABASE_ANON_KEY).
 * Service role keys are NEVER exposed or imported in client code.
 */

export interface SupabaseConfig {
  url: string;
  anonKey: string;
}

export function getSupabaseConfig(): SupabaseConfig | null {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!url || !anonKey || url.includes('your-project') || anonKey.includes('your-anon-key')) {
    return null;
  }

  return { url: url.replace(/\/$/, ''), anonKey };
}

export function isSupabaseConfigured(): boolean {
  return getSupabaseConfig() !== null;
}

/**
 * Execute PostgREST query on Supabase
 */
export async function supabaseRestQuery<T = any>(
  endpoint: string,
  options: {
    method?: 'GET' | 'POST' | 'PATCH' | 'DELETE';
    body?: any;
    headers?: Record<string, string>;
    token?: string;
  } = {}
): Promise<{ data: T | null; error: string | null }> {
  const config = getSupabaseConfig();
  if (!config) {
    return { data: null, error: 'Supabase is not configured in environment variables.' };
  }

  const { method = 'GET', body, headers = {}, token } = options;
  const authHeader = token ? `Bearer ${token}` : `Bearer ${config.anonKey}`;

  const url = `${config.url}/rest/v1/${endpoint.replace(/^\//, '')}`;

  try {
    const res = await fetch(url, {
      method,
      headers: {
        apikey: config.anonKey,
        Authorization: authHeader,
        'Content-Type': 'application/json',
        Prefer: method === 'POST' ? 'return=representation' : undefined,
        ...headers,
      } as HeadersInit,
      body: body ? JSON.stringify(body) : undefined,
    });

    if (!res.ok) {
      const errText = await res.text();
      return { data: null, error: `[PostgREST ${res.status}]: ${errText}` };
    }

    // 204 No Content
    if (res.status === 204) {
      return { data: null, error: null };
    }

    const data = await res.json();
    return { data, error: null };
  } catch (err: any) {
    return { data: null, error: err.message || 'Supabase request failed.' };
  }
}
