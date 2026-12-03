interface SupabaseConfig {
  url: string;
  anonKey: string;
  serviceRoleKey: string;
}

interface SupabaseRequestOptions {
  method?: string;
  body?: unknown;
  accessToken?: string;
  serviceRole?: boolean;
  prefer?: string;
}

export interface AuthenticatedUser {
  id: string;
  email: string;
  user_metadata: Record<string, unknown>;
}

export interface ProfileRow {
  user_id: string;
  email: string;
  name: string;
  email_alerts_on: boolean;
  email_alerts_since: string | null;
  saved_program_ids: string[];
  saved_mobility_ids: string[];
  saved_job_ids: string[];
  applied_job_ids: string[];
}

export interface SubscribedProfile {
  user_id: string;
  email: string;
  name: string;
  email_alerts_since: string | null;
  saved_program_ids: string[];
}

export class SupabaseRequestError extends Error {
  constructor(
    message: string,
    public readonly status: number
  ) {
    super(message);
    this.name = 'SupabaseRequestError';
  }
}

function getConfig(): SupabaseConfig {
  const url = process.env.SUPABASE_URL?.replace(/\/+$/, '');
  const anonKey = process.env.SUPABASE_ANON_KEY;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !anonKey || !serviceRoleKey) {
    throw new Error('Supabase environment variables are not configured.');
  }
  return { url, anonKey, serviceRoleKey };
}

async function requestSupabase<T>(
  path: string,
  options: SupabaseRequestOptions = {}
): Promise<T> {
  const config = getConfig();
  const apiKey = options.serviceRole ? config.serviceRoleKey : config.anonKey;
  const headers = new Headers({
    apikey: apiKey,
    Authorization: `Bearer ${options.accessToken || apiKey}`,
  });
  if (options.body !== undefined) headers.set('Content-Type', 'application/json');
  if (options.prefer) headers.set('Prefer', options.prefer);

  const response = await fetch(`${config.url}${path}`, {
    method: options.method || 'GET',
    headers,
    body: options.body === undefined ? undefined : JSON.stringify(options.body),
  });
  const responseText = await response.text();
  if (!response.ok) {
    throw new SupabaseRequestError(
      `Supabase returned status ${response.status}.`,
      response.status
    );
  }
  if (!responseText) return null as T;
  return JSON.parse(responseText) as T;
}

export async function createEmailOtp(
  email: string,
  metadata: Record<string, unknown>
): Promise<void> {
  const redirectUrl = process.env.FRONTEND_URL;
  if (!redirectUrl) throw new Error('FRONTEND_URL is not configured.');
  const path = `/auth/v1/otp?redirect_to=${encodeURIComponent(redirectUrl)}`;
  await requestSupabase(path, {
    method: 'POST',
    body: { email, create_user: true, data: metadata },
  });
}

export function refreshAuthSession(refreshToken: string): Promise<Record<string, unknown>> {
  return requestSupabase('/auth/v1/token?grant_type=refresh_token', {
    method: 'POST',
    body: { refresh_token: refreshToken },
  });
}

export function getAuthenticatedUser(accessToken: string): Promise<AuthenticatedUser> {
  return requestSupabase('/auth/v1/user', { accessToken });
}

export async function getProfile(userId: string): Promise<ProfileRow | null> {
  const query = new URLSearchParams({
    select:
      'user_id,email,name,email_alerts_on,email_alerts_since,saved_program_ids,saved_mobility_ids,saved_job_ids,applied_job_ids',
    user_id: `eq.${userId}`,
    limit: '1',
  });
  const rows = await requestSupabase<ProfileRow[]>(
    `/rest/v1/profiles?${query.toString()}`,
    { serviceRole: true }
  );
  return rows[0] || null;
}

export async function insertProfileIfMissing(profile: ProfileRow): Promise<void> {
  await requestSupabase('/rest/v1/profiles?on_conflict=user_id', {
    method: 'POST',
    body: profile,
    serviceRole: true,
    prefer: 'resolution=ignore-duplicates,return=minimal',
  });
}

export async function updateProfile(
  userId: string,
  values: Omit<ProfileRow, 'user_id'>
): Promise<ProfileRow> {
  const query = new URLSearchParams({
    user_id: `eq.${userId}`,
    select:
      'user_id,email,name,email_alerts_on,email_alerts_since,saved_program_ids,saved_mobility_ids,saved_job_ids,applied_job_ids',
  });
  const rows = await requestSupabase<ProfileRow[]>(
    `/rest/v1/profiles?${query.toString()}`,
    {
      method: 'PATCH',
      body: values,
      serviceRole: true,
      prefer: 'return=representation',
    }
  );
  if (!rows[0]) throw new Error('Supabase did not return the updated profile.');
  return rows[0];
}

export function getSubscribedProfiles(): Promise<SubscribedProfile[]> {
  const query = new URLSearchParams({
    select: 'user_id,email,name,email_alerts_since,saved_program_ids',
    email_alerts_on: 'eq.true',
  });
  return requestSupabase(`/rest/v1/profiles?${query.toString()}`, { serviceRole: true });
}

export async function reserveNotification(userId: string, alertId: string): Promise<boolean> {
  try {
    await requestSupabase('/rest/v1/sent_notifications', {
      method: 'POST',
      body: { user_id: userId, alert_id: alertId, status: 'reserved' },
      serviceRole: true,
      prefer: 'return=minimal',
    });
    return true;
  } catch (error) {
    if (error instanceof SupabaseRequestError && error.status === 409) return false;
    throw error;
  }
}

export async function markNotificationSent(userId: string, alertId: string): Promise<void> {
  const query = new URLSearchParams({
    user_id: `eq.${userId}`,
    alert_id: `eq.${alertId}`,
  });
  await requestSupabase(`/rest/v1/sent_notifications?${query.toString()}`, {
    method: 'PATCH',
    body: { status: 'sent' },
    serviceRole: true,
    prefer: 'return=minimal',
  });
}

export async function deleteNotificationReservation(
  userId: string,
  alertId: string
): Promise<void> {
  const query = new URLSearchParams({
    user_id: `eq.${userId}`,
    alert_id: `eq.${alertId}`,
    status: 'eq.reserved',
  });
  await requestSupabase(`/rest/v1/sent_notifications?${query.toString()}`, {
    method: 'DELETE',
    serviceRole: true,
  });
}
