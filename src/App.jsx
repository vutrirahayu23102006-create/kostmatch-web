import { useEffect, useMemo, useState } from 'react';
import { X, GitCompare, Home, MapPin, Building2, CalendarClock, User, Sparkles } from 'lucide-react';
import { INITIAL_KOSTS, INITIAL_SURVEYS, INITIAL_USERS, LIFESTYLE_FILTERS, getDistanceMetersFromCampus } from './data/mockKosts';
import Navbar from './components/Navbar';
import HeroBanner from './components/HeroBanner';
import FilterSidebar from './components/FilterSidebar';
import KostCard from './components/KostCard';
import KostDetailModal from './components/KostDetailModal';
import KostMapSection from './components/KostMapSection';
import CompareView from './components/CompareView';
import FavoritesView from './components/FavoritesView';
import MyKostView from './components/MyKostView';
import CustomerSurveysView from './components/CustomerSurveysView';
import OwnerDashboard from './components/OwnerDashboard';
import AdminDashboard from './components/AdminDashboard';
import LifestyleMatcherModal from './components/LifestyleMatcherModal';
import ChatbotWidget from './components/ChatbotWidget';
import AuthModal from './components/AuthModal';
import ProfileModal from './components/ProfileModal';

const STORAGE_CURRENT_USER_KEY = 'kostmatch_current_user_v1';
const STORAGE_TOKEN_KEY = 'kostmatch_token_v1';
const STORAGE_FAVORITES_PREFIX = 'kostmatch_favorites_v2_';
const STORAGE_COMPARE_PREFIX = 'kostmatch_compare_v2_';
const STORAGE_SETTINGS_KEY = 'kostmatch_settings_v1';

const DEFAULT_SETTINGS = {
  defaultOnlyReady: false,
  defaultGender: 'Semua',
  showToasts: true,
  showChatbot: true,
};

function getListStorageKey(prefix, userObj) {
  return `${prefix}${userObj?.id || 'guest'}`;
}

function loadUserList(prefix, userObj) {
  try {
    const raw = localStorage.getItem(getListStorageKey(prefix, userObj));
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function loadStoredSettings() {
  try {
    const raw = localStorage.getItem(STORAGE_SETTINGS_KEY);
    return raw ? { ...DEFAULT_SETTINGS, ...JSON.parse(raw) } : DEFAULT_SETTINGS;
  } catch {
    return DEFAULT_SETTINGS;
  }
}

function loadStoredCurrentUser() {
  try {
    const raw = localStorage.getItem(STORAGE_CURRENT_USER_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function loadStoredToken() {
  try {
    return localStorage.getItem(STORAGE_TOKEN_KEY) || '';
  } catch {
    return '';
  }
}

export default function App() {
  const [user, setUser] = useState(loadStoredCurrentUser);
  const [token, setToken] = useState(loadStoredToken);
  const [settings, setSettings] = useState(loadStoredSettings);
  const [apiOnline, setApiOnline] = useState(false);

  const [kosts, setKosts] = useState(INITIAL_KOSTS);
  const [surveys, setSurveys] = useState(INITIAL_SURVEYS);
  const [verifiedTenants, setVerifiedTenants] = useState({
    'kost-1:Aulia Putri': true,
  });
  const [faqs, setFaqs] = useState([]);
  const [adminMetrics, setAdminMetrics] = useState(null);
  const [adminUsers, setAdminUsers] = useState([]);

  // Saat buka link, langsung terbuka tampilan Customer (explore); simpan tab di sessionStorage agar tidak reset saat HP buka kamera
  const [activeTab, setActiveTab] = useState(() => {
    try {
      const saved = sessionStorage.getItem('kostmatch_active_tab');
      const allowed = ['explore', 'map', 'compare', 'favorites', 'mykost', 'surveys', 'owner', 'admin'];
      return saved && allowed.includes(saved) ? saved : 'explore';
    } catch {
      return 'explore';
    }
  });
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedFilters, setSelectedFilters] = useState({});
  const [selectedGender, setSelectedGender] = useState(() => loadStoredSettings().defaultGender);
  const [priceRange, setPriceRange] = useState('all');
  const [maxDistance, setMaxDistance] = useState('all');
  const [sortBy, setSortBy] = useState('default');
  const [onlyReady, setOnlyReady] = useState(() => loadStoredSettings().defaultOnlyReady);

  const [compareIds, setCompareIds] = useState(() =>
    loadUserList(STORAGE_COMPARE_PREFIX, loadStoredCurrentUser())
  );
  const [favoriteIds, setFavoriteIds] = useState(() =>
    loadUserList(STORAGE_FAVORITES_PREFIX, loadStoredCurrentUser())
  );
  const [detailKostId, setDetailKostId] = useState(null);
  const [matcherOpen, setMatcherOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [toastMsg, setToastMsg] = useState('');

  function showToast(msg) {
    if (settings.showToasts === false) return;
    setToastMsg(msg);
    setTimeout(() => {
      setToastMsg((prev) => (prev === msg ? '' : prev));
    }, 2500);
  }

  const [authModalState, setAuthModalState] = useState({
    open: false,
    mode: 'login',
    role: 'seeker',
    notice: '',
  });

  async function refreshAllFromApi(overrideToken) {
    const activeToken = overrideToken !== undefined ? overrideToken : token;
    const headers = activeToken ? { Authorization: `Bearer ${activeToken}` } : {};
    try {
      const healthRes = await fetch('/api/health');
      if (!healthRes.ok) return;
      setApiOnline(true);

      const reqs = [
        fetch('/api/kosts', { headers }),
        activeToken ? fetch('/api/surveys', { headers }) : Promise.resolve(null),
        fetch('/api/verified-tenants'),
        fetch('/api/faqs'),
        fetch('/api/admin/metrics'),
      ];

      const [kostsRes, surveysRes, vtRes, faqsRes, metricsRes] = await Promise.all(reqs);

      if (kostsRes?.ok) setKosts(await kostsRes.json());
      if (surveysRes?.ok) {
        setSurveys(await surveysRes.json());
      } else if (!activeToken) {
        setSurveys([]);
      }
      if (vtRes?.ok) setVerifiedTenants(await vtRes.json());
      if (faqsRes?.ok) setFaqs(await faqsRes.json());
      if (metricsRes?.ok) setAdminMetrics(await metricsRes.json());
    } catch {
      setApiOnline(false);
    }
  }

  useEffect(() => {
    let cancelled = false;
    const initialToken = loadStoredToken();
    const headers = initialToken ? { Authorization: `Bearer ${initialToken}` } : {};

    async function loadInitialData() {
      try {
        const healthRes = await fetch('/api/health');
        if (!healthRes.ok || cancelled) return;
        setApiOnline(true);

        const [kostsRes, surveysRes, vtRes, faqsRes, metricsRes] = await Promise.all([
          fetch('/api/kosts', { headers }),
          initialToken ? fetch('/api/surveys', { headers }) : Promise.resolve(null),
          fetch('/api/verified-tenants'),
          fetch('/api/faqs'),
          fetch('/api/admin/metrics'),
        ]);

        if (cancelled) return;
        if (kostsRes?.ok) setKosts(await kostsRes.json());
        if (surveysRes?.ok) {
          setSurveys(await surveysRes.json());
        } else if (!initialToken) {
          setSurveys([]);
        }
        if (vtRes?.ok) setVerifiedTenants(await vtRes.json());
        if (faqsRes?.ok) setFaqs(await faqsRes.json());
        if (metricsRes?.ok) setAdminMetrics(await metricsRes.json());
      } catch {
        if (!cancelled) setApiOnline(false);
      }
    }
    loadInitialData();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!apiOnline || user?.role !== 'admin' || !token) {
      return;
    }
    let cancelled = false;
    async function loadAdminUsers() {
      try {
        const res = await fetch('/api/admin/users', {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (res.ok && !cancelled) {
          setAdminUsers(await res.json());
        }
      } catch {
        // ignore
      }
    }
    loadAdminUsers();
    return () => {
      cancelled = true;
    };
  }, [apiOnline, user, token]);

  useEffect(() => {
    try {
      if (user) {
        localStorage.setItem(STORAGE_CURRENT_USER_KEY, JSON.stringify(user));
      } else {
        localStorage.removeItem(STORAGE_CURRENT_USER_KEY);
      }
      if (token) {
        localStorage.setItem(STORAGE_TOKEN_KEY, token);
      } else {
        localStorage.removeItem(STORAGE_TOKEN_KEY);
      }
      localStorage.setItem(
        getListStorageKey(STORAGE_FAVORITES_PREFIX, user),
        JSON.stringify(favoriteIds)
      );
      localStorage.setItem(
        getListStorageKey(STORAGE_COMPARE_PREFIX, user),
        JSON.stringify(compareIds)
      );
      localStorage.setItem(STORAGE_SETTINGS_KEY, JSON.stringify(settings));
      sessionStorage.setItem('kostmatch_active_tab', activeTab);
    } catch {
      // ignore
    }
  }, [user, token, favoriteIds, compareIds, settings, activeTab]);

  function authHeaders(extra = {}) {
    return token ? { Authorization: `Bearer ${token}`, ...extra } : extra;
  }

  // Semua kost langsung tampil di Beranda (centang biru muncul setelah divalidasi Admin)
  const publicKosts = kosts;

  const filteredKosts = useMemo(() => {
    const list = publicKosts.filter((kost) => {
      if (onlyReady && kost.status !== 'READY') return false;
      if (selectedGender !== 'Semua' && kost.gender !== selectedGender) return false;

      if (priceRange === 'under1m' && kost.baseRent >= 1000000) return false;
      if (priceRange === '1m-1.5m' && (kost.baseRent < 1000000 || kost.baseRent > 1500000)) {
        return false;
      }
      if (priceRange === 'over1.5m' && kost.baseRent <= 1500000) return false;

      if (maxDistance !== 'all') {
        const dist = getDistanceMetersFromCampus(kost.lat, kost.lng);
        if (dist > Number(maxDistance)) return false;
      }

      const matchesSearch =
        !searchQuery.trim() ||
        kost.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        kost.area.toLowerCase().includes(searchQuery.toLowerCase());
      if (!matchesSearch) return false;

      for (const [key, active] of Object.entries(selectedFilters)) {
        if (active && !kost.lifestyle[key]) return false;
      }
      return true;
    });

    if (sortBy === 'price-asc') {
      return [...list].sort((a, b) => a.baseRent - b.baseRent);
    }
    if (sortBy === 'rating-desc') {
      const avg = (k) =>
        k.reviews.length
          ? k.reviews.reduce((s, r) => s + r.rating, 0) / k.reviews.length
          : 0;
      return [...list].sort((a, b) => avg(b) - avg(a));
    }
    return list;
  }, [publicKosts, onlyReady, selectedGender, priceRange, maxDistance, sortBy, searchQuery, selectedFilters]);

  const comparedKosts = useMemo(
    () => kosts.filter((k) => compareIds.includes(k.id)),
    [kosts, compareIds]
  );

  const favoriteKosts = useMemo(
    () => kosts.filter((k) => favoriteIds.includes(k.id)),
    [kosts, favoriteIds]
  );

  const detailKost = useMemo(
    () => kosts.find((k) => k.id === detailKostId) || null,
    [kosts, detailKostId]
  );

  const customerSurveyCount = useMemo(() => {
    if (!user) return 0;
    return surveys.filter(
      (s) =>
        s.applicantEmail === user.email ||
        s.applicantName.toLowerCase() === user.name.toLowerCase()
    ).length;
  }, [surveys, user]);

  function handleOpenAuth(mode = 'login', role = 'seeker', notice = '') {
    setAuthModalState({ open: true, mode, role, notice });
  }

  async function handleLoginAccount({ email, password }) {
    if (apiOnline) {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) return { ok: false, message: data.message };
      setUser(data.user);
      setToken(data.token || '');
      setFavoriteIds(loadUserList(STORAGE_FAVORITES_PREFIX, data.user));
      setCompareIds(loadUserList(STORAGE_COMPARE_PREFIX, data.user));
      refreshAllFromApi(data.token || '');
      showToast(`✓ Selamat datang kembali, ${data.user.name}!`);
      if (data.user.role === 'owner' && authModalState.notice) setActiveTab('owner');
      if (data.user.role === 'admin') setActiveTab('admin');
      return { ok: true };
    }

    const found = INITIAL_USERS.find(
      (u) => u.email.toLowerCase() === email && u.password === password
    );
    if (!found) {
      return { ok: false, message: 'Email atau kata sandi salah.' };
    }
    setUser(found);
    setFavoriteIds(loadUserList(STORAGE_FAVORITES_PREFIX, found));
    setCompareIds(loadUserList(STORAGE_COMPARE_PREFIX, found));
    showToast(`✓ Selamat datang, ${found.name}!`);
    if (found.role === 'owner' && authModalState.notice) setActiveTab('owner');
    return { ok: true };
  }

  async function handleRegisterAccount({ name, email, password, role, whatsapp }) {
    if (apiOnline) {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, password, role, whatsapp }),
      });
      const data = await res.json();
      if (!res.ok) return { ok: false, message: data.message };
      setUser(data.user);
      setToken(data.token || '');
      setFavoriteIds([]);
      setCompareIds([]);
      showToast(`✓ Akun ${data.user.name} berhasil dibuat!`);
      if (data.user.role === 'owner') setActiveTab('owner');
      refreshAllFromApi(data.token || '');
      return { ok: true };
    }

    const newUser = { id: `usr-${Date.now()}`, name, email, role, whatsapp };
    setUser(newUser);
    setFavoriteIds([]);
    setCompareIds([]);
    showToast(`✓ Akun ${name} berhasil dibuat!`);
    if (role === 'owner') setActiveTab('owner');
    return { ok: true };
  }

  function handleLogout() {
    // Simpan daftar milik user yang sedang logout ke key masing-masing, lalu reset tampilan & guest key
    try {
      if (user) {
        localStorage.setItem(
          getListStorageKey(STORAGE_FAVORITES_PREFIX, user),
          JSON.stringify(favoriteIds)
        );
        localStorage.setItem(
          getListStorageKey(STORAGE_COMPARE_PREFIX, user),
          JSON.stringify(compareIds)
        );
      }
      localStorage.removeItem(`${STORAGE_FAVORITES_PREFIX}guest`);
      localStorage.removeItem(`${STORAGE_COMPARE_PREFIX}guest`);
    } catch {
      // ignore
    }
    setUser(null);
    setToken('');
    setFavoriteIds([]);
    setCompareIds([]);
    setSurveys([]);
    setAdminUsers([]);
    setDetailKostId(null);
    setProfileOpen(false);
    if (apiOnline) refreshAllFromApi('');
    showToast('✓ Anda telah keluar dari akun');
    if (activeTab === 'owner' || activeTab === 'admin' || activeTab === 'favorites' || activeTab === 'compare' || activeTab === 'surveys' || activeTab === 'mykost') {
      setActiveTab('explore');
    }
  }

  function handleOpenOwnerDashboard() {
    if (user?.role === 'owner') {
      setActiveTab('owner');
      return;
    }
    handleOpenAuth(
      'login',
      'owner',
      'Masuk atau buat akun sebagai Pemilik Kost untuk membuka Dashboard Pengelola.'
    );
  }

  function handleToggleFilter(filterId) {
    setSelectedFilters((prev) => ({ ...prev, [filterId]: !prev[filterId] }));
  }

  function handleResetFilters() {
    setSelectedFilters({});
    setSelectedGender('Semua');
    setPriceRange('all');
    setMaxDistance('all');
    setSortBy('default');
    setOnlyReady(false);
    setSearchQuery('');
  }

  const myKostCount = useMemo(() => {
    if (!user) return 0;
    if (user.role === 'owner') {
      return kosts.filter((k) => !k.ownerId || k.ownerId === user.id).length;
    }
    return kosts.filter((k) => Boolean(verifiedTenants[`${k.id}:${user.name}`])).length;
  }, [kosts, user, verifiedTenants]);

  function handleUpdateSettings(partial) {
    setSettings((prev) => {
      const next = { ...prev, ...partial };
      if ('defaultOnlyReady' in partial) setOnlyReady(Boolean(partial.defaultOnlyReady));
      if ('defaultGender' in partial) setSelectedGender(partial.defaultGender);
      return next;
    });
  }

  async function handleSaveProfile({ name, whatsapp, newPassword }) {
    if (apiOnline) {
      const res = await fetch('/api/auth/profile', {
        method: 'PATCH',
        headers: authHeaders({ 'Content-Type': 'application/json' }),
        body: JSON.stringify({ name, whatsapp, newPassword }),
      });
      const data = await res.json();
      if (!res.ok) return { ok: false, message: data.message };
      setUser(data.user);
      if (data.token) setToken(data.token);
      showToast('✓ Profil akun berhasil diperbarui');
      return { ok: true };
    }
    setUser((prev) => (prev ? { ...prev, name, whatsapp } : prev));
    showToast('✓ Profil akun diperbarui');
    return { ok: true };
  }

  function handleToggleCompare(kostId) {
    setCompareIds((prev) => {
      if (prev.includes(kostId)) return prev.filter((id) => id !== kostId);
      if (prev.length >= 3) return [...prev.slice(1), kostId];
      return [...prev, kostId];
    });
  }

  function handleToggleFavorite(kostId) {
    const exists = favoriteIds.includes(kostId);
    setFavoriteIds((prev) =>
      exists ? prev.filter((id) => id !== kostId) : [...prev, kostId]
    );
    showToast(exists ? 'Dihapus dari Favorit' : '✓ Disimpan ke Kost Favorit');
  }

  async function handleSubmitSurvey(payload) {
    if (!user) {
      handleOpenAuth(
        'login',
        'seeker',
        'Masuk atau buat akun terlebih dahulu untuk mengajukan jadwal survey.'
      );
      return;
    }
    const targetKost = kosts.find((k) => k.id === payload.kostId);
    if (targetKost && (targetKost.status !== 'READY' || Number(targetKost.availableRooms) <= 0)) {
      showToast('Kamar penuh. Tidak dapat mengajukan jadwal survey.');
      return;
    }

    if (apiOnline) {
      const res = await fetch('/api/surveys', {
        method: 'POST',
        headers: authHeaders({ 'Content-Type': 'application/json' }),
        body: JSON.stringify(payload),
      });
      if (res.ok) {
        const created = await res.json();
        setSurveys((prev) => [created, ...prev]);
        showToast('✓ Pengajuan jadwal survey terkirim!');
        refreshAllFromApi();
        return;
      }
      const errData = await res.json().catch(() => ({}));
      showToast(errData.message || 'Gagal mengajukan jadwal survey.');
      return;
    }
    setSurveys((prev) => [{ id: `srv-${Date.now()}`, ...payload, status: 'Menunggu' }, ...prev]);
    showToast('✓ Pengajuan jadwal survey terkirim!');
  }

  async function handleRespondSurvey(surveyId, nextStatus) {
    if (apiOnline) {
      await fetch(`/api/surveys/${surveyId}`, {
        method: 'PATCH',
        headers: authHeaders({ 'Content-Type': 'application/json' }),
        body: JSON.stringify({ status: nextStatus }),
      });
      refreshAllFromApi();
    }
    setSurveys((prev) =>
      prev.map((s) => (s.id === surveyId ? { ...s, status: nextStatus } : s))
    );
    showToast(`✓ Jadwal survey diperbarui: ${nextStatus}`);
  }

  async function handleToggleRoomStatus(kostId) {
    const target = kosts.find((k) => k.id === kostId);
    if (!target) return;
    const nextStatus = target.status === 'READY' ? 'FILLED' : 'READY';
    const nextRooms = nextStatus === 'READY' ? Math.max(1, target.availableRooms) : 0;

    if (apiOnline) {
      await fetch(`/api/kosts/${kostId}`, {
        method: 'PATCH',
        headers: authHeaders({ 'Content-Type': 'application/json' }),
        body: JSON.stringify({ status: nextStatus, availableRooms: nextRooms }),
      });
    }

    setKosts((prev) =>
      prev.map((k) =>
        k.id === kostId ? { ...k, status: nextStatus, availableRooms: nextRooms } : k
      )
    );
  }

  async function handleUpdateKostDetails(kostId, updates) {
    if (apiOnline) {
      try {
        const res = await fetch(`/api/kosts/${kostId}`, {
          method: 'PATCH',
          headers: authHeaders({ 'Content-Type': 'application/json' }),
          body: JSON.stringify(updates),
        });
        if (!res.ok) {
          const err = await res.json().catch(() => ({}));
          showToast(err.message || `Gagal menyimpan perubahan (HTTP ${res.status}).`);
          return { ok: false, message: err.message };
        }
      } catch {
        showToast('Gagal terhubung ke server saat menyimpan perubahan.');
        return { ok: false };
      }
    }
    setKosts((prev) =>
      prev.map((k) => (k.id === kostId ? { ...k, ...updates } : k))
    );
    return { ok: true };
  }

  async function handleAddKost(newKostData) {
    if (apiOnline) {
      try {
        const res = await fetch('/api/kosts', {
          method: 'POST',
          headers: authHeaders({ 'Content-Type': 'application/json' }),
          body: JSON.stringify(newKostData),
        });
        if (res.ok) {
          const created = await res.json();
          setKosts((prev) => [created, ...prev]);
          showToast(
            created.partnerVerified
              ? '✓ Kost berhasil di-upload & tervalidasi!'
              : '✓ Kost berhasil di-upload & langsung tayang (menunggu centang biru Admin).'
          );
          refreshAllFromApi();
          return { ok: true };
        }
        const err = await res.json().catch(() => ({}));
        const msg =
          res.status === 413
            ? 'Ukuran foto terlalu besar. Kurangi jumlah foto atau pilih foto lebih kecil.'
            : err.message || `Gagal mengupload kost (HTTP ${res.status}).`;
        showToast(msg);
        return { ok: false, message: msg };
      } catch {
        const msg = 'Gagal terhubung ke server saat mengupload kost.';
        showToast(msg);
        return { ok: false, message: msg };
      }
    }

    const newKost = {
      id: `kost-${Date.now()}`,
      status: newKostData.availableRooms > 0 ? 'READY' : 'FILLED',
      ownerId: user?.id || 'usr-owner-1',
      image:
        'https://images.unsplash.com/photo-1555854877-bab0e564b8d5?auto=format&fit=crop&w=900&q=80',
      extraElectronicsFee: 50000,
      powerWatt: newKostData.lifestyle.listrikInclude ? '900 VA (Include)' : '1300 VA (Token)',
      rules: ['Aturan disesuaikan dengan preferensi gaya hidup kost'],
      facilities: ['WiFi', 'Kamar Mandi Dalam', 'Dapur Bersama'],
      partnerVerified: user?.role === 'admin',
      reviews: [],
      ...newKostData,
    };
    setKosts((prev) => [newKost, ...prev]);
    showToast(
      user?.role === 'admin'
        ? '✓ Kost berhasil ditambahkan (mode lokal)!'
        : '✓ Kost berhasil ditambahkan & langsung tayang (belum centang biru).'
    );
    return { ok: true };
  }

  async function handleVerifyTenant(kostId, tenantName) {
    if (apiOnline) {
      await fetch('/api/verified-tenants', {
        method: 'POST',
        headers: authHeaders({ 'Content-Type': 'application/json' }),
        body: JSON.stringify({ kostId, tenantName }),
      });
    }
    setVerifiedTenants((prev) => ({ ...prev, [`${kostId}:${tenantName}`]: true }));
    showToast(`✓ ${tenantName} disahkan sebagai penyewa`);
  }

  async function handleSubmitReview(kostId, review) {
    if (apiOnline) {
      const res = await fetch(`/api/kosts/${kostId}/reviews`, {
        method: 'POST',
        headers: authHeaders({ 'Content-Type': 'application/json' }),
        body: JSON.stringify(review),
      });
      if (res.ok) {
        const created = await res.json();
        setKosts((prev) =>
          prev.map((k) =>
            k.id === kostId ? { ...k, reviews: [created, ...k.reviews] } : k
          )
        );
        showToast('✓ Ulasan terverifikasi berhasil dikirim!');
        refreshAllFromApi();
        return;
      }
      const err = await res.json().catch(() => ({}));
      showToast(err.message || 'Gagal mengirim ulasan.');
      return;
    }

    const newReview = {
      id: `rev-${Date.now()}`,
      verified: true,
      date: 'Hari ini',
      ...review,
    };
    setKosts((prev) =>
      prev.map((k) =>
        k.id === kostId ? { ...k, reviews: [newReview, ...k.reviews] } : k
      )
    );
  }

  async function handleTogglePartnerVerified(kostId, nextVerified) {
    await handleUpdateKostDetails(kostId, { partnerVerified: nextVerified });
  }

  async function handleDeleteKost(kostId) {
    if (apiOnline) {
      const res = await fetch(`/api/kosts/${kostId}`, {
        method: 'DELETE',
        headers: authHeaders(),
      });
      if (!res.ok) return;
      refreshAllFromApi();
    }
    setKosts((prev) => prev.filter((k) => k.id !== kostId));
    setCompareIds((prev) => prev.filter((id) => id !== kostId));
    setFavoriteIds((prev) => prev.filter((id) => id !== kostId));
    showToast('✓ Postingan kost berhasil dihapus');
  }

  async function handleAddFaq(faq) {
    if (apiOnline) {
      const res = await fetch('/api/faqs', {
        method: 'POST',
        headers: authHeaders({ 'Content-Type': 'application/json' }),
        body: JSON.stringify(faq),
      });
      if (res.ok) {
        const created = await res.json();
        setFaqs((prev) => [...prev, created]);
        refreshAllFromApi();
        return;
      }
    }
    setFaqs((prev) => [...prev, { id: `faq-${Date.now()}`, ...faq }]);
  }

  async function handleDeleteFaq(faqId) {
    if (apiOnline) {
      await fetch(`/api/faqs/${faqId}`, {
        method: 'DELETE',
        headers: authHeaders(),
      });
      refreshAllFromApi();
    }
    setFaqs((prev) => prev.filter((f) => f.id !== faqId));
  }

  return (
    <div className="relative min-h-screen overflow-x-hidden bg-gradient-to-br from-[#ede9fe] via-[#e9d5ff]/85 to-[#ddd6fe]">
      {/* Dekorasi gelombang ungu lembut di latar belakang */}
      <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
        <div className="absolute -top-32 -left-32 h-96 w-96 rounded-full bg-purple-400/25 blur-3xl" />
        <div className="absolute top-1/3 -right-24 h-96 w-96 rounded-full bg-violet-400/25 blur-3xl" />
        <div className="absolute -bottom-32 left-1/3 h-96 w-96 rounded-full bg-fuchsia-300/20 blur-3xl" />
      </div>
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        compareCount={compareIds.length}
        favoriteCount={favoriteIds.length}
        surveyCount={customerSurveyCount}
        user={user}
        onOpenAuth={(mode) => handleOpenAuth(mode)}
        onOpenProfile={() => setProfileOpen(true)}
        onOpenMatcher={() => setMatcherOpen(true)}
        onOpenOwnerDashboard={handleOpenOwnerDashboard}
        onLogout={handleLogout}
      />

      <main className="mx-auto max-w-7xl px-3 pt-4 sm:px-6 sm:pt-6">
        <div key={activeTab} className="animate-fade-up">
        {activeTab === 'explore' && (
          <div className="space-y-5 sm:space-y-6">
            {/* Split Hero Banner dengan Carousel & Search */}
            <HeroBanner
              searchQuery={searchQuery}
              onSearchChange={setSearchQuery}
              totalKosts={publicKosts.length}
            />

            {/* Quick Lifestyle Pill Bar */}
            <div className="flex w-full touch-pan-x items-center gap-2 overflow-x-auto pb-1">
              <button
                type="button"
                onClick={() => setMatcherOpen(true)}
                className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-gradient-to-r from-[#5B21B6] to-[#7C3AED] px-4 py-2 text-xs font-bold text-white shadow-xs lg:hidden"
              >
                <Sparkles className="h-3.5 w-3.5" />
                Cek Kecocokan
              </button>
              <button
                type="button"
                onClick={handleResetFilters}
                className={`shrink-0 rounded-full px-4 py-2 text-xs font-bold transition ${
                  !Object.values(selectedFilters).some(Boolean)
                    ? 'bg-[#5B21B6] text-white shadow-xs'
                    : 'border border-purple-200 bg-[#faf5ff]/85 text-slate-700 hover:bg-purple-100/70'
                }`}
              >
                Semua
              </button>
              {LIFESTYLE_FILTERS.map((f) => {
                const active = Boolean(selectedFilters[f.id]);
                return (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => handleToggleFilter(f.id)}
                    className={`shrink-0 rounded-full px-4 py-2 text-xs font-semibold transition ${
                      active
                        ? 'bg-[#5B21B6] text-white shadow-xs'
                        : 'border border-purple-200 bg-[#faf5ff]/85 text-slate-700 hover:border-purple-400 hover:text-[#5B21B6]'
                    }`}
                  >
                    {f.label}
                  </button>
                );
              })}
            </div>

            {/* Filter + Grid Listing */}
            <div className="grid gap-5 lg:grid-cols-12 lg:gap-6">
              <div className="min-w-0 lg:col-span-3">
                <FilterSidebar
                  selectedFilters={selectedFilters}
                  onToggleFilter={handleToggleFilter}
                  selectedGender={selectedGender}
                  onSelectGender={setSelectedGender}
                  priceRange={priceRange}
                  onSelectPriceRange={setPriceRange}
                  maxDistance={maxDistance}
                  onSelectMaxDistance={setMaxDistance}
                  onlyReady={onlyReady}
                  onToggleReady={() => setOnlyReady((v) => !v)}
                  onReset={handleResetFilters}
                />
              </div>

              <div className="min-w-0 lg:col-span-9">
                <div className="mb-4 space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="text-xs font-semibold text-slate-700 sm:text-sm">
                      Menampilkan{' '}
                      <span className="font-bold text-[#5B21B6]">
                        {filteredKosts.length}
                      </span>{' '}
                      kost
                      <span className="ml-1.5 text-[11px] font-bold text-[#5B21B6] sm:hidden">
                        • Geser ke samping →
                      </span>
                    </p>
                    <div className="flex items-center gap-2">
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                          apiOnline
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-white/80 text-slate-500'
                        }`}
                      >
                        {apiOnline ? '● Database MySQL Aktif' : '○ Mode Simulasi Lokal'}
                      </span>
                      <select
                        value={sortBy}
                        onChange={(e) => setSortBy(e.target.value)}
                        className="rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700"
                      >
                        <option value="default">Urutkan: Terbaru</option>
                        <option value="price-asc">Harga Terendah</option>
                        <option value="rating-desc">Rating Tertinggi</option>
                      </select>
                    </div>
                  </div>

                  {/* Active Filter Chips */}
                  {(onlyReady ||
                    selectedGender !== 'Semua' ||
                    priceRange !== 'all' ||
                    Object.values(selectedFilters).some(Boolean)) && (
                    <div className="flex flex-wrap items-center gap-1.5">
                      {onlyReady && (
                        <button
                          onClick={() => setOnlyReady(false)}
                          className="inline-flex items-center gap-1 rounded-full border border-emerald-300 bg-white px-2.5 py-1 text-[11px] font-semibold text-emerald-700 shadow-2xs hover:bg-emerald-50"
                        >
                          Hanya READY <X className="h-3 w-3" />
                        </button>
                      )}
                      {selectedGender !== 'Semua' && (
                        <button
                          onClick={() => setSelectedGender('Semua')}
                          className="inline-flex items-center gap-1 rounded-full border border-orange-300 bg-white px-2.5 py-1 text-[11px] font-semibold text-[#5B21B6] shadow-2xs hover:bg-orange-50"
                        >
                          {selectedGender} <X className="h-3 w-3" />
                        </button>
                      )}
                      {priceRange !== 'all' && (
                        <button
                          onClick={() => setPriceRange('all')}
                          className="inline-flex items-center gap-1 rounded-full border border-orange-300 bg-white px-2.5 py-1 text-[11px] font-semibold text-[#5B21B6] shadow-2xs hover:bg-orange-50"
                        >
                          Filter Harga <X className="h-3 w-3" />
                        </button>
                      )}
                      {LIFESTYLE_FILTERS.filter((f) => selectedFilters[f.id]).map((f) => (
                        <button
                          key={f.id}
                          onClick={() => handleToggleFilter(f.id)}
                          className="inline-flex items-center gap-1 rounded-full border border-orange-300 bg-white px-2.5 py-1 text-[11px] font-semibold text-[#5B21B6] shadow-2xs hover:bg-orange-50"
                        >
                          {f.label} <X className="h-3 w-3" />
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                {filteredKosts.length === 0 ? (
                  <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center">
                    <p className="font-bold text-[#5B21B6]">
                      Tidak ada kost yang cocok dengan kombinasi filter ini.
                    </p>
                    <button
                      onClick={handleResetFilters}
                      className="mt-3 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-bold text-white"
                    >
                      Reset Semua Filter
                    </button>
                  </div>
                ) : (
                  <>
                    {/* Tampilan HP: Baris 1 Geser Samping + Baris Bawahnya Grid 2 Kolom */}
                    <div className="space-y-4 sm:hidden">
                      <div className="flex w-full touch-pan-x snap-x snap-mandatory gap-3 overflow-x-auto pb-2">
                        {filteredKosts.slice(0, 4).map((kost) => (
                          <KostCard
                            key={`swipe-${kost.id}`}
                            kost={kost}
                            isCompared={compareIds.includes(kost.id)}
                            isFavorite={favoriteIds.includes(kost.id)}
                            onToggleCompare={handleToggleCompare}
                            onToggleFavorite={handleToggleFavorite}
                            onSelectDetail={(k) => setDetailKostId(k.id)}
                            className="w-[245px] shrink-0 snap-start"
                          />
                        ))}
                      </div>

                      <div>
                        <p className="mb-2 text-xs font-extrabold text-slate-800">
                          Semua Daftar Kost ({filteredKosts.length})
                        </p>
                        <div className="grid grid-cols-2 gap-2.5">
                          {filteredKosts.map((kost) => (
                            <KostCard
                              key={`grid-${kost.id}`}
                              kost={kost}
                              compact
                              isCompared={compareIds.includes(kost.id)}
                              isFavorite={favoriteIds.includes(kost.id)}
                              onToggleCompare={handleToggleCompare}
                              onToggleFavorite={handleToggleFavorite}
                              onSelectDetail={(k) => setDetailKostId(k.id)}
                            />
                          ))}
                        </div>
                      </div>
                    </div>

                    {/* Tampilan Tablet & Laptop: Grid 2-3 Kolom */}
                    <div className="hidden gap-4 sm:grid sm:grid-cols-2 xl:grid-cols-3">
                      {filteredKosts.map((kost) => (
                        <KostCard
                          key={kost.id}
                          kost={kost}
                          isCompared={compareIds.includes(kost.id)}
                          isFavorite={favoriteIds.includes(kost.id)}
                          onToggleCompare={handleToggleCompare}
                          onToggleFavorite={handleToggleFavorite}
                          onSelectDetail={(k) => setDetailKostId(k.id)}
                        />
                      ))}
                    </div>
                  </>
                )}
              </div>
            </div>

            {/* Bagian Peta Lokasi Kost */}
            <KostMapSection
              kosts={filteredKosts.length > 0 ? filteredKosts : publicKosts}
              onSelectDetail={(k) => setDetailKostId(k.id)}
            />
          </div>
        )}

        {activeTab === 'map' && (
          <KostMapSection
            kosts={publicKosts}
            fullPage
            onSelectDetail={(k) => setDetailKostId(k.id)}
          />
        )}

        {activeTab === 'favorites' && (
          <FavoritesView
            favoriteKosts={favoriteKosts}
            compareIds={compareIds}
            favoriteIds={favoriteIds}
            onToggleCompare={handleToggleCompare}
            onToggleFavorite={handleToggleFavorite}
            onSelectDetail={(k) => setDetailKostId(k.id)}
            onGoExplore={() => setActiveTab('explore')}
          />
        )}

        {activeTab === 'mykost' && (
          <MyKostView
            user={user}
            kosts={kosts}
            surveys={surveys}
            verifiedTenants={verifiedTenants}
            onSelectDetail={(k) => setDetailKostId(k.id)}
            onOpenOwnerDashboard={handleOpenOwnerDashboard}
            onOpenAuth={(mode) => handleOpenAuth(mode)}
            onGoExplore={() => setActiveTab('explore')}
          />
        )}

        {activeTab === 'compare' && (
          <CompareView
            comparedKosts={comparedKosts}
            onRemoveCompare={handleToggleCompare}
            onSelectDetail={(k) => setDetailKostId(k.id)}
            onGoExplore={() => setActiveTab('explore')}
          />
        )}

        {activeTab === 'surveys' && (
          <CustomerSurveysView
            surveys={surveys}
            user={user}
            onCancelSurvey={(surveyId) => handleRespondSurvey(surveyId, 'Dibatalkan')}
            onOpenAuth={(mode) => handleOpenAuth(mode)}
            onGoExplore={() => setActiveTab('explore')}
          />
        )}

        {activeTab === 'owner' && user?.role === 'owner' && (
          <OwnerDashboard
            key={user.id}
            kosts={kosts.filter((k) => !k.ownerId || k.ownerId === user.id)}
            surveys={surveys.filter((s) =>
              kosts
                .filter((k) => !k.ownerId || k.ownerId === user.id)
                .some((k) => k.id === s.kostId)
            )}
            user={user}
            onToggleRoomStatus={handleToggleRoomStatus}
            onUpdateKostDetails={handleUpdateKostDetails}
            onAddKost={handleAddKost}
            onDeleteKost={handleDeleteKost}
            onRespondSurvey={handleRespondSurvey}
            verifiedTenants={verifiedTenants}
            onVerifyTenant={handleVerifyTenant}
          />
        )}

        {activeTab === 'admin' && user?.role === 'admin' && (
          <AdminDashboard
            kosts={kosts}
            surveys={surveys}
            faqs={faqs}
            metrics={adminMetrics}
            usersList={adminUsers}
            onTogglePartnerVerified={handleTogglePartnerVerified}
            onDeleteKost={handleDeleteKost}
            onAddFaq={handleAddFaq}
            onDeleteFaq={handleDeleteFaq}
          />
        )}
        </div>
      </main>

      <KostDetailModal
        key={detailKost?.id || 'closed'}
        kost={detailKost}
        isFavorite={detailKost ? favoriteIds.includes(detailKost.id) : false}
        isCompared={detailKost ? compareIds.includes(detailKost.id) : false}
        onToggleFavorite={handleToggleFavorite}
        onToggleCompare={handleToggleCompare}
        onClose={() => setDetailKostId(null)}
        onOpenAuth={() => {
          setDetailKostId(null);
          handleOpenAuth(
            'login',
            'seeker',
            'Masuk atau buat akun terlebih dahulu untuk mengajukan jadwal survey.'
          );
        }}
        onSubmitSurvey={handleSubmitSurvey}
        verifiedTenants={verifiedTenants}
        onSubmitReview={handleSubmitReview}
        user={user}
      />

      <AuthModal
        key={`${authModalState.open}-${authModalState.mode}-${authModalState.role}`}
        open={authModalState.open}
        initialMode={authModalState.mode}
        initialRole={authModalState.role}
        notice={authModalState.notice}
        onClose={() => setAuthModalState((prev) => ({ ...prev, open: false }))}
        onLoginAccount={handleLoginAccount}
        onRegisterAccount={handleRegisterAccount}
      />

      <ProfileModal
        key={`${profileOpen}-${user?.id || ''}`}
        open={profileOpen}
        user={user}
        apiOnline={apiOnline}
        favoriteCount={favoriteIds.length}
        surveyCount={customerSurveyCount}
        myKostCount={myKostCount}
        settings={settings}
        onUpdateSettings={handleUpdateSettings}
        onClose={() => setProfileOpen(false)}
        onSaveProfile={handleSaveProfile}
        onOpenAuth={(mode) => handleOpenAuth(mode)}
        onLogout={handleLogout}
        onNavigateTab={(tab) => setActiveTab(tab)}
      />

      <LifestyleMatcherModal
        open={matcherOpen}
        onClose={() => setMatcherOpen(false)}
        kosts={publicKosts}
        onSelectDetail={(k) => setDetailKostId(k.id)}
      />

      {toastMsg && (
        <div className="pointer-events-none fixed top-20 left-1/2 z-50 -translate-x-1/2 rounded-full bg-slate-900/90 px-4 py-2 text-xs font-bold text-white shadow-lg backdrop-blur">
          {toastMsg}
        </div>
      )}

      {settings.showChatbot !== false && (
        <div className={activeTab === 'compare' ? 'hidden lg:block' : ''}>
          <ChatbotWidget
            kosts={publicKosts}
            faqs={faqs}
            onSelectKost={(k) => setDetailKostId(k.id)}
          />
        </div>
      )}

      {/* Floating Compare Bar */}
      {activeTab === 'explore' && comparedKosts.length > 0 && (
        <div className="fixed bottom-18 left-3 z-30 flex items-center gap-1.5 rounded-full border border-purple-200 bg-white/95 p-1.5 shadow-xl backdrop-blur lg:bottom-5 lg:left-5 lg:gap-2 lg:rounded-2xl lg:px-3.5 lg:py-2">
          <div className="hidden max-w-[260px] items-center gap-1.5 truncate text-xs font-bold text-slate-700 lg:flex">
            <GitCompare className="h-4 w-4 shrink-0 text-[#5B21B6]" />
            <span className="truncate">{comparedKosts.map((k) => k.name).join(' vs ')}</span>
          </div>
          <button
            type="button"
            onClick={() => setActiveTab('compare')}
            className="flex items-center gap-1.5 rounded-full bg-[#5B21B6] px-3 py-1.5 text-[11px] font-bold whitespace-nowrap text-white transition hover:bg-[#4C1D95] lg:rounded-xl lg:text-xs"
          >
            <GitCompare className="h-3.5 w-3.5 lg:hidden" />
            Bandingkan ({comparedKosts.length}/3)
          </button>
          <button
            type="button"
            onClick={() => setCompareIds([])}
            aria-label="Kosongkan perbandingan"
            title="Kosongkan perbandingan"
            className="flex h-7 w-7 items-center justify-center rounded-full text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}
      {/* Footer */}
      <footer className="mt-14 bg-gradient-to-r from-[#4C1D95] to-[#6D28D9] py-7 pb-36 text-xs text-purple-100 lg:pb-24">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 sm:px-6">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-white text-[#5B21B6]">
              <Home className="h-4 w-4" />
            </div>
            <div>
              <span className="text-sm font-extrabold text-white">KostMatch</span>
              <p className="text-[11px] text-purple-200">
                Teman Terbaik Mencari Kost Sesuai Gaya Hidup
              </p>
            </div>
          </div>
          <p className="text-purple-200">© 2026 KostMatch • Semua hak dilindungi</p>
        </div>
      </footer>

      {/* Mobile & Tablet Bottom Navigation Bar */}
      <nav className="fixed right-0 bottom-0 left-0 z-30 grid grid-cols-5 border-t border-purple-200 bg-[#faf5ff]/95 px-1 py-1.5 backdrop-blur-md lg:hidden">
        <button
          type="button"
          onClick={() => setActiveTab('explore')}
          className={`flex flex-col items-center gap-0.5 py-1 text-[10px] font-bold ${
            activeTab === 'explore' ? 'text-[#5B21B6]' : 'text-slate-500'
          }`}
        >
          <Home className="h-4 w-4" />
          Beranda
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('map')}
          className={`flex flex-col items-center gap-0.5 py-1 text-[10px] font-bold ${
            activeTab === 'map' ? 'text-[#5B21B6]' : 'text-slate-500'
          }`}
        >
          <MapPin className="h-4 w-4" />
          Peta
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('mykost')}
          className={`flex flex-col items-center gap-0.5 py-1 text-[10px] font-bold ${
            activeTab === 'mykost' ? 'text-[#5B21B6]' : 'text-slate-500'
          }`}
        >
          <Building2 className="h-4 w-4" />
          Kost Saya
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('surveys')}
          className={`flex flex-col items-center gap-0.5 py-1 text-[10px] font-bold ${
            activeTab === 'surveys' ? 'text-[#5B21B6]' : 'text-slate-500'
          }`}
        >
          <CalendarClock className="h-4 w-4" />
          Survey
        </button>
        <button
          type="button"
          onClick={() => setProfileOpen(true)}
          className={`flex flex-col items-center gap-0.5 py-1 text-[10px] font-bold ${
            profileOpen ? 'text-[#5B21B6]' : 'text-slate-500'
          }`}
        >
          <User className="h-4 w-4" />
          Profil
        </button>
      </nav>
    </div>
  );
}
