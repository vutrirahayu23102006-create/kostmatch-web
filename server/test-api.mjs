import assert from 'node:assert/strict';

const BASE = process.env.API_URL || 'http://localhost:3001';

async function runTests() {
  console.log('Menjalankan Black-Box API Test (Tester Analyst - KostMatch)...');

  // 1. Health & Database MySQL check
  const healthRes = await fetch(`${BASE}/api/health`);
  assert.equal(healthRes.status, 200);
  const health = await healthRes.json();
  assert.equal(health.ok, true);
  assert.equal(health.bcryptSaltRounds, 10);
  console.log('✓ Test 1: Koneksi MySQL & Bcrypt (salt rounds = 10) OK');

  // 2. Auth Login test (SKPL-F01) + JWT token
  const loginRes = await fetch(`${BASE}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'aulia@kostmatch.id', password: 'password123' }),
  });
  assert.equal(loginRes.status, 200);
  const loginData = await loginRes.json();
  assert.equal(loginData.user.role, 'seeker');
  assert.ok(loginData.token, 'JWT token harus dikembalikan saat login');
  console.log('✓ Test 2: Login akun Customer terenkripsi Bcrypt + JWT OK');

  // 3. Proteksi endpoint Pemilik terhadap akun Customer (HTTP 403)
  const forbiddenOwnerRes = await fetch(`${BASE}/api/kosts/kost-1`, {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${loginData.token}`,
    },
    body: JSON.stringify({ status: 'FILLED' }),
  });
  assert.equal(forbiddenOwnerRes.status, 403);
  console.log('✓ Test 3: Proteksi JWT role Pemilik menolak akun Customer (HTTP 403) OK');

  // 4. Listing Kost & Filter READY check (SKPL-F02 & SKPL-F06)
  const kostsRes = await fetch(`${BASE}/api/kosts`);
  assert.equal(kostsRes.status, 200);
  const kosts = await kostsRes.json();
  assert.ok(kosts.length >= 4);
  console.log(`✓ Test 4: Data Kost tersedia (${kosts.length} kost) OK`);

  // 5. Verified Review Access Control (SKPL-F09: tamu ditolak 401, non-penyewa ditolak 403)
  const guestRev = await fetch(`${BASE}/api/kosts/kost-1/reviews`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      rating: 1,
      quietness: 1,
      cleanliness: 1,
      comment: 'Spam review tanpa login',
    }),
  });
  assert.equal(guestRev.status, 401);

  const blockedRev = await fetch(`${BASE}/api/kosts/kost-2/reviews`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${loginData.token}`,
    },
    body: JSON.stringify({
      rating: 1,
      quietness: 1,
      cleanliness: 1,
      comment: 'Review kost yang belum dihuni',
    }),
  });
  assert.equal(blockedRev.status, 403);
  console.log('✓ Test 5: Pemblokiran review tamu (401) & akun non-penyewa (403) OK');

  // 6. Survey Submit (wajib login), privasi GET /api/surveys & Cancel Flow (SKPL-F07)
  const guestGetSrv = await fetch(`${BASE}/api/surveys`);
  assert.equal(guestGetSrv.status, 401);

  const guestSrvRes = await fetch(`${BASE}/api/surveys`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      kostId: 'kost-1',
      kostName: 'Kost Harmoni Kampus',
      applicantName: 'Tamu',
      date: '2026-12-25',
      time: '10:00',
    }),
  });
  assert.equal(guestSrvRes.status, 401);

  const srvRes = await fetch(`${BASE}/api/surveys`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${loginData.token}`,
    },
    body: JSON.stringify({
      kostId: 'kost-1',
      kostName: 'Kost Harmoni Kampus',
      applicantName: 'Aulia Putri',
      date: '2026-12-25',
      time: '10:00',
      notes: 'Automated Black-Box Test',
    }),
  });
  assert.equal(srvRes.status, 201);
  const createdSrv = await srvRes.json();
  assert.equal(createdSrv.status, 'Menunggu');

  const guestCancelRes = await fetch(`${BASE}/api/surveys/${createdSrv.id}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ status: 'Dibatalkan' }),
  });
  assert.equal(guestCancelRes.status, 401);

  const cancelRes = await fetch(`${BASE}/api/surveys/${createdSrv.id}`, {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${loginData.token}`,
    },
    body: JSON.stringify({ status: 'Dibatalkan' }),
  });
  assert.equal(cancelRes.status, 200);
  console.log('✓ Test 6: Privasi survey, wajib login & alur batal jadwal survey OK');

  console.log('\nSemua 6 skenario pengujian otomatis BERHASIL!');
}

runTests().catch((err) => {
  console.error('Pengujian GAGAL:', err);
  process.exit(1);
});
