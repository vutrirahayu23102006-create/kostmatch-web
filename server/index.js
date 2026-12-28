import express from 'express';
import cors from 'cors';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { initDatabase, pool } from './db.js';
import { CAMPUS_CENTER, isWithinAceh } from '../src/data/mockKosts.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const distDir = path.resolve(__dirname, '../dist');

const app = express();
const PORT = process.env.PORT || 3001;
const JWT_SECRET = process.env.JWT_SECRET || 'kostmatch-dev-secret-2026';

app.use(cors());
app.use(express.json({ limit: '15mb' }));
app.use(express.urlencoded({ extended: true, limit: '15mb' }));

function signUserToken(user) {
  return jwt.sign(
    { id: user.id, email: user.email, role: user.role, name: user.name },
    JWT_SECRET,
    { expiresIn: '7d' }
  );
}

function requireAuth(req, res, next) {
  const header = req.headers.authorization || '';
  if (!header.startsWith('Bearer ')) {
    return res.status(401).json({ ok: false, message: 'Autentikasi diperlukan. Silakan masuk terlebih dahulu.' });
  }
  try {
    req.user = jwt.verify(header.slice(7), JWT_SECRET);
    next();
  } catch {
    return res.status(401).json({ ok: false, message: 'Sesi login tidak valid atau kedaluwarsa.' });
  }
}

function requireRole(...roles) {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(403).json({
        ok: false,
        message: 'Akses ditolak: peran akun tidak memiliki izin untuk aksi ini.',
      });
    }
    next();
  };
}

async function mapKostRow(row) {
  const [reviewRows] = await pool.query(
    'SELECT * FROM reviews WHERE kost_id = ? ORDER BY created_at DESC',
    [row.id]
  );

  const reviews = reviewRows.map((r) => ({
    id: r.id,
    author: r.author,
    verified: Boolean(r.verified),
    rating: Number(r.rating),
    quietness: Number(r.quietness),
    cleanliness: Number(r.cleanliness),
    security: Number(r.security),
    ownerResponse: Number(r.owner_response),
    comment: r.comment,
    date: r.date,
  }));

  return {
    id: row.id,
    name: row.name,
    area: row.area,
    gender: row.gender,
    status: row.status,
    availableRooms: row.available_rooms,
    totalRooms: row.total_rooms,
    ownerId: row.owner_id,
    ownerName: row.owner_name,
    whatsapp: row.whatsapp,
    image: row.image,
    baseRent: row.base_rent,
    electricityEst: row.electricity_est,
    waterFee: row.water_fee,
    cleaningFee: row.cleaning_fee,
    deposit: row.deposit,
    extraElectronicsFee: row.extra_electronics_fee,
    powerWatt: row.power_watt,
    lifestyle: JSON.parse(row.lifestyle_json),
    rules: JSON.parse(row.rules_json),
    facilities: JSON.parse(row.facilities_json),
    gallery: row.gallery_json ? JSON.parse(row.gallery_json) : [row.image],
    lat: Number(row.lat ?? 5.2015),
    lng: Number(row.lng ?? 97.0635),
    partnerVerified: Boolean(row.partner_verified),
    reviews,
  };
}

// Health check
app.get('/api/health', (_req, res) => {
  const isCloud = Boolean(process.env.MYSQL_URL || process.env.DATABASE_URL);
  res.json({
    ok: true,
    engine: isCloud ? 'mysql2 (Cloud)' : 'mysql2 (Local)',
    database: process.env.MYSQL_DATABASE || 'kostmatch_db',
    bcryptSaltRounds: 10,
  });
});

// SKPL-F01: Auth Register & Login (Bcrypt salt rounds = 10 + JWT)
app.post('/api/auth/register', async (req, res) => {
  try {
    const { name, email, password, role, whatsapp } = req.body;
    if (!name || !email || !password || password.length < 6) {
      return res
        .status(400)
        .json({ ok: false, message: 'Nama, email, dan kata sandi (min. 6 karakter) wajib diisi.' });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const [existing] = await pool.execute('SELECT id FROM users WHERE email = ?', [normalizedEmail]);
    if (existing.length > 0) {
      return res
        .status(409)
        .json({ ok: false, message: 'Email ini sudah terdaftar. Silakan masuk.' });
    }

    const validRole = role === 'owner' ? 'owner' : 'seeker';
    const id = `usr-${Date.now()}`;
    const passwordHash = bcrypt.hashSync(password, 10);

    await pool.execute(
      'INSERT INTO users (id, name, email, password_hash, role, whatsapp) VALUES (?, ?, ?, ?, ?, ?)',
      [id, name.trim(), normalizedEmail, passwordHash, validRole, whatsapp || '']
    );

    const user = { id, name: name.trim(), email: normalizedEmail, role: validRole, whatsapp: whatsapp || '' };
    const token = signUserToken(user);

    res.status(201).json({ ok: true, token, user });
  } catch (err) {
    res.status(500).json({ ok: false, message: err.message });
  }
});

app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    const normalizedEmail = String(email || '').trim().toLowerCase();
    const [rows] = await pool.execute('SELECT * FROM users WHERE email = ?', [normalizedEmail]);
    const row = rows[0];

    if (!row || !bcrypt.compareSync(String(password || ''), row.password_hash)) {
      return res.status(401).json({
        ok: false,
        message: 'Email atau kata sandi salah. Belum punya akun? Klik tab Buat Akun Baru.',
      });
    }

    const user = {
      id: row.id,
      name: row.name,
      email: row.email,
      role: row.role,
      whatsapp: row.whatsapp,
    };
    const token = signUserToken(user);

    res.json({ ok: true, token, user });
  } catch (err) {
    res.status(500).json({ ok: false, message: err.message });
  }
});

// Edit Profil & Ganti Password (JWT protected)
app.patch('/api/auth/profile', requireAuth, async (req, res) => {
  try {
    const { name, whatsapp, newPassword } = req.body;
    if (!name || !name.trim()) {
      return res.status(400).json({ ok: false, message: 'Nama tidak boleh kosong.' });
    }

    if (newPassword && newPassword.length < 6) {
      return res.status(400).json({ ok: false, message: 'Kata sandi baru minimal 6 karakter.' });
    }

    if (newPassword) {
      const hash = bcrypt.hashSync(newPassword, 10);
      await pool.execute(
        'UPDATE users SET name = ?, whatsapp = ?, password_hash = ? WHERE id = ?',
        [name.trim(), String(whatsapp || '').trim(), hash, req.user.id]
      );
    } else {
      await pool.execute(
        'UPDATE users SET name = ?, whatsapp = ? WHERE id = ?',
        [name.trim(), String(whatsapp || '').trim(), req.user.id]
      );
    }

    const [rows] = await pool.execute('SELECT * FROM users WHERE id = ?', [req.user.id]);
    const row = rows[0];
    const updatedUser = {
      id: row.id,
      name: row.name,
      email: row.email,
      role: row.role,
      whatsapp: row.whatsapp,
    };
    const token = signUserToken(updatedUser);
    res.json({ ok: true, token, user: updatedUser });
  } catch (err) {
    res.status(500).json({ ok: false, message: err.message });
  }
});

// Lupa Kata Sandi & Reset Password (OTP 6-digit + Bcrypt)
app.post('/api/auth/forgot-password', async (req, res) => {
  try {
    const normalizedEmail = String(req.body.email || '').trim().toLowerCase();
    const [rows] = await pool.execute('SELECT id FROM users WHERE email = ?', [normalizedEmail]);
    if (rows.length === 0) {
      return res.status(404).json({ ok: false, message: 'Email tidak terdaftar.' });
    }

    const otpCode = String(Math.floor(100000 + Math.random() * 900000));
    const expiresAt = Date.now() + 15 * 60 * 1000;

    await pool.execute(
      `INSERT INTO password_resets (email, otp_code, expires_at)
       VALUES (?, ?, ?)
       ON DUPLICATE KEY UPDATE otp_code = VALUES(otp_code), expires_at = VALUES(expires_at)`,
      [normalizedEmail, otpCode, expiresAt]
    );

    const exposeDemoOtp = process.env.EXPOSE_DEMO_OTP === 'true';
    res.json({
      ok: true,
      message: exposeDemoOtp
        ? 'Kode OTP reset kata sandi telah dibuat (berlaku 15 menit).'
        : 'Kode OTP telah dibuat (berlaku 15 menit). Hubungi Administrator atau cek email terdaftar Anda.',
      ...(exposeDemoOtp ? { demoOtp: otpCode } : {}),
    });
  } catch (err) {
    res.status(500).json({ ok: false, message: err.message });
  }
});

app.post('/api/auth/reset-password', async (req, res) => {
  try {
    const normalizedEmail = String(req.body.email || '').trim().toLowerCase();
    const otpCode = String(req.body.otpCode || '').trim();
    const newPassword = String(req.body.newPassword || '');

    if (newPassword.length < 6) {
      return res.status(400).json({ ok: false, message: 'Kata sandi baru minimal 6 karakter.' });
    }

    const [rows] = await pool.execute('SELECT * FROM password_resets WHERE email = ?', [
      normalizedEmail,
    ]);
    const resetRow = rows[0];
    if (!resetRow || resetRow.otp_code !== otpCode || Date.now() > Number(resetRow.expires_at)) {
      return res.status(400).json({ ok: false, message: 'Kode OTP salah atau sudah kedaluwarsa.' });
    }

    const hash = bcrypt.hashSync(newPassword, 10);
    await pool.execute('UPDATE users SET password_hash = ? WHERE email = ?', [
      hash,
      normalizedEmail,
    ]);
    await pool.execute('DELETE FROM password_resets WHERE email = ?', [normalizedEmail]);

    res.json({ ok: true, message: 'Kata sandi berhasil diubah! Silakan masuk.' });
  } catch (err) {
    res.status(500).json({ ok: false, message: err.message });
  }
});

// Kosts (D2) — Kost baru langsung tampil tanpa centang biru hingga divalidasi Admin
app.get('/api/kosts', async (_req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM kosts ORDER BY created_at DESC');
    const mapped = await Promise.all(rows.map(mapKostRow));
    res.json(mapped);
  } catch (err) {
    res.status(500).json({ ok: false, message: err.message });
  }
});

app.post('/api/kosts', requireAuth, requireRole('owner', 'admin'), async (req, res) => {
  try {
    const k = req.body;
    if (!String(k.name || '').trim() || !String(k.area || '').trim()) {
      return res.status(400).json({ ok: false, message: 'Nama kost dan lokasi wajib diisi.' });
    }
    const whatsappClean = String(k.whatsapp || '').trim();
    if (!whatsappClean) {
      return res.status(400).json({ ok: false, message: 'Nomor WhatsApp pemilik wajib diisi.' });
    }

    const latVal = k.lat !== undefined && k.lat !== '' ? Number(k.lat) : CAMPUS_CENTER.lat;
    const lngVal = k.lng !== undefined && k.lng !== '' ? Number(k.lng) : CAMPUS_CENTER.lng;
    if (!isWithinAceh(latVal, lngVal)) {
      return res.status(400).json({
        ok: false,
        message:
          'Lokasi kost harus berada di wilayah Provinsi Aceh (Latitude 1.9–6.1, Longitude 94.9–98.3).',
      });
    }

    const id = `kost-${Date.now()}`;
    const status = Number(k.availableRooms) > 0 ? 'READY' : 'FILLED';
    const initialVerified = req.user.role === 'admin' ? 1 : 0;

    const galleryArr =
      Array.isArray(k.gallery) && k.gallery.length > 0
        ? k.gallery
        : [
            k.image ||
              'https://images.unsplash.com/photo-1555854877-bab0e564b8d5?auto=format&fit=crop&w=900&q=80',
          ];
    const coverImage = galleryArr[0];

    await pool.execute(
      `INSERT INTO kosts (
        id, name, area, gender, status, available_rooms, total_rooms, owner_id,
        owner_name, whatsapp, image, base_rent, electricity_est, water_fee,
        cleaning_fee, deposit, extra_electronics_fee, power_watt,
        lifestyle_json, rules_json, facilities_json, gallery_json, lat, lng, partner_verified
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        id,
        String(k.name).trim(),
        String(k.area).trim(),
        k.gender || 'Campur',
        status,
        Number(k.availableRooms) || 1,
        Number(k.totalRooms) || 1,
        req.user.id,
        k.ownerName || req.user.name,
        whatsappClean,
        coverImage,
        Number(k.baseRent) || 0,
        Number(k.electricityEst) || 0,
        Number(k.waterFee) || 0,
        Number(k.cleaningFee) || 0,
        Number(k.deposit) || 0,
        Number(k.extraElectronicsFee) || 50000,
        k.lifestyle?.listrikInclude ? '900 VA (Include)' : '1300 VA (Token)',
        JSON.stringify(k.lifestyle || {}),
        JSON.stringify(k.rules || ['Aturan disesuaikan dengan preferensi gaya hidup kost']),
        JSON.stringify(k.facilities || ['WiFi', 'Kamar Mandi Dalam', 'Dapur Bersama']),
        JSON.stringify(galleryArr),
        latVal,
        lngVal,
        initialVerified,
      ]
    );

    const [createdRows] = await pool.execute('SELECT * FROM kosts WHERE id = ?', [id]);
    res.status(201).json(await mapKostRow(createdRows[0]));
  } catch (err) {
    res.status(500).json({ ok: false, message: err.message });
  }
});

app.patch('/api/kosts/:id', requireAuth, requireRole('owner', 'admin'), async (req, res) => {
  try {
    const { id } = req.params;
    const [existingRows] = await pool.execute('SELECT * FROM kosts WHERE id = ?', [id]);
    if (existingRows.length === 0) {
      return res.status(404).json({ ok: false, message: 'Kost tidak ditemukan' });
    }

    const existing = existingRows[0];
    if (req.user.role === 'owner' && existing.owner_id !== req.user.id) {
      return res.status(403).json({
        ok: false,
        message: 'Anda hanya dapat mengelola properti kost milik akun Anda sendiri.',
      });
    }

    const u = req.body;
    if (u.lat !== undefined || u.lng !== undefined) {
      const checkLat = u.lat !== undefined ? Number(u.lat) : Number(existing.lat);
      const checkLng = u.lng !== undefined ? Number(u.lng) : Number(existing.lng);
      if (!isWithinAceh(checkLat, checkLng)) {
        return res.status(400).json({
          ok: false,
          message:
            'Lokasi kost harus berada di wilayah Provinsi Aceh (Latitude 1.9–6.1, Longitude 94.9–98.3).',
        });
      }
    }
    const partnerVerifiedVal =
      req.user.role === 'admin' && typeof u.partnerVerified === 'boolean'
        ? u.partnerVerified
          ? 1
          : 0
        : null;
    const nextGallery =
      Array.isArray(u.gallery) && u.gallery.length > 0 ? u.gallery.slice(0, 5) : null;
    const nextImage = nextGallery ? nextGallery[0] : u.image ?? null;

    await pool.execute(
      `UPDATE kosts SET
        status = COALESCE(?, status),
        available_rooms = COALESCE(?, available_rooms),
        base_rent = COALESCE(?, base_rent),
        electricity_est = COALESCE(?, electricity_est),
        water_fee = COALESCE(?, water_fee),
        cleaning_fee = COALESCE(?, cleaning_fee),
        deposit = COALESCE(?, deposit),
        image = COALESCE(?, image),
        gallery_json = COALESCE(?, gallery_json),
        lifestyle_json = COALESCE(?, lifestyle_json),
        rules_json = COALESCE(?, rules_json),
        facilities_json = COALESCE(?, facilities_json),
        lat = COALESCE(?, lat),
        lng = COALESCE(?, lng),
        partner_verified = COALESCE(?, partner_verified)
      WHERE id = ?`,
      [
        u.status ?? null,
        u.availableRooms ?? null,
        u.baseRent ?? null,
        u.electricityEst ?? null,
        u.waterFee ?? null,
        u.cleaningFee ?? null,
        u.deposit ?? null,
        nextImage,
        nextGallery ? JSON.stringify(nextGallery) : null,
        u.lifestyle ? JSON.stringify(u.lifestyle) : null,
        Array.isArray(u.rules) ? JSON.stringify(u.rules) : null,
        Array.isArray(u.facilities) ? JSON.stringify(u.facilities) : null,
        typeof u.lat === 'number' ? u.lat : null,
        typeof u.lng === 'number' ? u.lng : null,
        partnerVerifiedVal,
        id,
      ]
    );

    const [updatedRows] = await pool.execute('SELECT * FROM kosts WHERE id = ?', [id]);
    res.json(await mapKostRow(updatedRows[0]));
  } catch (err) {
    res.status(500).json({ ok: false, message: err.message });
  }
});

app.delete('/api/kosts/:id', requireAuth, requireRole('owner', 'admin'), async (req, res) => {
  try {
    const { id } = req.params;
    const [existingRows] = await pool.execute('SELECT * FROM kosts WHERE id = ?', [id]);
    if (existingRows.length === 0) {
      return res.status(404).json({ ok: false, message: 'Kost tidak ditemukan' });
    }

    if (req.user.role === 'owner' && existingRows[0].owner_id !== req.user.id) {
      return res.status(403).json({
        ok: false,
        message: 'Anda hanya dapat menghapus properti kost milik akun Anda sendiri.',
      });
    }

    await pool.execute('DELETE FROM reviews WHERE kost_id = ?', [id]);
    await pool.execute('DELETE FROM surveys WHERE kost_id = ?', [id]);
    await pool.execute('DELETE FROM verified_tenants WHERE kost_id = ?', [id]);
    await pool.execute('DELETE FROM kosts WHERE id = ?', [id]);

    res.json({ ok: true, id });
  } catch (err) {
    res.status(500).json({ ok: false, message: err.message });
  }
});

// Surveys (D3) — Wajib login, data difilter sesuai peran agar privasi pengguna terjaga
app.get('/api/surveys', requireAuth, async (req, res) => {
  try {
    let rows = [];
    if (req.user.role === 'admin') {
      const [allRows] = await pool.query('SELECT * FROM surveys ORDER BY created_at DESC');
      rows = allRows;
    } else if (req.user.role === 'owner') {
      const [ownerRows] = await pool.execute(
        `SELECT s.* FROM surveys s
         INNER JOIN kosts k ON k.id = s.kost_id
         WHERE k.owner_id = ?
         ORDER BY s.created_at DESC`,
        [req.user.id]
      );
      rows = ownerRows;
    } else {
      const [seekerRows] = await pool.execute(
        `SELECT * FROM surveys
         WHERE LOWER(applicant_email) = LOWER(?) OR LOWER(applicant_name) = LOWER(?)
         ORDER BY created_at DESC`,
        [req.user.email, req.user.name]
      );
      rows = seekerRows;
    }
    res.json(
      rows.map((s) => ({
        id: s.id,
        kostId: s.kost_id,
        kostName: s.kost_name,
        applicantName: s.applicant_name,
        applicantEmail: s.applicant_email,
        date: s.date,
        time: s.time,
        notes: s.notes,
        status: s.status,
      }))
    );
  } catch (err) {
    res.status(500).json({ ok: false, message: err.message });
  }
});

app.post('/api/surveys', requireAuth, async (req, res) => {
  try {
    const { kostId, kostName, applicantName, date, time, notes } = req.body;
    const [[kostRow]] = await pool.execute(
      'SELECT id, name, status, available_rooms FROM kosts WHERE id = ? LIMIT 1',
      [kostId]
    );
    if (!kostRow) {
      return res.status(404).json({ ok: false, message: 'Data kost tidak ditemukan.' });
    }
    if (kostRow.status !== 'READY' || Number(kostRow.available_rooms) <= 0) {
      return res.status(400).json({
        ok: false,
        message: 'Kamar penuh. Pengajuan jadwal survey tidak tersedia untuk kost ini.',
      });
    }

    const safeApplicantName = String(applicantName || req.user.name || '').trim();
    const safeApplicantEmail = req.user.email;
    const id = `srv-${Date.now()}`;
    await pool.execute(
      `INSERT INTO surveys (id, kost_id, kost_name, applicant_name, applicant_email, date, time, notes, status)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'Menunggu')`,
      [
        id,
        kostId,
        kostName || kostRow.name,
        safeApplicantName,
        safeApplicantEmail,
        date,
        time,
        notes || '',
      ]
    );

    res.status(201).json({
      id,
      kostId,
      kostName: kostName || kostRow.name,
      applicantName: safeApplicantName,
      applicantEmail: safeApplicantEmail,
      date,
      time,
      notes: notes || '',
      status: 'Menunggu',
    });
  } catch (err) {
    res.status(500).json({ ok: false, message: err.message });
  }
});

app.patch('/api/surveys/:id', requireAuth, async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;
    const allowedStatuses = ['Menunggu', 'Disetujui', 'Ditolak', 'Dibatalkan'];
    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({ ok: false, message: 'Status survey tidak valid.' });
    }

    const [[surveyRow]] = await pool.execute(
      `SELECT s.*, k.owner_id
       FROM surveys s
       LEFT JOIN kosts k ON k.id = s.kost_id
       WHERE s.id = ? LIMIT 1`,
      [id]
    );
    if (!surveyRow) {
      return res.status(404).json({ ok: false, message: 'Jadwal survey tidak ditemukan.' });
    }

    const isAdmin = req.user.role === 'admin';
    const isOwnerOfKost = req.user.role === 'owner' && surveyRow.owner_id === req.user.id;
    const isApplicant =
      (surveyRow.applicant_email &&
        surveyRow.applicant_email.toLowerCase() === req.user.email.toLowerCase()) ||
      surveyRow.applicant_name.toLowerCase() === req.user.name.toLowerCase();

    if (status === 'Disetujui' || status === 'Ditolak') {
      if (!isAdmin && !isOwnerOfKost) {
        return res.status(403).json({
          ok: false,
          message: 'Hanya Pemilik Kost terkait atau Admin yang dapat menyetujui/menolak jadwal survey.',
        });
      }
    } else if (status === 'Dibatalkan') {
      if (!isAdmin && !isOwnerOfKost && !isApplicant) {
        return res.status(403).json({
          ok: false,
          message: 'Anda hanya dapat membatalkan jadwal survey milik Anda sendiri.',
        });
      }
    } else if (!isAdmin && !isOwnerOfKost) {
      return res.status(403).json({ ok: false, message: 'Tidak memiliki izin mengubah status ini.' });
    }

    await pool.execute('UPDATE surveys SET status = ? WHERE id = ?', [status, id]);
    res.json({ ok: true, id, status });
  } catch (err) {
    res.status(500).json({ ok: false, message: err.message });
  }
});

// Verified Tenants & Reviews (D4)
app.get('/api/verified-tenants', async (_req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM verified_tenants');
    const map = {};
    for (const r of rows) {
      map[`${r.kost_id}:${r.tenant_name}`] = true;
    }
    res.json(map);
  } catch (err) {
    res.status(500).json({ ok: false, message: err.message });
  }
});

app.post('/api/verified-tenants', requireAuth, requireRole('owner', 'admin'), async (req, res) => {
  try {
    const { kostId, tenantName } = req.body;
    const [[kostRow]] = await pool.execute('SELECT id, owner_id FROM kosts WHERE id = ? LIMIT 1', [
      kostId,
    ]);
    if (!kostRow) {
      return res.status(404).json({ ok: false, message: 'Kost tidak ditemukan.' });
    }
    if (req.user.role === 'owner' && kostRow.owner_id !== req.user.id) {
      return res.status(403).json({
        ok: false,
        message: 'Anda hanya dapat mengesahkan penyewa pada properti kost milik Anda sendiri.',
      });
    }
    await pool.execute(
      'INSERT IGNORE INTO verified_tenants (kost_id, tenant_name) VALUES (?, ?)',
      [kostId, String(tenantName || '').trim()]
    );
    res.status(201).json({ ok: true });
  } catch (err) {
    res.status(500).json({ ok: false, message: err.message });
  }
});

app.post('/api/kosts/:id/reviews', requireAuth, async (req, res) => {
  try {
    const { id: kostId } = req.params;
    const { rating, quietness, cleanliness, security, ownerResponse, comment } = req.body;
    // Ambil identitas penulis langsung dari JWT (tidak dapat dipalsukan)
    const author = req.user.name;

    const [vtRows] = await pool.execute(
      'SELECT 1 FROM verified_tenants WHERE kost_id = ? AND LOWER(tenant_name) = LOWER(?)',
      [kostId, author]
    );

    if (vtRows.length === 0) {
      return res.status(403).json({
        ok: false,
        message: 'Hanya penyewa yang disahkan pemilik yang dapat mengirim ulasan.',
      });
    }

    const revId = `rev-${Date.now()}`;
    const dateStr = new Date().toLocaleDateString('id-ID', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });

    await pool.execute(
      `INSERT INTO reviews (
        id, kost_id, author, verified, rating, quietness, cleanliness,
        security, owner_response, comment, date
      ) VALUES (?, ?, ?, 1, ?, ?, ?, ?, ?, ?, ?)`,
      [
        revId,
        kostId,
        author,
        Number(rating),
        Number(quietness),
        Number(cleanliness),
        Number(security || 5),
        Number(ownerResponse || 5),
        comment,
        dateStr,
      ]
    );

    res.status(201).json({
      id: revId,
      author,
      verified: true,
      rating: Number(rating),
      quietness: Number(quietness),
      cleanliness: Number(cleanliness),
      security: Number(security || 5),
      ownerResponse: Number(ownerResponse || 5),
      comment,
      date: dateStr,
    });
  } catch (err) {
    res.status(500).json({ ok: false, message: err.message });
  }
});

// Master Data FAQ Basis Pengetahuan Bot (D5) & Admin Metrics
app.get('/api/faqs', async (_req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM bot_faqs ORDER BY created_at ASC');
    res.json(rows);
  } catch (err) {
    res.status(500).json({ ok: false, message: err.message });
  }
});

app.post('/api/faqs', requireAuth, requireRole('admin'), async (req, res) => {
  try {
    const { keyword, question, answer } = req.body;
    const id = `faq-${Date.now()}`;
    await pool.execute(
      'INSERT INTO bot_faqs (id, keyword, question, answer) VALUES (?, ?, ?, ?)',
      [id, keyword, question, answer]
    );
    res.status(201).json({ id, keyword, question, answer });
  } catch (err) {
    res.status(500).json({ ok: false, message: err.message });
  }
});

app.delete('/api/faqs/:id', requireAuth, requireRole('admin'), async (req, res) => {
  try {
    await pool.execute('DELETE FROM bot_faqs WHERE id = ?', [req.params.id]);
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ ok: false, message: err.message });
  }
});

app.get('/api/admin/users', requireAuth, requireRole('admin'), async (_req, res) => {
  try {
    const [rows] = await pool.query(`
      SELECT
        u.id, u.name, u.email, u.role, u.whatsapp, u.created_at,
        (SELECT COUNT(*) FROM kosts k WHERE k.owner_id = u.id) AS kost_count
      FROM users u
      ORDER BY u.created_at DESC
    `);
    res.json(
      rows.map((u) => ({
        id: u.id,
        name: u.name,
        email: u.email,
        role: u.role,
        whatsapp: u.whatsapp,
        kostCount: Number(u.kost_count || 0),
        createdAt: u.created_at,
      }))
    );
  } catch (err) {
    res.status(500).json({ ok: false, message: err.message });
  }
});

app.get('/api/admin/metrics', async (_req, res) => {
  try {
    const [[{ c: usersCount }]] = await pool.query('SELECT COUNT(*) AS c FROM users');
    const [[{ c: ownersCount }]] = await pool.query(
      "SELECT COUNT(*) AS c FROM users WHERE role = 'owner'"
    );
    const [[{ c: seekersCount }]] = await pool.query(
      "SELECT COUNT(*) AS c FROM users WHERE role = 'seeker'"
    );
    const [[{ c: kostsCount }]] = await pool.query('SELECT COUNT(*) AS c FROM kosts');
    const [[{ c: surveysCount }]] = await pool.query('SELECT COUNT(*) AS c FROM surveys');
    const [[{ c: approvedSurveys }]] = await pool.query(
      "SELECT COUNT(*) AS c FROM surveys WHERE status = 'Disetujui'"
    );
    const [[{ c: reviewsCount }]] = await pool.query('SELECT COUNT(*) AS c FROM reviews');
    const [[{ c: faqsCount }]] = await pool.query('SELECT COUNT(*) AS c FROM bot_faqs');

    res.json({
      usersCount,
      ownersCount,
      seekersCount,
      kostsCount,
      surveysCount,
      approvedSurveys,
      reviewsCount,
      faqsCount,
    });
  } catch (err) {
    res.status(500).json({ ok: false, message: err.message });
  }
});

// Sajikan hasil build React (dist/) dalam 1 server yang sama untuk hosting (Render/Railway/VPS)
if (fs.existsSync(distDir)) {
  app.use(express.static(distDir));
  app.use((req, res, next) => {
    if (req.method === 'GET' && !req.path.startsWith('/api')) {
      return res.sendFile(path.join(distDir, 'index.html'));
    }
    next();
  });
}

initDatabase()
  .then(() => {
    app.listen(PORT, () => {
      console.log(`KostMatch API (MySQL) running at http://localhost:${PORT}`);
    });
  })
  .catch((err) => {
    console.error('Gagal terhubung ke MySQL:', err.message);
    process.exit(1);
  });
