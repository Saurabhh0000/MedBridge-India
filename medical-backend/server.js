import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import { createClient } from '@supabase/supabase-js';

const app = express();
const PORT = process.env.PORT || 5000;

app.use(
  cors({
    origin: process.env.FRONTEND_ORIGIN || 'http://localhost:5173',
  })
);
app.use(express.json({ limit: '2mb' }));

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
const isConfigured = Boolean(
  supabaseUrl &&
    supabaseServiceKey &&
    !supabaseUrl.includes('your-project-id') &&
    !supabaseServiceKey.includes('your-service-role-key')
);

const supabase = isConfigured
  ? createClient(supabaseUrl, supabaseServiceKey, {
      auth: { persistSession: false },
    })
  : null;

app.get('/api/health', (_req, res) => {
  res.json({
    ok: true,
    service: 'medbridge-backend',
    supabaseConfigured: isConfigured,
    timestamp: new Date().toISOString(),
  });
});

app.get('/api/hospitals', async (_req, res) => {
  if (!supabase) {
    return res.status(503).json({
      error: 'Supabase is not configured. Set SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in .env.',
    });
  }

  const { data, error } = await supabase
    .from('hospitals')
    .select('*')
    .eq('is_active', true)
    .order('name');

  if (error) {
    return res.status(500).json({ error: error.message });
  }
  return res.json({ hospitals: data });
});

app.post('/api/inquiries', async (req, res) => {
  if (!supabase) {
    return res.status(503).json({
      error: 'Supabase is not configured. Set SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in .env.',
    });
  }

  const payload = req.body;
  if (!payload?.full_name || !payload?.email || !payload?.consent_privacy || !payload?.consent_medical_sharing) {
    return res.status(400).json({
      error: 'Missing required patient fields or explicit privacy/medical sharing consent.',
    });
  }

  const { data, error } = await supabase
    .from('patient_inquiries')
    .insert([payload])
    .select('id, reference_id, status, submitted_at')
    .single();

  if (error) {
    return res.status(400).json({ error: error.message });
  }

  return res.status(201).json({ inquiry: data });
});

app.get('/api/inquiries/track', async (req, res) => {
  if (!supabase) {
    return res.status(503).json({
      error: 'Supabase is not configured. Set SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in .env.',
    });
  }

  const { referenceId, email } = req.query;
  if (!referenceId || !email) {
    return res.status(400).json({ error: 'Both referenceId and email query parameters are required.' });
  }

  const { data, error } = await supabase.rpc('lookup_inquiry_status', {
    p_reference_id: String(referenceId).trim(),
    p_email: String(email).trim(),
  });

  if (error) {
    return res.status(500).json({ error: error.message });
  }

  if (!data || data.length === 0) {
    return res.status(404).json({ error: 'No matching patient inquiry found.' });
  }

  return res.json({ inquiry: data[0] });
});

app.listen(PORT, () => {
  console.log(`MedBridge backend listening on http://localhost:${PORT}`);
});
