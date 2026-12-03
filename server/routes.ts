import { timingSafeEqual } from 'node:crypto';
import express from 'express';
import {
  UNIVERSITIES,
  PROGRAMS,
  MOBILITY_PROGRAMS,
  ACADEMIC_JOBS,
  NEWS_EVENTS,
  CHANGE_ALERTS,
} from '../src/data/portalData.ts';
import { parseSmartSearchQuery, askGroundedAssistant } from './geminiService.ts';
import {
  createEmailOtp,
  deleteNotificationReservation,
  getAuthenticatedUser,
  getProfile,
  getSubscribedProfiles,
  insertProfileIfMissing,
  markNotificationSent,
  refreshAuthSession,
  reserveNotification,
  SupabaseRequestError,
  updateProfile,
} from './supabase.ts';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MAX_SAVED_ITEMS = 250;
const authAttempts = new Map<string, number[]>();
const aiAttempts = new Map<string, number[]>();

interface ProfileInput {
  name: string;
  emailAlertsOn: boolean;
  savedProgramIds: string[];
  savedMobilityIds: string[];
  savedJobIds: string[];
  appliedJobIds: string[];
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === 'object' && !Array.isArray(value);
}

function getLanguage(value: unknown): 'hy' | 'en' | 'ru' {
  return value === 'en' || value === 'ru' ? value : 'hy';
}

function sanitizeHistory(value: unknown): Array<{ role: 'user' | 'assistant'; text: string }> {
  if (!Array.isArray(value)) return [];
  return value
    .filter(
      (item): item is { role: 'user' | 'assistant'; text: string } =>
        isRecord(item) &&
        (item.role === 'user' || item.role === 'assistant') &&
        typeof item.text === 'string' &&
        Boolean(item.text.trim())
    )
    .slice(-6)
    .map((item) => ({ role: item.role, text: item.text.slice(0, 2000) }));
}

function sanitizeIds(value: unknown): string[] | null {
  if (!Array.isArray(value) || value.length > MAX_SAVED_ITEMS) return null;
  const ids = new Set<string>();
  for (const id of value) {
    if (typeof id !== 'string' || !/^[a-zA-Z0-9_-]{1,100}$/.test(id)) return null;
    ids.add(id);
  }
  return [...ids];
}

function validateProfileInput(value: unknown): ProfileInput | null {
  if (!isRecord(value)) return null;
  const name = typeof value.name === 'string' ? value.name.trim() : '';
  const savedProgramIds = sanitizeIds(value.savedProgramIds);
  const savedMobilityIds = sanitizeIds(value.savedMobilityIds);
  const savedJobIds = sanitizeIds(value.savedJobIds);
  const appliedJobIds = sanitizeIds(value.appliedJobIds);
  if (
    !name ||
    name.length > 100 ||
    typeof value.emailAlertsOn !== 'boolean' ||
    !savedProgramIds ||
    !savedMobilityIds ||
    !savedJobIds ||
    !appliedJobIds
  ) {
    return null;
  }
  return {
    name,
    emailAlertsOn: value.emailAlertsOn,
    savedProgramIds,
    savedMobilityIds,
    savedJobIds,
    appliedJobIds,
  };
}

function takeAuthAttempt(req: express.Request, res: express.Response): boolean {
  const now = Date.now();
  const key = req.ip || 'unknown';
  const recentAttempts = (authAttempts.get(key) || []).filter((time) => now - time < 15 * 60 * 1000);
  if (authAttempts.size > 10000) {
    for (const [ip, attempts] of authAttempts) {
      if (!attempts.some((time) => now - time < 15 * 60 * 1000)) authAttempts.delete(ip);
    }
  }
  if (recentAttempts.length >= 5) {
    res.status(429).json({ error: 'Too many registration attempts. Please try again later.' });
    authAttempts.set(key, recentAttempts);
    return false;
  }
  recentAttempts.push(now);
  authAttempts.set(key, recentAttempts);
  return true;
}

function takeAiAttempt(req: express.Request, res: express.Response): boolean {
  const now = Date.now();
  const key = req.ip || 'unknown';
  const recentAttempts = (aiAttempts.get(key) || []).filter((time) => now - time < 60 * 1000);
  if (aiAttempts.size > 10000) {
    for (const [ip, attempts] of aiAttempts) {
      if (!attempts.some((time) => now - time < 60 * 1000)) aiAttempts.delete(ip);
    }
  }
  if (recentAttempts.length >= 20) {
    res.status(429).json({ error: 'Too many AI requests. Please try again in a minute.' });
    aiAttempts.set(key, recentAttempts);
    return false;
  }
  recentAttempts.push(now);
  aiAttempts.set(key, recentAttempts);
  return true;
}

function bearerToken(req: express.Request): string | null {
  const header = req.get('authorization');
  const match = header?.match(/^Bearer\s+(.+)$/i);
  return match?.[1] || null;
}

function htmlEscape(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function cronSecretMatches(provided: string | undefined, expected: string | undefined): boolean {
  if (!provided || !expected) return false;
  const providedBuffer = Buffer.from(provided);
  const expectedBuffer = Buffer.from(expected);
  return (
    providedBuffer.length === expectedBuffer.length &&
    timingSafeEqual(providedBuffer, expectedBuffer)
  );
}

async function loadOrCreateProfile(authUser: Awaited<ReturnType<typeof getAuthenticatedUser>>) {
  let profile = await getProfile(authUser.id);
  if (profile) return profile;

  const metadata = isRecord(authUser.user_metadata) ? authUser.user_metadata : {};
  const alertsOn = metadata.email_alerts_on === true;
  await insertProfileIfMissing({
    user_id: authUser.id,
    email: authUser.email,
    name: typeof metadata.full_name === 'string' ? metadata.full_name.slice(0, 100) : '',
    email_alerts_on: alertsOn,
    email_alerts_since: alertsOn ? new Date().toISOString() : null,
    saved_program_ids: sanitizeIds(metadata.saved_program_ids) || [],
    saved_mobility_ids: sanitizeIds(metadata.saved_mobility_ids) || [],
    saved_job_ids: sanitizeIds(metadata.saved_job_ids) || [],
    applied_job_ids: sanitizeIds(metadata.applied_job_ids) || [],
  });
  profile = await getProfile(authUser.id);
  if (!profile) throw new Error('Profile could not be initialized.');
  return profile;
}

async function sendAlertEmail(
  email: string,
  name: string,
  alerts: (typeof CHANGE_ALERTS)[number][]
): Promise<void> {
  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.RESEND_FROM_EMAIL;
  if (!apiKey || !from) throw new Error('Email delivery is not configured.');

  const entries = alerts
    .map(
      (alert) =>
        `<li><strong>${htmlEscape(alert.title.en || alert.title.hy)}</strong><br>` +
        `${htmlEscape(alert.fieldChanged.en || alert.fieldChanged.hy)}: ` +
        `${htmlEscape(alert.oldValue.en || alert.oldValue.hy)} → ` +
        `${htmlEscape(alert.newValue.en || alert.newValue.hy)}</li>`
    )
    .join('');
  const response = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      from,
      to: [email],
      subject: 'Updates to your saved education programs',
      html: `<p>Hello ${htmlEscape(name)},</p><p>There are updates to programs you saved:</p><ul>${entries}</ul><p>You can manage your email preferences from your ALMA account.</p>`,
      text: `Hello ${name}, there are updates to programs you saved:\n${alerts
        .map((alert) => `${alert.title.en || alert.title.hy}: ${alert.fieldChanged.en || alert.fieldChanged.hy} — ${alert.oldValue.en || alert.oldValue.hy} → ${alert.newValue.en || alert.newValue.hy}`)
        .join('\n')}`,
    }),
  });
  if (!response.ok) {
    throw new Error(`Resend request failed with status ${response.status}.`);
  }
}

export function createApiRouter() {
  const router = express.Router();

  router.get('/health', (_req, res) => {
    res.json({
      ok: true,
      service: 'armenia-uniportal-api',
      registrationEnabled: Boolean(
        process.env.SUPABASE_URL &&
          process.env.SUPABASE_ANON_KEY &&
          process.env.SUPABASE_SERVICE_ROLE_KEY &&
          process.env.FRONTEND_URL
      ),
      notificationsEnabled: Boolean(process.env.RESEND_API_KEY && process.env.RESEND_FROM_EMAIL),
    });
  });

  router.get('/catalog', (_req, res) => {
    res.json({
      universities: UNIVERSITIES,
      programs: PROGRAMS,
      mobilityPrograms: MOBILITY_PROGRAMS,
      academicJobs: ACADEMIC_JOBS,
      newsEvents: NEWS_EVENTS,
      changeAlerts: CHANGE_ALERTS,
    });
  });

  router.post('/auth/register', async (req, res) => {
    if (!takeAuthAttempt(req, res)) return;
    const body = isRecord(req.body) ? req.body : {};
    const { name, email, emailAlertsOn, savedProgramIds, savedMobilityIds, savedJobIds, appliedJobIds } =
      body;
    const trimmedName = typeof name === 'string' ? name.trim() : '';
    const normalizedEmail = typeof email === 'string' ? email.trim().toLowerCase() : '';
    const profile = validateProfileInput({
      name: trimmedName,
      emailAlertsOn,
      savedProgramIds,
      savedMobilityIds,
      savedJobIds,
      appliedJobIds,
    });
    if (!profile || normalizedEmail.length > 254 || !EMAIL_PATTERN.test(normalizedEmail)) {
      res.status(400).json({ error: 'Enter a valid name, email, and profile preferences.' });
      return;
    }
    try {
      await createEmailOtp(normalizedEmail, {
        full_name: profile.name,
        email_alerts_on: profile.emailAlertsOn,
        saved_program_ids: profile.savedProgramIds,
        saved_mobility_ids: profile.savedMobilityIds,
        saved_job_ids: profile.savedJobIds,
        applied_job_ids: profile.appliedJobIds,
      });
      res.status(202).json({ message: 'A sign-in link has been sent to your email address.' });
    } catch (error) {
      console.error('Registration email could not be sent:', error);
      res.status(503).json({ error: 'Registration is temporarily unavailable. Please try again later.' });
    }
  });

  router.post('/auth/refresh', async (req, res) => {
    const refreshToken =
      isRecord(req.body) && typeof req.body.refreshToken === 'string' ? req.body.refreshToken : '';
    if (!refreshToken || refreshToken.length > 4096) {
      res.status(400).json({ error: 'A valid refresh token is required.' });
      return;
    }
    try {
      const session = await refreshAuthSession(refreshToken);
      res.json(session);
    } catch (error) {
      console.error('Session refresh failed:', error);
      const status =
        error instanceof SupabaseRequestError && [400, 401].includes(error.status) ? 401 : 503;
      res.status(status).json({
        error:
          status === 401
            ? 'Your sign-in session has expired. Please sign in again.'
            : 'Session refresh is temporarily unavailable. Please try again.',
      });
    }
  });

  router.get('/profile', async (req, res) => {
    const token = bearerToken(req);
    if (!token) {
      res.status(401).json({ error: 'Sign in to access your account.' });
      return;
    }
    let authUser: Awaited<ReturnType<typeof getAuthenticatedUser>>;
    try {
      authUser = await getAuthenticatedUser(token);
    } catch (error) {
      console.error('Profile session verification failed:', error);
      const status = error instanceof SupabaseRequestError && error.status === 401 ? 401 : 503;
      res.status(status).json({
        error:
          status === 401
            ? 'Could not verify your session. Please sign in again.'
            : 'Your profile is temporarily unavailable. Please try again.',
      });
      return;
    }
    try {
      const profile = await loadOrCreateProfile(authUser);
      res.json({
        name: profile.name,
        email: profile.email,
        emailAlertsOn: profile.email_alerts_on,
        savedProgramIds: profile.saved_program_ids,
        savedMobilityIds: profile.saved_mobility_ids,
        savedJobIds: profile.saved_job_ids,
        appliedJobIds: profile.applied_job_ids,
      });
    } catch (error) {
      console.error('Profile retrieval failed:', error);
      res.status(503).json({ error: 'Your profile is temporarily unavailable. Please try again.' });
    }
  });

  router.put('/profile', async (req, res) => {
    const token = bearerToken(req);
    if (!token) {
      res.status(401).json({ error: 'Sign in to update your account.' });
      return;
    }
    const profileInput = validateProfileInput(req.body);
    if (!profileInput) {
      res.status(400).json({ error: 'The profile data is invalid.' });
      return;
    }
    let authUser: Awaited<ReturnType<typeof getAuthenticatedUser>>;
    try {
      authUser = await getAuthenticatedUser(token);
    } catch (error) {
      console.error('Profile session verification failed:', error);
      const status = error instanceof SupabaseRequestError && error.status === 401 ? 401 : 503;
      res.status(status).json({
        error:
          status === 401
            ? 'Could not verify your session. Please sign in again.'
            : 'Your profile is temporarily unavailable. Please try again.',
      });
      return;
    }
    try {
      const current = await loadOrCreateProfile(authUser);
      const saved = await updateProfile(authUser.id, {
        email: authUser.email,
        name: profileInput.name,
        email_alerts_on: profileInput.emailAlertsOn,
        email_alerts_since: profileInput.emailAlertsOn
          ? current.email_alerts_on
            ? current.email_alerts_since
            : new Date().toISOString()
          : null,
        saved_program_ids: profileInput.savedProgramIds,
        saved_mobility_ids: profileInput.savedMobilityIds,
        saved_job_ids: profileInput.savedJobIds,
        applied_job_ids: profileInput.appliedJobIds,
      });
      res.json({
        name: saved.name,
        email: saved.email,
        emailAlertsOn: saved.email_alerts_on,
        savedProgramIds: saved.saved_program_ids,
        savedMobilityIds: saved.saved_mobility_ids,
        savedJobIds: saved.saved_job_ids,
        appliedJobIds: saved.applied_job_ids,
      });
    } catch (error) {
      console.error('Profile update failed:', error);
      res.status(503).json({ error: 'Your profile could not be saved. Please try again.' });
    }
  });

  router.post('/notifications/dispatch', async (req, res) => {
    const providedSecret = req.get('authorization')?.replace(/^Bearer\s+/i, '');
    if (!cronSecretMatches(providedSecret, process.env.PORTAL_CRON_SECRET)) {
      res.status(process.env.PORTAL_CRON_SECRET ? 401 : 503).json({
        error: process.env.PORTAL_CRON_SECRET
          ? 'Invalid notification dispatch credentials.'
          : 'Notification dispatch is not configured.',
      });
      return;
    }
    if (!process.env.RESEND_API_KEY || !process.env.RESEND_FROM_EMAIL) {
      res.status(503).json({ error: 'Email delivery is not configured.' });
      return;
    }
    try {
      const profiles = await getSubscribedProfiles();
      let sent = 0;
      for (const profile of profiles) {
        const savedIds = new Set(profile.saved_program_ids);
        const alertsSince = profile.email_alerts_since
          ? Date.parse(profile.email_alerts_since)
          : Number.POSITIVE_INFINITY;
        const matchingAlerts = CHANGE_ALERTS.filter(
          (alert) => {
            const detectedAt = Date.parse(`${alert.detectedAt.replace(' ', 'T')}:00Z`);
            return (
              alert.entity_type === 'program' &&
              savedIds.has(alert.entity_id) &&
              detectedAt > alertsSince &&
              detectedAt <= Date.now()
            );
          }
        );
        const reservedAlerts: typeof CHANGE_ALERTS = [];
        for (const alert of matchingAlerts) {
          const reserved = await reserveNotification(profile.user_id, alert.id);
          if (reserved) reservedAlerts.push(alert);
        }
        if (!reservedAlerts.length) continue;
        try {
          await sendAlertEmail(profile.email, profile.name, reservedAlerts);
          for (const alert of reservedAlerts) {
            await markNotificationSent(profile.user_id, alert.id);
          }
          sent += 1;
        } catch (error) {
          await Promise.all(
            reservedAlerts.map((alert) => deleteNotificationReservation(profile.user_id, alert.id))
          );
          throw error;
        }
      }
      res.json({ ok: true, sent });
    } catch (error) {
      console.error('Notification dispatch failed:', error);
      res.status(502).json({ error: 'One or more notifications could not be sent.' });
    }
  });

  router.post('/ai/smart-search', async (req, res) => {
    if (!takeAiAttempt(req, res)) return;
    try {
      const body = isRecord(req.body) ? req.body : {};
      const query = typeof body.query === 'string' ? body.query.trim() : '';
      if (!query) {
        res.status(400).json({ error: 'Search query is required.' });
        return;
      }
      if (query.length > 500) {
        res.status(400).json({ error: 'Search query must be 500 characters or fewer.' });
        return;
      }
      const parsed = await parseSmartSearchQuery(query, getLanguage(body.lang));
      res.json(parsed);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Smart search failed';
      console.error('[/api/ai/smart-search]', err);
      res.status(500).json({ error: message });
    }
  });

  router.post('/ai/assistant', async (req, res) => {
    if (!takeAiAttempt(req, res)) return;
    try {
      const body = isRecord(req.body) ? req.body : {};
      const question = typeof body.question === 'string' ? body.question.trim() : '';
      if (!question) {
        res.status(400).json({ error: 'Question is required.' });
        return;
      }
      if (question.length > 2000) {
        res.status(400).json({ error: 'Question must be 2,000 characters or fewer.' });
        return;
      }
      const result = await askGroundedAssistant(
        question,
        getLanguage(body.lang),
        sanitizeHistory(body.history)
      );
      res.json(result);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'AI assistant request failed';
      console.error('[/api/ai/assistant]', err);
      res.status(500).json({ error: message });
    }
  });

  return router;
}
