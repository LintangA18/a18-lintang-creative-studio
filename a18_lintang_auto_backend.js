/**
 * A18 Lin-Tang Creative Studio — Otomatisasi Backend Webhook & Multi-Platform Queue
 * Perusahaan: PT. Mitra Multiguna Jabodetabek (Merintis • Berkembang • Maju)
 *
 * Cara menjalankan:
 * 1. npm init -y
 * 2. npm install express cors dotenv
 * 3. node a18_lintang_auto_backend.js
 */

const express = require('express');
const cors = require('cors');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 4000;

app.use(cors());
app.use(express.json({ limit: '5mb' }));

// Penyimpanan antrean & log sementara di memori (dapat dihubungkan ke PostgreSQL / MongoDB / Redis)
const uploadQueue = [];
const incomingLeads = [];

// ==================== HEALTH CHECK ====================
app.get('/health', (_req, res) => {
  res.json({
    status: 'ok',
    service: 'A18 Lin-Tang Auto-Upload & Lead Backend',
    company: 'PT. Mitra Multiguna Jabodetabek',
    queueCount: uploadQueue.length,
    leadsCount: incomingLeads.length,
    timestamp: new Date().toISOString()
  });
});

// ==================== 1. WEBHOOK AUTO-UPLOAD MULTI-PLATFORM ====================
// Menerima payload dari dashboard saat konten di-Approve & di-Auto-Upload (IG, YouTube, Facebook, TikTok)
app.post('/webhooks/auto-upload', async (req, res) => {
  try {
    const {
      source = 'A18 Lin-Tang Creative Studio',
      company = 'PT. Mitra Multiguna Jabodetabek',
      platforms = [],
      content = {},
      dispatchMeta = {}
    } = req.body || {};

    if (!content.title) {
      return res.status(400).json({
        success: false,
        message: 'Field content.title wajib disertakan.'
      });
    }

    const activePlatforms = Array.isArray(platforms) && platforms.length
      ? platforms
      : ['instagram', 'youtube', 'facebook', 'tiktok'];

    // Struktur pekerjaan per platform (tempat menghubungkan API resmi: Meta Graph API, YouTube Data API v3, TikTok API)
    const platformJobs = activePlatforms.map((platform) => {
      const normalized = String(platform).toLowerCase();
      return {
        platform: normalized,
        status: 'queued_for_publish',
        scheduledAt: content.schedule || 'Immediate',
        durationTargetSec: content.durationSec || 60,
        accountHandle: dispatchMeta[normalized]?.handle || process.env[`${normalized.toUpperCase()}_HANDLE`] || '@a18lintang.mmj',
        // Catatan integrasi API resmi:
        // - instagram / facebook -> Meta Graph API (/me/media & /me/media_publish)
        // - youtube -> YouTube Data API v3 (videos.insert, max 60s untuk Shorts)
        // - tiktok -> TikTok Content Posting API (/v2/post/publish/video/init/)
        apiAdapter: getPlatformAdapterName(normalized)
      };
    });

    const jobRecord = {
      jobId: `JOB-${Date.now()}`,
      source,
      company,
      createdAt: new Date().toISOString(),
      title: content.title,
      format: content.format || 'Reels',
      caption: content.caption || '',
      hashtags: content.hashtags || '',
      visualPrompt: content.visualPrompt || '',
      platformJobs
    };

    uploadQueue.unshift(jobRecord);

    return res.status(202).json({
      success: true,
      message: `Paket "${content.title}" diterima & dijadwalkan untuk ${activePlatforms.join(', ')}.`,
      job: jobRecord
    });
  } catch (err) {
    console.error('Error di /webhooks/auto-upload:', err);
    return res.status(500).json({
      success: false,
      message: 'Terjadi kesalahan internal pada server backend.'
    });
  }
});

// ==================== 2. WEBHOOK KOMENTAR / AUTO-DM -> WHATSAPP CENTER ====================
app.post('/webhooks/social-comment', (req, res) => {
  try {
    const {
      platform = 'instagram',
      username = '@audiens.jabodetabek',
      name = 'Calon Nasabah',
      comment = '',
      keyword = 'INFO'
    } = req.body || {};

    const leadEntry = {
      leadId: `LEAD-${Date.now()}`,
      platform,
      name,
      handle: username,
      keyword: String(keyword || 'INFO').toUpperCase(),
      comment,
      autoDmSent: true,
      autoDmTemplate: buildAutoDmReply(keyword, name),
      receivedAt: new Date().toISOString()
    };

    incomingLeads.unshift(leadEntry);

    return res.status(200).json({
      success: true,
      message: 'Webhook komentar diproses, Auto-DM disiapkan & lead dicatat.',
      lead: leadEntry
    });
  } catch (err) {
    console.error('Error di /webhooks/social-comment:', err);
    return res.status(500).json({
      success: false,
      message: 'Gagal memproses webhook komentar.'
    });
  }
});

// ==================== ENDPOINT MONITORING ANTREAN & LEADS ====================
app.get('/api/queue', (_req, res) => {
  res.json({ success: true, items: uploadQueue });
});

app.get('/api/leads', (_req, res) => {
  res.json({ success: true, items: incomingLeads });
});

function getPlatformAdapterName(platform) {
  switch (platform) {
    case 'instagram':
      return 'Meta Instagram Graph API';
    case 'facebook':
      return 'Meta Facebook Page / Reels Graph API';
    case 'youtube':
      return 'YouTube Data API v3 (Shorts <= 60s)';
    case 'tiktok':
      return 'TikTok Content Posting API';
    default:
      return 'Custom Webhook Worker';
  }
}

function buildAutoDmReply(keyword, name) {
  const kw = String(keyword || 'INFO').toUpperCase();
  const sapaan = name ? `Halo Kak ${name}!` : 'Halo Kak!';
  if (kw === 'CICILAN') {
    return `${sapaan} Terima kasih sudah menanyakan simulasi cicilan ke A18 Lin-Tang (PT. Mitra Multiguna Jabodetabek). Tim kami siap bantu jelaskan estimasi angsuran secara transparan.`;
  }
  if (kw === 'BPKB') {
    return `${sapaan} Info layanan pembiayaan & alur pengajuan PT. Mitra Multiguna Jabodetabek (Merintis • Berkembang • Maju) siap kami bantu kirimkan detailnya.`;
  }
  return `${sapaan} Terima kasih sudah berkomentar di kanal A18 Lin-Tang (PT. Mitra Multiguna Jabodetabek). Silakan balas pesan ini jika ingin info lanjutan untuk area Jabodetabek.`;
}

app.listen(PORT, () => {
  console.log(`A18 Lin-Tang Backend berjalan di http://localhost:${PORT}`);
});
