import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.95.0';
import { recheckBarcode } from '../_shared/barcode-references.mjs';

type Job = {
  barcode_key: string;
  barcode: string;
  hint: string;
  attempts: number;
  lease_id: string;
  catalog_ids: string[];
};

declare const Supabase: { ai: { Session: new (name: string) => {
  run(text: string, options: { mean_pool: boolean; normalize: boolean }): Promise<number[]>;
} } };

let model: InstanceType<typeof Supabase.ai.Session> | undefined;
const embed = (text: string) => {
  model ??= new Supabase.ai.Session('gte-small');
  return model.run(text, { mean_pool: true, normalize: true });
};

Deno.serve(async (request: Request) => {
  if (request.method !== 'POST') return Response.json({ error: 'Use POST' }, { status: 405 });
  const token = request.headers.get('x-barcode-worker') ?? '';
  if (!/^[a-f0-9]{64}$/.test(token)) return Response.json({ error: 'Unauthorized' }, { status: 401 });

  const url = Deno.env.get('SUPABASE_URL');
  const key = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
  if (!url || !key) return Response.json({ error: 'Worker configuration missing' }, { status: 503 });
  const db = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
  const { data, error } = await db.rpc('claim_saved_barcode_scans', { p_token: token });
  if (error) {
    if (error.code === '42501') return Response.json({ error: 'Unauthorized' }, { status: 401 });
    console.error('Barcode claim failed', error.code);
    return Response.json({ error: 'Cannot claim scans' }, { status: 503 });
  }

  const jobs = (data ?? []) as Job[];
  const completed = await Promise.allSettled(jobs.map(async job => {
    const productId = job.catalog_ids.length === 1 ? job.catalog_ids[0] : null;
    const result = productId ? { status: 'catalog', candidates: [] } : await recheckBarcode(job, { embed });
    const { data: saved, error } = await db.rpc('finish_saved_barcode_scan', {
      p_key: job.barcode_key, p_lease: job.lease_id, p_status: result.status,
      p_candidates: result.candidates, p_product_id: productId,
    });
    if (error) throw error;
    return saved === true;
  }));
  const failures = completed.filter(job => job.status === 'rejected').length;
  if (failures) console.error('Barcode completion failed', failures);
  return Response.json({ claimed: jobs.length, completed: completed.filter(job => job.status === 'fulfilled' && job.value).length },
    { status: failures ? 503 : 200 });
});
