const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

// Public data only (no cookies). Returns [] if the API is unreachable.
export async function getList<T>(path: string): Promise<T[]> {
  try {
    const res = await fetch(`${API_URL}${path}`, { next: { revalidate: 60 } });
    if (!res.ok) return [];
    const json = await res.json();
    // accepts either [...] or { data: [...] }
    return Array.isArray(json) ? json : (json.data ?? []);
  } catch {
    return [];
  }
}
