import 'dotenv/config';
import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const IS_PROD = process.env.NODE_ENV === 'production';

const ALLOWED_IMAGE_MIME = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/heic',
  'image/heif',
]);
const ALLOWED_MIME = new Set([...ALLOWED_IMAGE_MIME, 'application/pdf']);
const MAX_FILE_BYTES = 10 * 1024 * 1024; // 10 MB

interface CatalogInput {
  name: string;
  category: string;
  last_rate: number | null;
}

const JOB_CARD_SCHEMA = {
  type: 'object',
  properties: {
    customer_name: { type: 'string', description: 'Customer full name, or empty string if not visible.' },
    customer_phone: { type: 'string', description: '10-digit Indian phone number (digits only), or empty string.' },
    customer_address: { type: 'string', description: 'Customer address, or empty string.' },
    customer_email: { type: 'string', description: 'Customer email address, or empty string.' },
    vehicle_reg: { type: 'string', description: 'Vehicle registration number in uppercase, e.g. KA 03 AB 1234, or empty string.' },
    vehicle_model: { type: 'string', description: 'Vehicle make and model, e.g. Hyundai i20, Maruti Swift, or empty string.' },
    km: { type: 'string', description: 'Odometer KM reading as digits only, or empty string.' },
    date_received: { type: 'string', description: 'Date received in YYYY-MM-DD format if visible, else empty string.' },
    date_delivered: { type: 'string', description: 'Date delivered in YYYY-MM-DD format if visible, else empty string.' },
    bill_type: { type: 'string', description: 'Estimate, Cash Bill, or empty string if unclear.' },
    technician: { type: 'string', description: 'Technician/mechanic name if listed, else empty string.' },
    adviser: { type: 'string', description: 'Service adviser name if listed, else empty string.' },
    checkup_due: { type: 'string', description: 'Next check-up due note/date if visible, else empty string.' },
    service_due: { type: 'string', description: 'Next service due note/date if visible, else empty string.' },
    customer_problems: {
      type: 'array',
      items: { type: 'string' },
      description: 'Customer-reported complaints or problems written on the job card.',
    },
    adviser_problems: {
      type: 'array',
      items: { type: 'string' },
      description: 'Adviser inspection findings, recommended checks, or diagnosed problems.',
    },
    notes: { type: 'string', description: 'Any extra remarks or instructions on the document.' },
    items: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          particulars: { type: 'string', description: 'Part or work item name.' },
          matched_catalog_name: {
            type: 'string',
            description: 'Exact name from the provided Parts List catalog if this item matches or corresponds to a catalog item; otherwise empty string.',
          },
          qty: { type: 'number', description: 'Quantity (default 1 if not written).' },
          rate: { type: 'number', description: 'Unit part rate in rupees written on document, or 0 if not written.' },
          labour: { type: 'number', description: 'Labour charge in rupees written on document, or 0 if not written.' },
        },
        required: ['particulars', 'matched_catalog_name', 'qty', 'rate', 'labour'],
      },
      description: 'Parts, replacements, and service work items identified from the job card/bill and problems.',
    },
    unclear_notes: {
      type: 'array',
      items: { type: 'string' },
      description: 'Short plain-English warnings for any handwritten text or numbers that were hard to read and should be checked by staff.',
    },
  },
  required: [
    'customer_name',
    'customer_phone',
    'customer_address',
    'customer_email',
    'vehicle_reg',
    'vehicle_model',
    'km',
    'date_received',
    'date_delivered',
    'bill_type',
    'technician',
    'adviser',
    'checkup_due',
    'service_due',
    'customer_problems',
    'adviser_problems',
    'notes',
    'items',
    'unclear_notes',
  ],
};

function sanitizeCatalog(raw: unknown): CatalogInput[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .slice(0, 300)
    .map((entry) => {
      const obj = (entry && typeof entry === 'object' ? entry : {}) as Record<string, unknown>;
      const name = typeof obj.name === 'string' ? obj.name.trim().slice(0, 120) : '';
      const category = typeof obj.category === 'string' ? obj.category.trim().slice(0, 40) : 'Part';
      const num =
        typeof obj.last_rate === 'number' && Number.isFinite(obj.last_rate) && obj.last_rate >= 0
          ? obj.last_rate
          : null;
      return { name, category, last_rate: num };
    })
    .filter((entry) => entry.name.length > 0);
}

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') return null;
  return new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
  });
}

function estimateBase64Bytes(b64: string): number {
  const padding = b64.endsWith('==') ? 2 : b64.endsWith('=') ? 1 : 0;
  return Math.max(0, Math.floor((b64.length * 3) / 4) - padding);
}

function sanitizeOutput(raw: Record<string, unknown>, catalog: CatalogInput[]) {
  const catalogByLower = new Map(catalog.map((c) => [c.name.toLowerCase(), c]));

  const str = (v: unknown) => (typeof v === 'string' ? v.trim() : '');
  const strArr = (v: unknown) =>
    Array.isArray(v)
      ? v.map((item) => (typeof item === 'string' ? item.trim() : '')).filter(Boolean).slice(0, 30)
      : [];

  const phoneDigits = str(raw.customer_phone).replace(/\D/g, '').slice(-10);
  const kmDigits = str(raw.km).replace(/\D/g, '');
  const billTypeRaw = str(raw.bill_type).toLowerCase();
  const billType =
    billTypeRaw === 'estimate'
      ? 'Estimate'
      : billTypeRaw === 'cash bill'
        ? 'Cash Bill'
        : '';

  const isoDate = (v: unknown) => {
    const s = str(v);
    return /^\d{4}-\d{2}-\d{2}$/.test(s) ? s : '';
  };

  const rawItems = Array.isArray(raw.items) ? raw.items : [];
  const items = rawItems
    .slice(0, 60)
    .map((entry) => {
      const obj = (entry && typeof entry === 'object' ? entry : {}) as Record<string, unknown>;
      const rawParticulars = str(obj.particulars);
      const matchedName = str(obj.matched_catalog_name);
      const catalogMatch = matchedName ? catalogByLower.get(matchedName.toLowerCase()) : undefined;

      const qtyNum = Number(obj.qty);
      const rateNum = Number(obj.rate);
      const labourNum = Number(obj.labour);

      const qty = Number.isFinite(qtyNum) && qtyNum > 0 ? Math.round(qtyNum * 100) / 100 : 1;
      const docRate = Number.isFinite(rateNum) && rateNum > 0 ? Math.round(rateNum * 100) / 100 : 0;
      const labour = Number.isFinite(labourNum) && labourNum > 0 ? Math.round(labourNum * 100) / 100 : 0;

      // Prefer exact written rate from the uploaded bill; otherwise auto-fill last rate from database
      const finalRate = docRate > 0 ? docRate : catalogMatch?.last_rate ?? 0;

      return {
        particulars: catalogMatch ? catalogMatch.name : rawParticulars,
        matched_catalog_name: catalogMatch ? catalogMatch.name : '',
        matched_from_db: Boolean(catalogMatch),
        rate_from_db: docRate === 0 && Boolean(catalogMatch?.last_rate),
        qty,
        rate: finalRate,
        labour,
      };
    })
    .filter((item) => item.particulars.length > 0);

  return {
    customer_name: str(raw.customer_name),
    customer_phone: phoneDigits.length === 10 ? phoneDigits : str(raw.customer_phone).replace(/\D/g, ''),
    customer_address: str(raw.customer_address),
    customer_email: str(raw.customer_email),
    vehicle_reg: str(raw.vehicle_reg).toUpperCase().replace(/\s+/g, ' '),
    vehicle_model: str(raw.vehicle_model),
    km: kmDigits,
    date_received: isoDate(raw.date_received),
    date_delivered: isoDate(raw.date_delivered),
    bill_type: billType,
    technician: str(raw.technician),
    adviser: str(raw.adviser),
    checkup_due: str(raw.checkup_due),
    service_due: str(raw.service_due),
    customer_problems: strArr(raw.customer_problems),
    adviser_problems: strArr(raw.adviser_problems),
    notes: str(raw.notes),
    items,
    unclear_notes: strArr(raw.unclear_notes),
  };
}

const app = express();
app.use(express.json({ limit: '16mb' }));

app.post('/api/analyze-job-card', async (req, res) => {
  try {
    const ai = getGeminiClient();
    if (!ai) {
      res.status(503).json({
        error:
          'Job card scanning is not ready yet. Please make sure GEMINI_API_KEY is configured in Settings -> Secrets.',
      });
      return;
    }

    const body = (req.body && typeof req.body === 'object' ? req.body : {}) as Record<string, unknown>;
    const fileBase64 = typeof body.fileBase64 === 'string' ? body.fileBase64.trim() : '';
    const mimeType = typeof body.mimeType === 'string' ? body.mimeType.trim().toLowerCase() : '';
    const catalog = sanitizeCatalog(body.partsCatalog);

    if (!fileBase64 || !mimeType) {
      res.status(400).json({ error: 'Please upload an image or PDF file first.' });
      return;
    }

    if (!ALLOWED_MIME.has(mimeType)) {
      res.status(400).json({
        error: 'Unsupported file type. Please upload a JPG, PNG, WebP, HEIC image, or a PDF file.',
      });
      return;
    }

    if (!/^[A-Za-z0-9+/=\s]+$/.test(fileBase64)) {
      res.status(400).json({ error: 'Invalid uploaded file data. Please try uploading again.' });
      return;
    }

    const cleanBase64 = fileBase64.replace(/\s+/g, '');
    const byteSize = estimateBase64Bytes(cleanBase64);
    if (byteSize === 0 || byteSize > MAX_FILE_BYTES) {
      res.status(400).json({
        error: 'File is too large. Please upload an image or PDF under 10 MB.',
      });
      return;
    }

    const catalogText =
      catalog.length > 0
        ? catalog
            .map(
              (c) =>
                `- ${c.name} [${c.category}]${
                  c.last_rate !== null ? ` (last rate Rs. ${c.last_rate})` : ' (no rate)'
                }`
            )
            .join('\n')
        : 'No catalog items provided.';

    const systemInstruction = `You are a billing desk assistant for Hari Automobiles, a multi-brand car service centre in Bengaluru, India.
Carefully read the attached handwritten or printed job card, inspection sheet, or bill (image or PDF).
Extract every visible detail accurately:
1. Customer name, 10-digit Indian phone number (digits only), address, email.
2. Vehicle registration number (Indian format, uppercase e.g. KA 03 AB 1234), vehicle model, KM reading, received/delivered dates (YYYY-MM-DD if visible), bill type ("Estimate" or "Cash Bill" if indicated), technician, adviser, check-up due, service due.
3. Separate customer-reported complaints into "customer_problems" and adviser/inspector observations or diagnoses into "adviser_problems".
4. Extract all parts, replacements, and service work items into "items". Whenever an item written on the job card or implied clearly by a requested service/work matches an item in the Hari Automobiles Parts List below, set "matched_catalog_name" to the EXACT catalog item name from the list.
5. If a rate or labour figure is explicitly written on the document, extract it. If no rate is written for a matched item, return 0 (the server will apply the database last rate automatically).
6. Do NOT invent customer names, phone numbers, prices, or problems that are not supported by the document. If a handwritten word or number is blurry or uncertain, put a brief plain-English note in "unclear_notes" so the billing staff can verify it.
Return strictly valid JSON matching the requested schema.`;

    const promptText = `Analyze this uploaded Hari Automobiles job card / bill and extract all customer, vehicle, problem, adviser, and line-item details.

Hari Automobiles Parts & Work List (match items to exact names whenever appropriate):
${catalogText}`;

    const mediaBlock =
      mimeType === 'application/pdf'
        ? { type: 'document' as const, mime_type: 'application/pdf', data: cleanBase64 }
        : { type: 'image' as const, mime_type: mimeType, data: cleanBase64 };

    const interaction = await ai.interactions.create({
      model: 'gemini-helium',
      input: [mediaBlock, { type: 'text' as const, text: promptText }],
      system_instruction: systemInstruction,
      store: false,
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: JOB_CARD_SCHEMA,
      },
    });

    const jsonText = interaction.output_text?.trim();
    if (!jsonText) {
      res.status(502).json({
        error: 'Could not read details from this file. Please try a clearer photo or PDF.',
      });
      return;
    }

    let parsed: Record<string, unknown>;
    try {
      parsed = JSON.parse(jsonText) as Record<string, unknown>;
    } catch {
      res.status(502).json({
        error: 'Received an unexpected response while reading the file. Please try again.',
      });
      return;
    }

    const result = sanitizeOutput(parsed, catalog);
    res.json({ data: result });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unexpected server error.';
    if (/api[_ ]?key|permission|403|401/i.test(message)) {
      res.status(502).json({
        error: 'Please check your GEMINI_API_KEY in Settings -> Secrets and try again.',
      });
      return;
    }
    if (/429|quota|exhausted/i.test(message)) {
      res.status(429).json({
        error: 'Scanning limit reached for now. Please wait a moment and try again.',
      });
      return;
    }
    res.status(500).json({
      error: 'Could not analyze the uploaded file. Please try again or type the details manually.',
    });
  }
});

async function startServer() {
  if (!IS_PROD) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    if (fs.existsSync(distPath)) {
      app.use(express.static(distPath));
      app.get('*', (_req, res) => {
        res.sendFile(path.join(distPath, 'index.html'));
      });
    }
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Hari Automobiles server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
