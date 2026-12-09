import { createClient } from '@supabase/supabase-js';
import {
  DISEASE_CATALOG,
  SAMPLE_SYNTHETIC_VCF,
  parseVcfText,
  calculateRiskAssessments,
} from './geneticsEngine';

const API_BASE = (import.meta.env.VITE_API_BASE_URL || '').trim();
const SUPABASE_URL = (import.meta.env.VITE_SUPABASE_URL || '').trim();
const SUPABASE_ANON_KEY = (import.meta.env.VITE_SUPABASE_ANON_KEY || '').trim();

const hasBackend = Boolean(API_BASE);
const hasSupabase =
  Boolean(SUPABASE_URL) &&
  Boolean(SUPABASE_ANON_KEY) &&
  !SUPABASE_URL.includes('your-project-id') &&
  !SUPABASE_ANON_KEY.includes('your-supabase');

export const supabase = hasSupabase ? createClient(SUPABASE_URL, SUPABASE_ANON_KEY) : null;

export function getStorageMode() {
  if (hasBackend) return { mode: 'fastapi', label: 'Connected to Cloud FastAPI + Database' };
  if (hasSupabase) return { mode: 'supabase', label: 'Connected to Supabase Cloud PostgreSQL (RLS)' };
  return {
    mode: 'sandbox',
    label: 'Browser Sandbox Mode (Configure VITE_SUPABASE_URL or VITE_API_BASE_URL for Cloud DB sync)',
  };
}

// ============================================================================
// 1. FASTAPI TRANSPORT
// ============================================================================
async function httpRequest(endpoint, options = {}) {
  const token = localStorage.getItem('generisk_token');
  const headers = { ...options.headers };

  if (token) headers['Authorization'] = `Bearer ${token}`;
  if (!(options.body instanceof FormData) && !headers['Content-Type']) {
    headers['Content-Type'] = 'application/json';
  }

  const response = await fetch(`${API_BASE}${endpoint}`, { ...options, headers });

  if (response.status === 401) {
    localStorage.removeItem('generisk_token');
    localStorage.removeItem('generisk_user');
    if (!window.location.hash.includes('/login') && !window.location.hash.includes('/register')) {
      window.location.hash = '#/login?expired=true';
    }
  }
  if (response.status === 204) return null;

  const data = await response.json().catch(() => null);
  if (!response.ok) {
    throw new Error(data?.detail || response.statusText || 'Request failed');
  }
  return data;
}

// ============================================================================
// 2. BROWSER SANDBOX STORE (used only when neither FastAPI nor Supabase is configured)
// ============================================================================
const SANDBOX_DB_KEY = 'generisk_sandbox_db_v1';

function loadSandboxDb() {
  try {
    const raw = localStorage.getItem(SANDBOX_DB_KEY);
    if (raw) return JSON.parse(raw);
  } catch (_) {}
  return { users: {}, lifestyles: {}, family: {}, files: {}, assessments: {} };
}

function saveSandboxDb(db) {
  localStorage.setItem(SANDBOX_DB_KEY, JSON.stringify(db));
}

function getSandboxUserId() {
  const user = JSON.parse(localStorage.getItem('generisk_user') || 'null');
  if (!user?.id) throw new Error('Authentication required');
  return user.id;
}

// ============================================================================
// 3. SUPABASE DIRECT HELPERS (strictly scoped by auth.uid() & RLS)
// ============================================================================
async function getSupabaseUser() {
  const { data: sessionData } = await supabase.auth.getSession();
  if (sessionData?.session?.user) {
    return sessionData.session.user;
  }
  const { data, error } = await supabase.auth.getUser();
  if (error || !data?.user) throw new Error('Authentication required');
  return data.user;
}

// ============================================================================
// UNIFIED API EXPORT
// ============================================================================
export const api = {
  // --- Auth ---
  register: async ({ email, password, full_name, display_name, consent_given = true }) => {
    if (hasBackend) {
      return httpRequest('/auth/register', {
        method: 'POST',
        body: JSON.stringify({ email, password, full_name, display_name, consent_given }),
      });
    }
    if (hasSupabase) {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: { data: { full_name: full_name || '', display_name: display_name || email.split('@')[0] } },
      });
      if (error) throw new Error(error.message);
      const userId = data.user.id;
      const now = new Date().toISOString();
      const profile = {
        id: userId,
        email: email.toLowerCase(),
        full_name: full_name || '',
        display_name: display_name || email.split('@')[0],
        created_at: now,
        updated_at: now,
      };
      if (data.session) {
        await supabase.from('profiles').upsert(profile);
        await supabase.from('consent_records').insert({
          user_id: userId,
          consent_type: 'genetic_data_processing',
          granted: Boolean(consent_given),
          policy_version: 'v1.0',
        });
      }
      if (!data.session) {
        return {
          access_token: null,
          email_confirmation_required: true,
          token_type: 'bearer',
          user: profile,
        };
      }
      return { access_token: data.session.access_token, token_type: 'bearer', user: profile };
    }

    // Sandbox
    const db = loadSandboxDb();
    const cleanEmail = email.toLowerCase().trim();
    if (db.users[cleanEmail]) throw new Error('An account with this email address already exists');
    const id = crypto.randomUUID ? crypto.randomUUID() : `usr-${Date.now()}`;
    const now = new Date().toISOString();
    const profile = {
      id,
      email: cleanEmail,
      full_name: full_name || '',
      display_name: display_name || cleanEmail.split('@')[0],
      date_of_birth: null,
      biological_sex: null,
      ethnicity: null,
      phone: null,
      created_at: now,
      updated_at: now,
    };
    db.users[cleanEmail] = { id, password, profile };
    saveSandboxDb(db);
    return { access_token: `sandbox-jwt-${id}`, token_type: 'bearer', user: profile };
  },

  login: async ({ email, password }) => {
    if (hasBackend) {
      return httpRequest('/auth/login', { method: 'POST', body: JSON.stringify({ email, password }) });
    }
    if (hasSupabase) {
      const { data, error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) throw new Error(error.message);
      const { data: profile } = await supabase.from('profiles').select('*').eq('id', data.user.id).maybeSingle();
      return {
        access_token: data.session.access_token,
        token_type: 'bearer',
        user: profile || { id: data.user.id, email: data.user.email, display_name: data.user.email.split('@')[0] },
      };
    }

    const db = loadSandboxDb();
    const cleanEmail = email.toLowerCase().trim();
    const rec = db.users[cleanEmail];
    if (!rec || rec.password !== password) throw new Error('Incorrect email or password');
    return { access_token: `sandbox-jwt-${rec.id}`, token_type: 'bearer', user: rec.profile };
  },

  getMe: async () => {
    if (hasBackend) return httpRequest('/auth/me');
    if (hasSupabase) {
      const user = await getSupabaseUser();
      const { data } = await supabase.from('profiles').select('*').eq('id', user.id).maybeSingle();
      return data || { id: user.id, email: user.email, display_name: user.email.split('@')[0] };
    }
    const uid = getSandboxUserId();
    const db = loadSandboxDb();
    const found = Object.values(db.users).find((u) => u.id === uid);
    if (!found) throw new Error('Session invalid');
    return found.profile;
  },

  logout: async () => {
    if (hasBackend) return httpRequest('/auth/logout', { method: 'POST' });
    if (hasSupabase) await supabase.auth.signOut();
    return { message: 'Logged out successfully' };
  },

  requestPasswordReset: async (email) => {
    if (hasBackend) return httpRequest('/auth/password-reset-request', { method: 'POST', body: JSON.stringify({ email }) });
    if (hasSupabase) {
      await supabase.auth.resetPasswordForEmail(email);
      return { message: 'If this email is registered, password reset instructions have been sent.' };
    }
    return { message: 'If this email is registered in our system, password reset instructions have been sent.' };
  },

  confirmPasswordReset: async (body) => {
    if (hasBackend) return httpRequest('/auth/password-reset-confirm', { method: 'POST', body: JSON.stringify(body) });
    return { message: 'Password reset instructions processed.' };
  },

  // --- Profile ---
  getProfile: async () => {
    if (hasBackend) return httpRequest('/profile');
    return api.getMe();
  },

  updateProfile: async (updates) => {
    if (hasBackend) return httpRequest('/profile', { method: 'PUT', body: JSON.stringify(updates) });
    if (hasSupabase) {
      const user = await getSupabaseUser();
      const { data, error } = await supabase
        .from('profiles')
        .update({ ...updates, updated_at: new Date().toISOString() })
        .eq('id', user.id)
        .select()
        .single();
      if (error) throw new Error(error.message);
      return data;
    }
    const uid = getSandboxUserId();
    const db = loadSandboxDb();
    const found = Object.values(db.users).find((u) => u.id === uid);
    if (!found) throw new Error('Profile not found');
    found.profile = { ...found.profile, ...updates, updated_at: new Date().toISOString() };
    saveSandboxDb(db);
    return found.profile;
  },

  // --- Lifestyle ---
  getLifestyle: async () => {
    if (hasBackend) return httpRequest('/lifestyle');
    if (hasSupabase) {
      const user = await getSupabaseUser();
      const { data } = await supabase
        .from('lifestyle_assessments')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })
        .limit(1)
        .maybeSingle();
      return data || null;
    }
    const uid = getSandboxUserId();
    const list = loadSandboxDb().lifestyles[uid] || [];
    return list.length ? list[list.length - 1] : null;
  },

  saveLifestyle: async (body) => {
    if (hasBackend) return httpRequest('/lifestyle', { method: 'POST', body: JSON.stringify(body) });
    if (hasSupabase) {
      const user = await getSupabaseUser();
      const { data, error } = await supabase
        .from('lifestyle_assessments')
        .insert({ ...body, user_id: user.id })
        .select()
        .single();
      if (error) throw new Error(error.message);
      return data;
    }
    const uid = getSandboxUserId();
    const db = loadSandboxDb();
    const record = { ...body, id: `life-${Date.now()}`, user_id: uid, created_at: new Date().toISOString() };
    db.lifestyles[uid] = [...(db.lifestyles[uid] || []), record];
    saveSandboxDb(db);
    return record;
  },

  // --- Family History ---
  getFamilyHistory: async () => {
    if (hasBackend) return httpRequest('/family-history');
    if (hasSupabase) {
      const user = await getSupabaseUser();
      const { data, error } = await supabase
        .from('family_history')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });
      if (error) throw new Error(error.message);
      return data || [];
    }
    const uid = getSandboxUserId();
    return loadSandboxDb().family[uid] || [];
  },

  addFamilyMember: async (body) => {
    if (hasBackend) return httpRequest('/family-history', { method: 'POST', body: JSON.stringify(body) });
    if (hasSupabase) {
      const user = await getSupabaseUser();
      const { data, error } = await supabase
        .from('family_history')
        .insert({ ...body, user_id: user.id })
        .select()
        .single();
      if (error) throw new Error(error.message);
      return data;
    }
    const uid = getSandboxUserId();
    const db = loadSandboxDb();
    const record = { ...body, id: `fam-${Date.now()}`, user_id: uid, created_at: new Date().toISOString() };
    db.family[uid] = [record, ...(db.family[uid] || [])];
    saveSandboxDb(db);
    return record;
  },

  deleteFamilyMember: async (id) => {
    if (hasBackend) return httpRequest(`/family-history/${id}`, { method: 'DELETE' });
    if (hasSupabase) {
      const user = await getSupabaseUser();
      const { error } = await supabase.from('family_history').delete().eq('id', id).eq('user_id', user.id);
      if (error) throw new Error(error.message);
      return null;
    }
    const uid = getSandboxUserId();
    const db = loadSandboxDb();
    db.family[uid] = (db.family[uid] || []).filter((r) => r.id !== id);
    saveSandboxDb(db);
    return null;
  },

  // --- Genetics & VCF ---
  uploadVcf: async (formData) => {
    if (hasBackend) return httpRequest('/genetics/upload', { method: 'POST', body: formData });

    const file = formData.get('file');
    const assembly = formData.get('genome_assembly') || 'GRCh38';
    const text = await file.text();
    const parsed = parseVcfText(text, assembly);
    const now = new Date().toISOString();
    const fileId = crypto.randomUUID ? crypto.randomUUID() : `vcf-${Date.now()}`;

    if (hasSupabase) {
      const user = await getSupabaseUser();
      const storagePath = `${user.id}/${fileId}_${file.name}`;
      await supabase.storage.from('genetic-files').upload(storagePath, file, { upsert: false });
      const { data, error } = await supabase
        .from('genetic_file_metadata')
        .insert({
          id: fileId,
          user_id: user.id,
          filename: file.name,
          file_size_bytes: file.size,
          genome_assembly: parsed.assembly,
          storage_path: storagePath,
          status: 'completed',
          total_variants_detected: parsed.valid_variants,
          annotated_variants_count: parsed.annotated_findings_count,
          processing_started_at: now,
          processing_completed_at: now,
        })
        .select()
        .single();
      if (error) throw new Error(error.message);
      // Cache parsed findings locally by fileId for immediate evaluation
      sessionStorage.setItem(`generisk_vcf_findings_${fileId}`, JSON.stringify({ parsed }));
      return data;
    }

    const uid = getSandboxUserId();
    const db = loadSandboxDb();
    const record = {
      id: fileId,
      user_id: uid,
      filename: file.name,
      file_size_bytes: file.size,
      genome_assembly: parsed.assembly,
      status: 'completed',
      total_variants_detected: parsed.valid_variants,
      annotated_variants_count: parsed.annotated_findings_count,
      _summary: parsed,
      created_at: now,
    };
    db.files[uid] = [...(db.files[uid] || []), record];
    saveSandboxDb(db);
    return record;
  },

  getGeneticFiles: async () => {
    if (hasBackend) return httpRequest('/genetics/files');
    if (hasSupabase) {
      const user = await getSupabaseUser();
      const { data } = await supabase
        .from('genetic_file_metadata')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: true });
      return data || [];
    }
    const uid = getSandboxUserId();
    return loadSandboxDb().files[uid] || [];
  },

  getFileMetadata: async (id) => {
    if (hasBackend) return httpRequest(`/genetics/files/${id}`);
    if (hasSupabase) {
      const user = await getSupabaseUser();
      const { data, error } = await supabase
        .from('genetic_file_metadata')
        .select('*')
        .eq('id', id)
        .eq('user_id', user.id)
        .single();
      if (error) throw new Error('Genetic file not found');
      return data;
    }
    const uid = getSandboxUserId();
    const f = (loadSandboxDb().files[uid] || []).find((x) => x.id === id);
    if (!f) throw new Error('Genetic file not found');
    return f;
  },

  getFileSummary: async (id) => {
    if (hasBackend) return httpRequest(`/genetics/files/${id}/summary`);
    if (hasSupabase) {
      const meta = await api.getFileMetadata(id);
      const cached = JSON.parse(sessionStorage.getItem(`generisk_vcf_findings_${id}`) || 'null');
      if (cached?.parsed) return cached.parsed;
      return {
        total_parsed: meta.total_variants_detected,
        valid_variants: meta.total_variants_detected,
        skipped_records: 0,
        ti_tv_ratio: 2.0,
        annotated_findings_count: meta.annotated_variants_count,
        assembly: meta.genome_assembly,
      };
    }
    const meta = await api.getFileMetadata(id);
    return meta._summary;
  },

  getSampleVcf: async () => {
    if (hasBackend) {
      const res = await fetch(`${API_BASE}/genetics/sample-vcf`);
      if (res.ok) return res.text();
    }
    return SAMPLE_SYNTHETIC_VCF;
  },

  // --- Diseases ---
  getDiseases: async () => {
    if (hasBackend) return httpRequest('/diseases');
    return Object.values(DISEASE_CATALOG).map((d) => ({
      id: d.id,
      name: d.name,
      category: d.category,
      key_genes: d.key_genes,
      overview: d.overview,
    }));
  },

  getDiseaseDetail: async (id) => {
    if (hasBackend) return httpRequest(`/diseases/${id}`);
    const d = DISEASE_CATALOG[id];
    if (!d) throw new Error('Disease not found');
    return d;
  },

  // --- Risk Engine ---
  evaluateRisk: async (body = {}) => {
    if (hasBackend) return httpRequest('/risk/evaluate', { method: 'POST', body: JSON.stringify(body) });

    const lifestyle = await api.getLifestyle();
    const familyHistory = await api.getFamilyHistory();
    const files = await api.getGeneticFiles();
    const fileId = body.file_id || (files.length ? files[files.length - 1].id : null);

    let findings = [];
    if (fileId) {
      const summary = await api.getFileSummary(fileId).catch(() => null);
      findings = summary?.findings || [];
    }

    if (hasSupabase) {
      const user = await getSupabaseUser();
      const assessments = calculateRiskAssessments({
        userId: user.id,
        fileId,
        findings,
        lifestyle,
        familyHistory,
      });

      for (const a of assessments) {
        await supabase.from('risk_assessments').insert({
          id: a.id,
          user_id: user.id,
          file_id: a.file_id,
          disease_id: a.disease_id,
          model_version_id: a.model_version_id,
          risk_category: a.risk_category,
          relative_risk_ratio: a.relative_risk_ratio,
          absolute_risk_percent: a.absolute_risk_percent,
          population_baseline_percent: a.population_baseline_percent,
          confidence_level: a.confidence_level,
          genetic_contribution_summary: a.genetic_contribution_summary,
          lifestyle_contribution_summary: a.lifestyle_contribution_summary,
          family_history_contribution_summary: a.family_history_contribution_summary,
          contributing_factors: a.contributing_factors,
          clinical_limitations: a.clinical_limitations,
          actionable_recommendations: a.actionable_recommendations,
        });
        if (a.findings?.length) {
          await supabase.from('risk_assessment_findings').insert(
            a.findings.map((f) => ({
              assessment_id: a.id,
              variant_id: f.variant_id,
              gene_symbol: f.gene_symbol,
              chromosome: f.chromosome,
              position: f.position,
              reference_allele: f.reference_allele,
              alternate_allele: f.alternate_allele,
              user_genotype: f.user_genotype,
              clinical_significance: f.clinical_significance,
              source_database: f.source_database,
              odds_ratio: f.odds_ratio,
              effect_description: f.effect_description,
              pubmed_citation: f.pubmed_citation,
            }))
          );
        }
      }
      return assessments;
    }

    const uid = getSandboxUserId();
    const db = loadSandboxDb();
    const assessments = calculateRiskAssessments({ userId: uid, fileId, findings, lifestyle, familyHistory });
    db.assessments[uid] = [...assessments, ...(db.assessments[uid] || [])];
    saveSandboxDb(db);
    return assessments;
  },

  getAssessments: async () => {
    if (hasBackend) return httpRequest('/risk/assessments');
    if (hasSupabase) {
      const user = await getSupabaseUser();
      const { data } = await supabase
        .from('risk_assessments')
        .select('*, risk_assessment_findings(*)')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });
      return (data || []).map((r) => ({
        ...r,
        disease_name: DISEASE_CATALOG[r.disease_id]?.name || r.disease_id,
        findings: r.risk_assessment_findings || [],
      }));
    }
    const uid = getSandboxUserId();
    return loadSandboxDb().assessments[uid] || [];
  },

  // --- Privacy & Account ---
  exportPersonalData: async () => {
    if (hasBackend) return httpRequest('/user/export');
    const [profile, lifestyle, family, files, assessments] = await Promise.all([
      api.getProfile(),
      api.getLifestyle(),
      api.getFamilyHistory(),
      api.getGeneticFiles(),
      api.getAssessments(),
    ]);
    return {
      export_metadata: { platform: 'GeneRisk Platform', exported_at: new Date().toISOString(), user_id: profile.id },
      profile,
      lifestyle_history: lifestyle ? [lifestyle] : [],
      family_history: family,
      uploaded_genetic_files: files,
      risk_assessments: assessments,
    };
  },

  deleteAccount: async () => {
    if (hasBackend) return httpRequest('/user/account', { method: 'DELETE' });
    if (hasSupabase) {
      const user = await getSupabaseUser();
      await supabase.from('profiles').delete().eq('id', user.id);
      await supabase.auth.signOut();
      return { status: 'success' };
    }
    const uid = getSandboxUserId();
    const db = loadSandboxDb();
    for (const email of Object.keys(db.users)) {
      if (db.users[email].id === uid) delete db.users[email];
    }
    delete db.lifestyles[uid];
    delete db.family[uid];
    delete db.files[uid];
    delete db.assessments[uid];
    saveSandboxDb(db);
    return { status: 'success' };
  },
};
