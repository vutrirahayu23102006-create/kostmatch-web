import mysql from 'mysql2/promise';
import bcrypt from 'bcryptjs';
import { INITIAL_KOSTS, INITIAL_SURVEYS, INITIAL_USERS } from '../src/data/mockKosts.js';

const MYSQL_URL = process.env.MYSQL_URL || process.env.DATABASE_URL || '';
const USE_SSL = process.env.MYSQL_SSL === 'true';

const MYSQL_CONFIG = MYSQL_URL
  ? {
      uri: MYSQL_URL,
      ...(USE_SSL
        ? { ssl: { minVersion: 'TLSv1.2', rejectUnauthorized: true } }
        : { allowPublicKeyRetrieval: true }),
    }
  : {
      host: process.env.MYSQL_HOST || 'localhost',
      port: Number(process.env.MYSQL_PORT || 3306),
      user: process.env.MYSQL_USER || 'root',
      password: process.env.MYSQL_PASSWORD || '',
      database: process.env.MYSQL_DATABASE || 'kostmatch_db',
      ...(USE_SSL
        ? { ssl: { minVersion: 'TLSv1.2', rejectUnauthorized: true } }
        : { allowPublicKeyRetrieval: true }),
    };

function buildUrlPoolConfig(urlStr, useSsl) {
  const u = new URL(urlStr);
  return {
    host: u.hostname,
    port: Number(u.port || 3306),
    user: decodeURIComponent(u.username),
    password: decodeURIComponent(u.password),
    database: u.pathname.replace(/^\//, ''),
    ...(useSsl
      ? { ssl: { minVersion: 'TLSv1.2', rejectUnauthorized: true } }
      : { allowPublicKeyRetrieval: true }),
    waitForConnections: true,
    connectionLimit: 10,
  };
}

export let pool = null;

/**
 * Inisialisasi database MySQL (XAMPP / TiDB Cloud / Railway) & tabel D1-D5 sesuai DFD SKPL:
 * D1: users | D2: kosts | D3: surveys | D4: reviews & verified_tenants | D5: bot_faqs
 */
export async function initDatabase() {
  if (!MYSQL_URL) {
    const bootstrapConn = await mysql.createConnection({
      host: MYSQL_CONFIG.host,
      port: MYSQL_CONFIG.port,
      user: MYSQL_CONFIG.user,
      password: MYSQL_CONFIG.password,
      ...(USE_SSL
        ? { ssl: { minVersion: 'TLSv1.2', rejectUnauthorized: true } }
        : { allowPublicKeyRetrieval: true }),
    });

    await bootstrapConn.query(
      `CREATE DATABASE IF NOT EXISTS \`${MYSQL_CONFIG.database}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`
    );
    await bootstrapConn.end();

    pool = mysql.createPool({
      ...MYSQL_CONFIG,
      waitForConnections: true,
      connectionLimit: 10,
    });
  } else {
    pool = mysql.createPool(buildUrlPoolConfig(MYSQL_URL, USE_SSL));
  }

  await pool.query(`
    CREATE TABLE IF NOT EXISTS users (
      id VARCHAR(64) PRIMARY KEY,
      name VARCHAR(120) NOT NULL,
      email VARCHAR(160) UNIQUE NOT NULL,
      password_hash VARCHAR(255) NOT NULL,
      role ENUM('seeker', 'owner', 'admin') NOT NULL,
      whatsapp VARCHAR(32) DEFAULT '',
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    ) ENGINE=InnoDB
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS kosts (
      id VARCHAR(64) PRIMARY KEY,
      name VARCHAR(160) NOT NULL,
      area VARCHAR(255) NOT NULL,
      gender VARCHAR(32) NOT NULL,
      status ENUM('READY', 'FILLED') NOT NULL DEFAULT 'READY',
      available_rooms INT NOT NULL DEFAULT 1,
      total_rooms INT NOT NULL DEFAULT 1,
      owner_id VARCHAR(64) NOT NULL DEFAULT 'usr-owner-1',
      owner_name VARCHAR(120) NOT NULL,
      whatsapp VARCHAR(32) NOT NULL,
      image MEDIUMTEXT NOT NULL,
      base_rent INT NOT NULL,
      electricity_est INT NOT NULL DEFAULT 0,
      water_fee INT NOT NULL DEFAULT 0,
      cleaning_fee INT NOT NULL DEFAULT 0,
      deposit INT NOT NULL DEFAULT 0,
      extra_electronics_fee INT NOT NULL DEFAULT 50000,
      power_watt VARCHAR(64) NOT NULL DEFAULT '1300 VA (Token)',
      lifestyle_json TEXT NOT NULL,
      rules_json TEXT NOT NULL,
      facilities_json TEXT NOT NULL,
      gallery_json MEDIUMTEXT,
      lat DOUBLE NOT NULL DEFAULT 5.2015,
      lng DOUBLE NOT NULL DEFAULT 97.0635,
      partner_verified TINYINT(1) NOT NULL DEFAULT 1,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    ) ENGINE=InnoDB
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS surveys (
      id VARCHAR(64) PRIMARY KEY,
      kost_id VARCHAR(64) NOT NULL,
      kost_name VARCHAR(160) NOT NULL,
      applicant_name VARCHAR(120) NOT NULL,
      applicant_email VARCHAR(160) DEFAULT '',
      date VARCHAR(32) NOT NULL,
      time VARCHAR(16) NOT NULL,
      notes TEXT,
      status VARCHAR(32) NOT NULL DEFAULT 'Menunggu',
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    ) ENGINE=InnoDB
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS reviews (
      id VARCHAR(64) PRIMARY KEY,
      kost_id VARCHAR(64) NOT NULL,
      author VARCHAR(120) NOT NULL,
      verified TINYINT(1) NOT NULL DEFAULT 1,
      rating DECIMAL(3,1) NOT NULL,
      quietness DECIMAL(3,1) NOT NULL,
      cleanliness DECIMAL(3,1) NOT NULL,
      security DECIMAL(3,1) NOT NULL DEFAULT 5.0,
      owner_response DECIMAL(3,1) NOT NULL DEFAULT 5.0,
      comment TEXT NOT NULL,
      date VARCHAR(64) NOT NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    ) ENGINE=InnoDB
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS verified_tenants (
      kost_id VARCHAR(64) NOT NULL,
      tenant_name VARCHAR(120) NOT NULL,
      PRIMARY KEY (kost_id, tenant_name)
    ) ENGINE=InnoDB
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS bot_faqs (
      id VARCHAR(64) PRIMARY KEY,
      keyword VARCHAR(255) NOT NULL,
      question VARCHAR(255) NOT NULL,
      answer TEXT NOT NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    ) ENGINE=InnoDB
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS password_resets (
      email VARCHAR(160) PRIMARY KEY,
      otp_code VARCHAR(16) NOT NULL,
      expires_at BIGINT NOT NULL
    ) ENGINE=InnoDB
  `);

  // Pastikan kolom owner_id, lat, lng, gallery_json tersedia jika tabel kosts sudah dibuat sebelumnya
  const [ownerCol] = await pool.query("SHOW COLUMNS FROM kosts LIKE 'owner_id'");
  if (ownerCol.length === 0) {
    await pool.query(
      "ALTER TABLE kosts ADD COLUMN owner_id VARCHAR(64) NOT NULL DEFAULT 'usr-owner-1' AFTER total_rooms"
    );
  }
  const [latCol] = await pool.query("SHOW COLUMNS FROM kosts LIKE 'lat'");
  if (latCol.length === 0) {
    await pool.query(
      'ALTER TABLE kosts ADD COLUMN lat DOUBLE NOT NULL DEFAULT 5.2015 AFTER facilities_json, ADD COLUMN lng DOUBLE NOT NULL DEFAULT 97.0635 AFTER lat'
    );
  }
  const [galCol] = await pool.query("SHOW COLUMNS FROM kosts LIKE 'gallery_json'");
  if (galCol.length === 0) {
    await pool.query('ALTER TABLE kosts ADD COLUMN gallery_json MEDIUMTEXT AFTER facilities_json');
  }
  await pool.query('ALTER TABLE kosts MODIFY COLUMN image MEDIUMTEXT NOT NULL');

  await seedIfEmpty();
}

async function seedIfEmpty() {
  const [[userRow]] = await pool.query('SELECT COUNT(*) AS c FROM users');
  if (userRow.c === 0) {
    for (const u of INITIAL_USERS) {
      const hash = bcrypt.hashSync(u.password, 10);
      await pool.execute(
        'INSERT INTO users (id, name, email, password_hash, role, whatsapp) VALUES (?, ?, ?, ?, ?, ?)',
        [u.id, u.name, u.email, hash, u.role, u.whatsapp || '']
      );
    }

    const adminHash = bcrypt.hashSync('admin123', 10);
    await pool.execute(
      'INSERT INTO users (id, name, email, password_hash, role, whatsapp) VALUES (?, ?, ?, ?, ?, ?)',
      ['usr-admin-1', 'Administrator Sistem', 'admin@kostmatch.id', adminHash, 'admin', '081100009999']
    );
  }

  const [[kostRow]] = await pool.query('SELECT COUNT(*) AS c FROM kosts');
  if (kostRow.c === 0) {
    for (const k of INITIAL_KOSTS) {
      await pool.execute(
        `INSERT INTO kosts (
          id, name, area, gender, status, available_rooms, total_rooms,
          owner_name, whatsapp, image, base_rent, electricity_est, water_fee,
          cleaning_fee, deposit, extra_electronics_fee, power_watt,
          lifestyle_json, rules_json, facilities_json, lat, lng, partner_verified
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          k.id,
          k.name,
          k.area,
          k.gender,
          k.status,
          k.availableRooms,
          k.totalRooms,
          k.ownerName,
          k.whatsapp,
          k.image,
          k.baseRent,
          k.electricityEst,
          k.waterFee || 0,
          k.cleaningFee,
          k.deposit,
          k.extraElectronicsFee,
          k.powerWatt,
          JSON.stringify(k.lifestyle),
          JSON.stringify(k.rules),
          JSON.stringify(k.facilities),
          k.lat || 5.2015,
          k.lng || 97.0635,
          1,
        ]
      );

      for (const r of k.reviews) {
        await pool.execute(
          `INSERT INTO reviews (
            id, kost_id, author, verified, rating, quietness, cleanliness,
            security, owner_response, comment, date
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          [
            r.id,
            k.id,
            r.author,
            r.verified ? 1 : 0,
            r.rating,
            r.quietness,
            r.cleanliness,
            r.security || 5,
            r.ownerResponse || 5,
            r.comment,
            r.date,
          ]
        );
      }
    }

    await pool.execute(
      'INSERT IGNORE INTO verified_tenants (kost_id, tenant_name) VALUES (?, ?)',
      ['kost-1', 'Aulia Putri']
    );
  }

  const [[surveyRow]] = await pool.query('SELECT COUNT(*) AS c FROM surveys');
  if (surveyRow.c === 0) {
    for (const s of INITIAL_SURVEYS) {
      await pool.execute(
        `INSERT INTO surveys (id, kost_id, kost_name, applicant_name, applicant_email, date, time, notes, status)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          s.id,
          s.kostId,
          s.kostName,
          s.applicantName,
          s.applicantEmail || '',
          s.date,
          s.time,
          s.notes,
          s.status,
        ]
      );
    }
  }

  const [[faqRow]] = await pool.query('SELECT COUNT(*) AS c FROM bot_faqs');
  if (faqRow.c === 0) {
    await pool.execute(
      'INSERT INTO bot_faqs (id, keyword, question, answer) VALUES (?, ?, ?, ?)',
      [
        'faq-1',
        'survey,bayar,dp',
        'Apakah survey berbayar?',
        'Pengajuan jadwal survey onsite di KostMatch 100% GRATIS tanpa pungutan biaya di sistem. Pembayaran sewa/DP dilakukan langsung ke pemilik setelah kamu cocok saat survey.',
      ]
    );
    await pool.execute(
      'INSERT INTO bot_faqs (id, keyword, question, answer) VALUES (?, ?, ?, ?)',
      [
        'faq-2',
        'ulasan,review',
        'Bagaimana cara memberi ulasan?',
        'Ulasan hanya bisa diisi oleh penyewa sah yang statusnya telah disahkan oleh pemilik kost di Dashboard, sehingga ulasan dijamin objektif dan bebas review palsu.',
      ]
    );
    await pool.execute(
      'INSERT INTO bot_faqs (id, keyword, question, answer) VALUES (?, ?, ?, ?)',
      [
        'faq-3',
        'biaya,air,listrik,rincian',
        'Bagaimana rincian biaya listrik & air?',
        'Setiap kost menampilkan Kalkulator Estimasi Biaya Total secara transparan (sewa pokok + listrik token/include + biaya air + kebersihan + deposit awal + elektronik tambahan). Buka "Lihat Detail" pada kost mana saja untuk menghitungnya.',
      ]
    );
  }
}
