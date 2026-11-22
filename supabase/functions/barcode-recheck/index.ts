import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.95.0';
import { recheckBarcode } from '../_shared/barcode-references.mjs';
import { createCatalogClassifier, enrichCatalogProduct } from '../_shared/catalog-enrichment.mjs';
import { uniqueCatalogFusion } from '../../../catalog-scan-fusion-v68.mjs';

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
const classify = createCatalogClassifier(embed);

async function maintainCatalog(db: ReturnType<typeof createClient>, token: string) {
  const { data, error } = await db.rpc('claim_catalog_maintenance', { p_token: token });
  if (error) throw Error(error.code);
  const jobs = (data?.jobs ?? []) as { product_id: string; lease_id: string }[];
  const {data:directory,error:directoryError}=await db.from('brand_product_reference')
   .select('brand,product_line,segment,entry_kind').limit(500);
  if(directoryError)console.error('Worker brand directory unavailable',directoryError.code);
  const references=directory||[];
  const runs = await Promise.allSettled(jobs.map(async job => {
    let retry = true;
    try {
      const { data: product, error } = await db.from('products').select('*')
        .eq('id', job.product_id).eq('active', true).maybeSingle();
      if (error) throw Error(error.code);
      if (!product) { retry = false; return false; }
      const result = await enrichCatalogProduct(db, product, { background: true, classify, references });
      retry = Boolean(result.retry);
      return result.updated === true;
    } finally {
      await db.rpc('finish_catalog_maintenance', { p_id: job.product_id, p_lease: job.lease_id, p_retry: retry });
    }
  }));
  const failed = runs.filter(run => run.status === 'rejected').length;
  if (failed) console.error('Catalog maintenance failed', failed);
  return { checked: jobs.length, updated: runs.filter(run => run.status === 'fulfilled' && run.value).length, merged: data?.merged ?? 0, failed };
}

Deno.serve(async (request: Request) => {
  if (request.method !== 'POST') return Response.json({ error: 'Use POST' }, { status: 405 });
  const token = request.headers.get('x-barcode-worker') ?? '';
  if (!/^[a-f0-9]{64}$/.test(token)) return Response.json({ error: 'Unauthorized' }, { status: 401 });

  const url = Deno.env.get('SUPABASE_URL');
  const key = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
  if (!url || !key) return Response.json({ error: 'Worker configuration missing' }, { status: 503 });
  const db = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
  // Launch approved catalog metadata reconciliation before Saved Scans.
  // Scans remain concurrent and are not rejected while catalog sources load.
  const catalogChecks = maintainCatalog(db, token).catch(error => {
    console.error('Catalog claim failed', error instanceof Error ? error.message : 'Unknown error');
    return { checked: 0, updated: 0, merged: 0, failed: 1 };
  });
  const { data, error } = await db.rpc('claim_saved_barcode_scans', { p_token: token });
  if (error) {
    if (error.code === '42501') return Response.json({ error: 'Unauthorized' }, { status: 401 });
    console.error('Barcode claim failed', error.code);
    return Response.json({ error: 'Cannot claim scans' }, { status: 503 });
  }

  const jobs = (data ?? []) as Job[];
  // Catalog contents are read once, not once per Saved Scan.
  const {data: approvedProducts,error: catalogError} = jobs.length
    ? await db.from('products').select('id,name,brand,pack_size,barcode,active,merged_into')
      .eq('active',true).is('merged_into',null).limit(2000)
    : {data:[],error:null};
  if(catalogError)console.error('Verified scan catalog lookup failed',catalogError.code);
  const barcodeChecks = Promise.allSettled(jobs.map(async job => {
    const productId = job.catalog_ids.length === 1 ? job.catalog_ids[0] : null;
    const result = productId ? { status: 'catalog', candidates: [] } : await recheckBarcode(job, { embed });
    if(!productId&&!catalogError&&result.status==='reference'){
      const fusion=uniqueCatalogFusion(job,result.candidates,approvedProducts||[]);
      if(fusion){
        const {data:merged,error:mergeError}=await db.rpc('apply_saved_scan_catalog_fusion_v68',{
          p_token:token,p_barcode_key:job.barcode_key,p_product_id:fusion.product.id,
          p_reference_code:job.barcode,p_reference_name:fusion.evidence.product_name,
          p_reference_pack:fusion.product.pack_size
        });
        if(mergeError)console.error('Catalog barcode fusion rejected',mergeError.code);
        if(merged===true)return true;
      }
    }
    const { data: saved, error } = await db.rpc('finish_saved_barcode_scan', {
      p_key: job.barcode_key, p_lease: job.lease_id, p_status: result.status,
      p_candidates: result.candidates, p_product_id: productId,
    });
    if (error) throw error;
    return saved === true;
  }));

  const [completed, catalog] = await Promise.all([barcodeChecks, catalogChecks]);
  const failures = completed.filter(job => job.status === 'rejected').length;
  if (failures) console.error('Barcode completion failed', failures);
  return Response.json({ claimed: jobs.length, completed: completed.filter(job => job.status === 'fulfilled' && job.value).length, catalog },
    { status: failures || catalog.failed ? 503 : 200 });
});
