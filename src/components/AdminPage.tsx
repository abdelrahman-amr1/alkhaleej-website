import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Clock,
  Edit3,
  Eye,
  EyeOff,
  ImagePlus,
  Loader2,
  Lock,
  LogOut,
  MessageCircle,
  PhoneCall,
  Plus,
  Save,
  Search,
  ShieldAlert,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { FormEvent, useEffect, useMemo, useState } from 'react';
import { CarVariant, FleetCar } from '../data/fleet';

interface AdminPageProps {
  initialCars: FleetCar[];
  onCarsPublished: (cars: FleetCar[]) => void;
  onExitAdmin: () => void;
}

interface TrialState {
  subscriptionActive: boolean;
  expired: boolean;
  startAt: number;
  expiresAt: number;
  serverOffsetMs: number;
}

const SESSION_KEY = 'alkhaleej_admin_token';
const DEV_PHONE_DISPLAY = '01128007078';
const DEV_WHATSAPP_URL = `https://api.whatsapp.com/send?phone=201128007078&text=${encodeURIComponent(
  'السلام عليكم م. عبدالرحمن عمرو، أرغب في تأكيد وتفعيل اشتراك لوحة إدارة موقع شركة الخليج.'
)}`;
const DEFAULT_TRIAL_START = Date.parse('2026-12-15T23:18:00+02:00');
const DEFAULT_TRIAL_END = Date.parse('2026-12-22T23:18:00+02:00');

function formatCountdown(ms: number) {
  const safe = Math.max(0, ms);
  const totalSec = Math.floor(safe / 1000);
  const days = Math.floor(totalSec / 86400);
  const hours = Math.floor((totalSec % 86400) / 3600);
  const minutes = Math.floor((totalSec % 3600) / 60);
  const seconds = totalSec % 60;
  return { days, hours, minutes, seconds };
}

async function compressImageToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Failed to read image file'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Invalid image file'));
      img.onload = () => {
        const maxDim = 1200;
        let { width, height } = img;
        if (width > maxDim || height > maxDim) {
          if (width >= height) {
            height = Math.round((height * maxDim) / width);
            width = maxDim;
          } else {
            width = Math.round((width * maxDim) / height);
            height = maxDim;
          }
        }
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) return reject(new Error('Canvas not supported'));
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/jpeg', 0.85));
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

function computeSortScore(price: number, currency: 'EGP' | 'USD'): number {
  return currency === 'USD' ? Math.round(price * 50) : Math.round(price);
}

function createEmptyCar(): FleetCar {
  return {
    id: `car-${Date.now()}`,
    nameAr: '',
    nameEn: '',
    brand: '',
    year: new Date().getFullYear(),
    category: 'suv',
    tier: 'egp',
    priceValue: 3000,
    currency: 'EGP',
    sortOrderScore: 3000,
    seats: 5,
    badgeAr: '',
    badgeEn: '',
    specsAr: ['شاملة السائق داخل القاهرة'],
    specsEn: ['Chauffeur Included in Cairo'],
    variants: [],
  };
}

export function AdminPage({ initialCars, onCarsPublished, onExitAdmin }: AdminPageProps) {
  const [token, setToken] = useState<string>(() => sessionStorage.getItem(SESSION_KEY) || '');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [honeypot, setHoneypot] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState('');
  const [githubConfigured, setGithubConfigured] = useState(true);

  const [cars, setCars] = useState<FleetCar[]>(initialCars);
  const [hasUnsaved, setHasUnsaved] = useState(false);
  const [search, setSearch] = useState('');
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const [editingCar, setEditingCar] = useState<FleetCar | null>(null);
  const [isNewCar, setIsNewCar] = useState(false);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [newColorAr, setNewColorAr] = useState('');
  const [newColorEn, setNewColorEn] = useState('');
  const [localPreviews, setLocalPreviews] = useState<Record<string, string>>({});

  const [trial, setTrial] = useState<TrialState>({
    subscriptionActive: false,
    expired: Date.now() >= DEFAULT_TRIAL_END,
    startAt: DEFAULT_TRIAL_START,
    expiresAt: DEFAULT_TRIAL_END,
    serverOffsetMs: 0,
  });
  const [nowTick, setNowTick] = useState(() => Date.now());

  // Sync authoritative 5-day trial status from server (without requiring login)
  useEffect(() => {
    (async () => {
      try {
        const res = await fetch('/api/auth?mode=status');
        if (!res.ok) return;
        const data = (await res.json()) as {
          trial?: {
            subscriptionActive: boolean;
            expired: boolean;
            serverNow: number;
            startAt: number;
            expiresAt: number;
          };
        };
        if (data.trial) {
          const offset = data.trial.serverNow - Date.now();
          setTrial({
            subscriptionActive: data.trial.subscriptionActive,
            expired: data.trial.expired,
            startAt: data.trial.startAt,
            expiresAt: data.trial.expiresAt,
            serverOffsetMs: offset,
          });
          if (data.trial.expired) {
            sessionStorage.removeItem(SESSION_KEY);
            setToken('');
          }
        }
      } catch {
        // Keep local defaults if offline
      }
    })();
  }, []);

  useEffect(() => {
    const timer = window.setInterval(() => setNowTick(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  const effectiveNow = nowTick + trial.serverOffsetMs;
  const remainingMs = Math.max(0, trial.expiresAt - effectiveNow);
  const totalTrialMs = Math.max(1, trial.expiresAt - trial.startAt);
  const progressPct = Math.min(100, Math.max(4, Math.round((remainingMs / totalTrialMs) * 100)));
  const isTrialExpired = !trial.subscriptionActive && (trial.expired || remainingMs <= 0);
  const cd = formatCountdown(remainingMs);

  // Verify existing session and load latest fleet from GitHub API when authenticated
  useEffect(() => {
    if (!token) return;
    (async () => {
      try {
        const res = await fetch('/api/auth', {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (!res.ok) {
          sessionStorage.removeItem(SESSION_KEY);
          setToken('');
          return;
        }
        const info = (await res.json()) as { githubConfigured?: boolean };
        setGithubConfigured(Boolean(info.githubConfigured));

        const fleetRes = await fetch('/api/fleet', {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (fleetRes.ok) {
          const data = (await fleetRes.json()) as { cars?: FleetCar[] | null };
          if (Array.isArray(data.cars) && data.cars.length > 0) {
            setCars(data.cars);
          }
        }
      } catch {
        // Keep initialCars if offline/local
      }
    })();
  }, [token]);

  const handleLogin = async (e: FormEvent) => {
    e.preventDefault();
    setAuthError('');
    setAuthLoading(true);
    try {
      const res = await fetch('/api/auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password, website: honeypot }),
      });
      const data = (await res.json()) as {
        token?: string;
        githubConfigured?: boolean;
        error?: string;
      };
      if (res.status === 403 && data.error === 'TRIAL_EXPIRED') {
        setTrial((prev) => ({ ...prev, expired: true }));
        return;
      }
      if (!res.ok || !data.token) {
        setAuthError(
          res.status === 429
            ? 'تم حظر المحاولات مؤقتاً لكثرة المحاولات الخاطئة. انتظر دقائق وحاول مجدداً.'
            : res.status === 401
            ? 'اسم المستخدم أو كلمة المرور غير صحيحة'
            : data.error || 'تعذر تسجيل الدخول — تأكد من إعدادات Vercel'
        );
        return;
      }
      sessionStorage.setItem(SESSION_KEY, data.token);
      setToken(data.token);
      setGithubConfigured(Boolean(data.githubConfigured));
    } catch {
      setAuthError('حدث خطأ في الاتصال بالخادم (/api/auth)');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleLogout = () => {
    sessionStorage.removeItem(SESSION_KEY);
    setToken('');
    setPassword('');
  };

  const handleQuickPriceChange = (id: string, rawPrice: string, currency?: 'EGP' | 'USD') => {
    const val = Math.max(0, Number(rawPrice) || 0);
    setCars((prev) =>
      prev.map((c) => {
        if (c.id !== id) return c;
        const nextCur = currency ?? c.currency;
        const nextTier = nextCur === 'USD' ? 'vip' : 'egp';
        return {
          ...c,
          priceValue: val,
          currency: nextCur,
          tier: nextTier,
          sortOrderScore: computeSortScore(val, nextCur),
        };
      })
    );
    setHasUnsaved(true);
  };

  const handleDeleteCar = (id: string, name: string) => {
    if (!window.confirm(`هل أنت متأكد من حذف سيارة "${name}" من المنيو؟`)) return;
    setCars((prev) => prev.filter((c) => c.id !== id));
    setHasUnsaved(true);
  };

  const handlePublishAll = async () => {
    setSaving(true);
    setToast(null);
    try {
      const res = await fetch('/api/fleet', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ cars }),
      });
      const data = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok || !data.ok) {
        setToast({
          type: 'error',
          text: data.error || 'تعذر حفظ التعديلات. تأكد من وجود GITHUB_TOKEN في Vercel.',
        });
        return;
      }
      setHasUnsaved(false);
      onCarsPublished(cars);
      setToast({
        type: 'success',
        text: 'تم حفظ ونشر التعديلات بنجاح! سيتحدث الموقع للجميع خلال ~15-25 ثانية.',
      });
    } catch {
      setToast({ type: 'error', text: 'فشل الاتصال بـ /api/fleet أثناء الحفظ.' });
    } finally {
      setSaving(false);
    }
  };

  const handleUploadVariantPhoto = async (file: File) => {
    if (!editingCar) return;
    setUploadingPhoto(true);
    setToast(null);
    try {
      const base64Data = await compressImageToBase64(file);
      const res = await fetch('/api/upload', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ filename: file.name, base64Data }),
      });
      const data = (await res.json()) as { ok?: boolean; url?: string; error?: string };
      if (!res.ok || !data.url) {
        setToast({ type: 'error', text: data.error || 'فشل رفع الصورة' });
        return;
      }

      const uploadedUrl = data.url;
      setLocalPreviews((prev) => ({ ...prev, [uploadedUrl]: base64Data }));
      const nextVariant: CarVariant = {
        labelAr: newColorAr.trim() || `صورة ${editingCar.variants.length + 1}`,
        labelEn: newColorEn.trim() || `Photo ${editingCar.variants.length + 1}`,
        image: uploadedUrl,
      };
      setEditingCar({
        ...editingCar,
        variants: [...editingCar.variants, nextVariant],
      });
      setNewColorAr('');
      setNewColorEn('');
      setToast({
        type: 'success',
        text: 'تم رفع الصورة بنجاح! اضغط "حفظ بيانات السيارة" ثم "حفظ ونشر" لاعتمادها.',
      });
    } catch (err) {
      setToast({
        type: 'error',
        text: err instanceof Error ? err.message : 'حدث خطأ أثناء معالجة الصورة',
      });
    } finally {
      setUploadingPhoto(false);
    }
  };

  const handleSaveCarModal = (e: FormEvent) => {
    e.preventDefault();
    if (!editingCar) return;
    if (editingCar.variants.length === 0) {
      setToast({ type: 'error', text: 'يرجى رفع صورة واحدة على الأقل للسيارة.' });
      return;
    }

    const normalized: FleetCar = {
      ...editingCar,
      tier: editingCar.currency === 'USD' ? 'vip' : 'egp',
      sortOrderScore: computeSortScore(editingCar.priceValue, editingCar.currency),
    };

    if (isNewCar) {
      setCars((prev) => [normalized, ...prev]);
    } else {
      setCars((prev) => prev.map((c) => (c.id === normalized.id ? normalized : c)));
    }
    setHasUnsaved(true);
    setEditingCar(null);
    setIsNewCar(false);
  };

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = q
      ? cars.filter(
          (c) =>
            c.nameAr.toLowerCase().includes(q) ||
            c.nameEn.toLowerCase().includes(q) ||
            c.brand.toLowerCase().includes(q)
        )
      : cars;
    return [...list].sort((a, b) => a.sortOrderScore - b.sortOrderScore);
  }, [cars, search]);

  const trialBanner = !trial.subscriptionActive ? (
    <div className="border-b border-amber-400/35 bg-gradient-to-l from-amber-500/15 via-obsidian-900 to-obsidian-950 px-4 py-3 text-white">
      <div className="mx-auto flex max-w-7xl flex-col gap-2.5 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-1 flex-col gap-1.5">
          <div className="flex flex-wrap items-center gap-2 text-xs sm:text-sm">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-400/20 px-3 py-0.5 text-xs font-extrabold text-amber-300 ring-1 ring-amber-400/40">
              <Loader2 className="h-3.5 w-3.5 animate-spin text-amber-300" />
              <span>فترة تجربة (7 أيام من الإطلاق)</span>
            </span>
            <span className="font-bold text-white">
              متبقي لتأكيد الاشتراك:{' '}
              <span className="text-amber-300">
                {cd.days} {cd.days >= 3 && cd.days <= 10 ? 'أيام' : 'يوم'} •{' '}
                {String(cd.hours).padStart(2, '0')} ساعة :{' '}
                {String(cd.minutes).padStart(2, '0')} دقيقة :{' '}
                {String(cd.seconds).padStart(2, '0')} ثانية
              </span>
            </span>
          </div>

          {/* Animated Loading / Countdown Progress Bar */}
          <div className="flex items-center gap-3">
            <div className="h-2 flex-1 overflow-hidden rounded-full bg-white/10">
              <div
                className="h-full rounded-full bg-gradient-to-r from-amber-400 via-gold-400 to-emerald-400 transition-all duration-1000"
                style={{ width: `${progressPct}%` }}
              />
            </div>
            <span className="shrink-0 text-[11px] font-semibold text-zinc-300">
              جاري انتظار تأكيد التفعيل ({progressPct}%)
            </span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <a
            href={DEV_WHATSAPP_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-emerald-500 to-emerald-600 px-4 py-2 text-xs font-extrabold text-white shadow-lg transition hover:brightness-110"
          >
            <MessageCircle className="h-4 w-4" />
            <span>تواصل مع المطور لتأكيد الاشتراك</span>
          </a>
          <a
            href={`tel:+2${DEV_PHONE_DISPLAY}`}
            dir="ltr"
            className="inline-flex items-center gap-1.5 rounded-full border border-gold-400/35 bg-obsidian-950 px-3.5 py-2 text-xs font-bold text-gold-300 transition hover:border-gold-400"
          >
            <PhoneCall className="h-3.5 w-3.5" />
            <span>{DEV_PHONE_DISPLAY}</span>
          </a>
        </div>
      </div>
    </div>
  ) : null;

  // === HARD LOCK VIEW WHEN 5-DAY TRIAL EXPIRES ===
  if (isTrialExpired) {
    return (
      <div
        dir="rtl"
        className="flex min-h-screen flex-col items-center justify-center bg-obsidian-950 px-4 py-12 text-white"
      >
        <div className="glass-panel gold-border-glow w-full max-w-lg rounded-3xl p-7 text-center sm:p-10">
          <img
            src="/images/logo.png"
            alt="شركة الخليج"
            className="mx-auto h-14 w-auto object-contain"
          />
          <div className="mx-auto mt-6 inline-flex h-16 w-16 items-center justify-center rounded-2xl border border-red-500/35 bg-red-500/15 text-red-400">
            <ShieldAlert className="h-8 w-8" />
          </div>

          <h1 className="mt-5 text-2xl font-extrabold text-white">
            انتهت الفترة التجريبية (7 أيام)
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-zinc-300">
            تم إيقاف لوحة الإدارة مؤقتاً لانتهاء مدة التجربة. لتأكيد الاشتراك وتفعيل اللوحة بشكل دائم
            يرجى التواصل مع المطور مباشرة:
          </p>

          <div className="mt-5 rounded-2xl border border-gold-400/25 bg-obsidian-900/90 p-4 text-xs text-zinc-300">
            <p className="font-extrabold text-gold-300">
              المهندس عبدالرحمن عمرو للابتكار التقني
            </p>
            <p className="mt-1">
              هاتف وواتساب: <strong dir="ltr">{DEV_PHONE_DISPLAY}</strong>
            </p>
          </div>

          <div className="mt-6 flex flex-col gap-3 sm:flex-row">
            <a
              href={DEV_WHATSAPP_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex flex-1 items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-emerald-500 to-emerald-600 px-5 py-3.5 text-sm font-extrabold text-white shadow-lg transition hover:brightness-110"
            >
              <MessageCircle className="h-5 w-5" />
              <span>تواصل مع المطور لتأكيد الاشتراك</span>
            </a>

            <a
              href={`tel:+2${DEV_PHONE_DISPLAY}`}
              className="inline-flex items-center justify-center gap-2 rounded-2xl border border-gold-400/35 bg-obsidian-850 px-5 py-3.5 text-sm font-bold text-gold-200 transition hover:border-gold-400"
            >
              <PhoneCall className="h-4 w-4" />
              <span>اتصال مباشر</span>
            </a>
          </div>

          <button
            type="button"
            onClick={onExitAdmin}
            className="mt-6 inline-flex items-center justify-center gap-1.5 text-xs font-semibold text-zinc-400 transition hover:text-gold-300"
          >
            <ArrowRight className="h-3.5 w-3.5" />
            <span>العودة إلى الموقع الرئيسي</span>
          </button>
        </div>
      </div>
    );
  }

  // === LOGIN VIEW ===
  if (!token) {
    return (
      <div dir="rtl" className="flex min-h-screen flex-col bg-obsidian-950 text-white">
        {trialBanner}
        <div className="flex flex-1 items-center justify-center px-4 py-10">
          <div className="glass-panel gold-border-glow w-full max-w-md rounded-3xl p-7 sm:p-9">
            <div className="flex flex-col items-center text-center">
              <img src="/images/logo.png" alt="شركة الخليج" className="h-14 w-auto object-contain" />
              <div className="mt-4 inline-flex items-center gap-1.5 rounded-full border border-gold-400/30 bg-gold-400/10 px-3.5 py-1 text-xs font-bold text-gold-300">
                <Clock className="h-3.5 w-3.5" />
                <span>
                  تجريبي لمدة 7 أيام • متبقي {cd.days}{' '}
                  {cd.days >= 3 && cd.days <= 10 ? 'أيام' : 'يوم'}
                  {cd.hours > 0 ? ` و ${cd.hours} ساعة` : ''}
                </span>
              </div>
              <h1 className="mt-3 text-xl font-extrabold text-white">تسجيل دخول الإدارة</h1>
              <p className="mt-1 text-xs text-zinc-400">
                تعديل الأسعار، إضافة سيارات، ورفع صور جديدة مباشرة
              </p>
            </div>

            {/* Mandatory Developer Activation Callout visible WITHOUT logging in */}
            <div className="mt-5 rounded-2xl border border-emerald-500/30 bg-emerald-500/10 p-3.5 text-center">
              <p className="text-xs font-bold text-emerald-200">
                لتفعيل الاشتراك الدائم واستلام بيانات الدخول الكاملة:
              </p>
              <a
                href={DEV_WHATSAPP_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-2.5 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-emerald-500 to-emerald-600 px-4 py-2.5 text-xs font-extrabold text-white shadow-md transition hover:brightness-110"
              >
                <MessageCircle className="h-4 w-4" />
                <span>تواصل مع المطور م. عبدالرحمن عمرو ({DEV_PHONE_DISPLAY})</span>
              </a>
            </div>

          <form onSubmit={handleLogin} className="mt-6 space-y-4">
            <input
              type="text"
              tabIndex={-1}
              autoComplete="off"
              aria-hidden="true"
              value={honeypot}
              onChange={(e) => setHoneypot(e.target.value)}
              className="hidden"
            />
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-zinc-300">
                اسم المستخدم (Username)
              </label>
              <input
                type="text"
                required
                dir="ltr"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="alkhaleej_admin"
                className="w-full rounded-xl border border-white/10 bg-obsidian-950 px-4 py-3 text-sm text-white outline-none transition focus:border-gold-400"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-zinc-300">
                كلمة المرور (Password)
              </label>
              <div className="relative">
                <input
                  type={showPass ? 'text' : 'password'}
                  required
                  dir="ltr"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••••••"
                  className="w-full rounded-xl border border-white/10 bg-obsidian-950 px-4 py-3 pe-11 text-sm text-white outline-none transition focus:border-gold-400"
                />
                <button
                  type="button"
                  onClick={() => setShowPass((v) => !v)}
                  className="absolute top-1/2 end-3 -translate-y-1/2 text-zinc-400 hover:text-white"
                >
                  {showPass ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            {authError && (
              <div className="rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-2.5 text-xs font-semibold text-red-300">
                {authError}
              </div>
            )}

            <button
              type="submit"
              disabled={authLoading}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-gold-300 via-gold-400 to-gold-500 px-5 py-3.5 text-sm font-extrabold text-obsidian-950 shadow-gold transition hover:brightness-110 disabled:opacity-60"
            >
              {authLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Lock className="h-4 w-4" />}
              <span>{authLoading ? 'جاري التحقق...' : 'دخول للوحة التحكم'}</span>
            </button>
          </form>

          <button
            type="button"
            onClick={onExitAdmin}
            className="mt-5 inline-flex w-full items-center justify-center gap-1.5 text-xs font-semibold text-zinc-400 transition hover:text-gold-300"
          >
            <ArrowRight className="h-3.5 w-3.5" />
            <span>العودة إلى الموقع الرئيسي</span>
          </button>
          </div>
        </div>
      </div>
    );
  }

  // === ADMIN DASHBOARD VIEW ===
  return (
    <div dir="rtl" className="min-h-screen bg-obsidian-950 pb-20 text-white">
      {trialBanner}
      {/* Top Bar */}
      <header className="sticky top-0 z-40 border-b border-gold-400/20 bg-obsidian-900/90 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3.5 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <img src="/images/logo.png" alt="شركة الخليج" className="h-10 w-auto object-contain" />
            <div>
              <h1 className="text-sm font-extrabold text-gold-300 sm:text-base">
                لوحة إدارة شركة الخليج
              </h1>
              <p className="text-[11px] text-zinc-400">
                تعديل الأسعار وإضافة السيارات والصور ({cars.length} سيارة)
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => {
                setIsNewCar(true);
                setEditingCar(createEmptyCar());
              }}
              className="inline-flex items-center gap-1.5 rounded-full border border-gold-400/40 bg-obsidian-850 px-4 py-2 text-xs font-bold text-gold-200 transition hover:border-gold-400"
            >
              <Plus className="h-4 w-4" />
              <span>إضافة سيارة جديدة</span>
            </button>

            <button
              type="button"
              onClick={handlePublishAll}
              disabled={saving}
              className={`inline-flex items-center gap-2 rounded-full px-5 py-2 text-xs font-extrabold transition ${
                hasUnsaved
                  ? 'bg-gradient-to-r from-emerald-500 to-emerald-600 text-white shadow-lg hover:brightness-110'
                  : 'bg-gradient-to-r from-gold-400 to-gold-500 text-obsidian-950 hover:brightness-110'
              } disabled:opacity-60`}
            >
              {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
              <span>
                {saving
                  ? 'جاري الحفظ والنشر...'
                  : hasUnsaved
                  ? 'حفظ ونشر التعديلات الآن *'
                  : 'حفظ ونشر على الموقع'}
              </span>
            </button>

            <button
              type="button"
              onClick={onExitAdmin}
              className="rounded-full border border-white/10 bg-obsidian-850 px-3.5 py-2 text-xs font-semibold text-zinc-300 hover:text-white"
            >
              معاينة الموقع
            </button>

            <button
              type="button"
              onClick={handleLogout}
              title="تسجيل خروج"
              className="rounded-full border border-red-500/25 bg-red-500/10 p-2 text-red-300 hover:bg-red-500/20"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 pt-6 sm:px-6 lg:px-8">
        {!githubConfigured && (
          <div className="mb-5 flex items-start gap-3 rounded-2xl border border-amber-400/35 bg-amber-500/10 p-4 text-xs text-amber-200">
            <AlertTriangle className="h-5 w-5 shrink-0 text-amber-400" />
            <div>
              <p className="font-bold">تنبيه: متغير `GITHUB_TOKEN` غير مضاف في Vercel بعد</p>
              <p className="mt-1 text-amber-100/80">
                يمكنك تجربة التعديل الآن، ولكن لحفظ الأسعار ورفع الصور فعلياً على الموقع للجميع أضف
                `GITHUB_TOKEN` في إعدادات Vercel → Environment Variables ثم أعد الـ Deploy.
              </p>
            </div>
          </div>
        )}

        {toast && (
          <div
            className={`mb-5 flex items-center justify-between gap-3 rounded-2xl border px-4 py-3 text-xs font-bold ${
              toast.type === 'success'
                ? 'border-emerald-500/35 bg-emerald-500/15 text-emerald-200'
                : 'border-red-500/35 bg-red-500/15 text-red-200'
            }`}
          >
            <div className="flex items-center gap-2">
              {toast.type === 'success' ? (
                <CheckCircle2 className="h-4 w-4 text-emerald-400" />
              ) : (
                <AlertTriangle className="h-4 w-4 text-red-400" />
              )}
              <span>{toast.text}</span>
            </div>
            <button type="button" onClick={() => setToast(null)}>
              <X className="h-4 w-4" />
            </button>
          </div>
        )}

        {/* Search */}
        <div className="mb-6 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div className="relative max-w-md flex-1">
            <Search className="pointer-events-none absolute top-1/2 start-3.5 h-4 w-4 -translate-y-1/2 text-zinc-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="ابحث عن سيارة لتعديل سعرها أو صورها..."
              className="w-full rounded-full border border-white/10 bg-obsidian-900 py-2.5 pe-4 ps-10 text-sm text-white placeholder-zinc-500 outline-none focus:border-gold-400"
            />
          </div>
          <p className="text-xs text-zinc-400">
            نصيحة: عدّل الأسعار مباشرة في الخانات واضغط <strong>"حفظ ونشر"</strong> مرة واحدة باللون الأخضر.
          </p>
        </div>

        {/* Cars Grid */}
        <div className="grid gap-4 md:grid-cols-2">
          {filtered.map((car) => {
            const imgPath = car.variants[0]?.image || '/images/logo.png';
            const displaySrc = localPreviews[imgPath] || imgPath;
            return (
              <div
                key={car.id}
                className="glass-panel flex flex-col justify-between gap-4 rounded-2xl border border-white/10 p-4 sm:flex-row sm:items-center"
              >
                <div className="flex items-center gap-3.5">
                  <img
                    src={displaySrc}
                    alt={car.nameAr}
                    className="h-20 w-28 shrink-0 rounded-xl border border-white/10 object-cover"
                  />
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="text-sm font-extrabold text-white">{car.nameAr}</h3>
                      <span className="rounded-md bg-white/10 px-1.5 py-0.5 text-[10px] text-zinc-300">
                        {car.year}
                      </span>
                    </div>
                    <p className="text-xs text-zinc-400">{car.nameEn}</p>
                    <p className="mt-1 text-[11px] text-gold-300">
                      {car.variants.length} {car.variants.length === 1 ? 'صورة' : 'صور / ألوان'}
                    </p>
                  </div>
                </div>

                {/* Quick Price + Actions */}
                <div className="flex flex-wrap items-center gap-2 sm:justify-end">
                  <div className="flex items-center overflow-hidden rounded-xl border border-gold-400/35 bg-obsidian-950">
                    <input
                      type="number"
                      min={0}
                      value={car.priceValue}
                      onChange={(e) => handleQuickPriceChange(car.id, e.target.value)}
                      aria-label={`سعر ${car.nameAr}`}
                      className="w-24 bg-transparent px-2.5 py-1.5 text-sm font-bold text-gold-300 outline-none"
                    />
                    <select
                      value={car.currency}
                      onChange={(e) =>
                        handleQuickPriceChange(
                          car.id,
                          String(car.priceValue),
                          e.target.value as 'EGP' | 'USD'
                        )
                      }
                      className="border-s border-white/10 bg-obsidian-900 px-2 py-1.5 text-xs font-bold text-white outline-none"
                    >
                      <option value="EGP">ج.م</option>
                      <option value="USD">$</option>
                    </select>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      setIsNewCar(false);
                      setEditingCar(structuredClone(car));
                    }}
                    className="inline-flex items-center gap-1 rounded-xl border border-white/15 bg-obsidian-850 px-3 py-2 text-xs font-bold text-zinc-200 transition hover:border-gold-400 hover:text-gold-300"
                  >
                    <Edit3 className="h-3.5 w-3.5" />
                    <span>تعديل وصور</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleDeleteCar(car.id, car.nameAr)}
                    title="حذف السيارة"
                    className="rounded-xl border border-red-500/25 bg-red-500/10 p-2 text-red-300 hover:bg-red-500/20"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </main>

      {/* Edit / Add Car Modal */}
      {editingCar && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-md"
          onClick={() => setEditingCar(null)}
        >
          <div
            className="glass-panel gold-border-glow max-h-[92vh] w-full max-w-3xl overflow-y-auto rounded-3xl p-5 sm:p-7"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-white/10 pb-4">
              <h2 className="text-lg font-extrabold text-gold-300">
                {isNewCar ? 'إضافة سيارة جديدة للمنيو' : `تعديل: ${editingCar.nameAr}`}
              </h2>
              <button
                type="button"
                onClick={() => setEditingCar(null)}
                className="rounded-full border border-white/10 p-1.5 text-zinc-400 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSaveCarModal} className="mt-5 space-y-5">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-zinc-300">
                    اسم السيارة بالعربية *
                  </label>
                  <input
                    type="text"
                    required
                    value={editingCar.nameAr}
                    onChange={(e) => setEditingCar({ ...editingCar, nameAr: e.target.value })}
                    placeholder="مثال: مرسيدس E200"
                    className="w-full rounded-xl border border-white/10 bg-obsidian-950 px-3.5 py-2.5 text-sm text-white outline-none focus:border-gold-400"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-zinc-300">
                    اسم السيارة بالإنجليزية *
                  </label>
                  <input
                    type="text"
                    required
                    dir="ltr"
                    value={editingCar.nameEn}
                    onChange={(e) => setEditingCar({ ...editingCar, nameEn: e.target.value })}
                    placeholder="Mercedes-Benz E200"
                    className="w-full rounded-xl border border-white/10 bg-obsidian-950 px-3.5 py-2.5 text-sm text-white outline-none focus:border-gold-400"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-zinc-300">الماركة</label>
                  <input
                    type="text"
                    required
                    value={editingCar.brand}
                    onChange={(e) => setEditingCar({ ...editingCar, brand: e.target.value })}
                    placeholder="Mercedes-Benz"
                    className="w-full rounded-xl border border-white/10 bg-obsidian-950 px-3.5 py-2.5 text-sm text-white outline-none focus:border-gold-400"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-zinc-300">الموديل</label>
                    <input
                      type="number"
                      required
                      value={editingCar.year}
                      onChange={(e) =>
                        setEditingCar({ ...editingCar, year: Number(e.target.value) || 2026 })
                      }
                      className="w-full rounded-xl border border-white/10 bg-obsidian-950 px-3.5 py-2.5 text-sm text-white outline-none focus:border-gold-400"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-zinc-300">الركاب</label>
                    <input
                      type="number"
                      min={2}
                      max={20}
                      value={editingCar.seats}
                      onChange={(e) =>
                        setEditingCar({ ...editingCar, seats: Number(e.target.value) || 5 })
                      }
                      className="w-full rounded-xl border border-white/10 bg-obsidian-950 px-3.5 py-2.5 text-sm text-white outline-none focus:border-gold-400"
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-zinc-300">الفئة</label>
                  <select
                    value={editingCar.category}
                    onChange={(e) =>
                      setEditingCar({
                        ...editingCar,
                        category: e.target.value as FleetCar['category'],
                      })
                    }
                    className="w-full rounded-xl border border-white/10 bg-obsidian-950 px-3.5 py-2.5 text-sm text-white outline-none focus:border-gold-400"
                  >
                    <option value="sedan">سيدان وبزنس (Sedan)</option>
                    <option value="suv">SUV ودفع رباعي</option>
                    <option value="van">فان وعائلية (Van/MPV)</option>
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-zinc-300">
                      السعر اليومي *
                    </label>
                    <input
                      type="number"
                      min={0}
                      required
                      value={editingCar.priceValue}
                      onChange={(e) =>
                        setEditingCar({
                          ...editingCar,
                          priceValue: Number(e.target.value) || 0,
                        })
                      }
                      className="w-full rounded-xl border border-white/10 bg-obsidian-950 px-3.5 py-2.5 text-sm font-bold text-gold-300 outline-none focus:border-gold-400"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-zinc-300">العملة</label>
                    <select
                      value={editingCar.currency}
                      onChange={(e) =>
                        setEditingCar({
                          ...editingCar,
                          currency: e.target.value as 'EGP' | 'USD',
                        })
                      }
                      className="w-full rounded-xl border border-white/10 bg-obsidian-950 px-3.5 py-2.5 text-sm text-white outline-none focus:border-gold-400"
                    >
                      <option value="EGP">جنيه (EGP)</option>
                      <option value="USD">دولار ($ VIP)</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-zinc-300">
                    شارة مميزة (عربي - اختياري)
                  </label>
                  <input
                    type="text"
                    value={editingCar.badgeAr || ''}
                    onChange={(e) => setEditingCar({ ...editingCar, badgeAr: e.target.value })}
                    placeholder="مثال: فئة ملكية • 7 راكب"
                    className="w-full rounded-xl border border-white/10 bg-obsidian-950 px-3.5 py-2.5 text-sm text-white outline-none focus:border-gold-400"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-zinc-300">
                    شارة مميزة (إنجليزي - اختياري)
                  </label>
                  <input
                    type="text"
                    dir="ltr"
                    value={editingCar.badgeEn || ''}
                    onChange={(e) => setEditingCar({ ...editingCar, badgeEn: e.target.value })}
                    placeholder="Royal Edition"
                    className="w-full rounded-xl border border-white/10 bg-obsidian-950 px-3.5 py-2.5 text-sm text-white outline-none focus:border-gold-400"
                  />
                </div>
              </div>

              {/* Photos / Variants Section */}
              <div className="rounded-2xl border border-gold-400/25 bg-obsidian-950/70 p-4">
                <h3 className="flex items-center gap-2 text-sm font-bold text-gold-300">
                  <ImagePlus className="h-4 w-4" />
                  <span>صور السيارة والألوان المتاحة ({editingCar.variants.length})</span>
                </h3>

                {editingCar.variants.length > 0 && (
                  <div className="mt-3 grid gap-3 sm:grid-cols-2">
                    {editingCar.variants.map((v, idx) => (
                      <div
                        key={`${v.image}-${idx}`}
                        className="flex items-center justify-between gap-3 rounded-xl border border-white/10 bg-obsidian-900 p-2.5"
                      >
                        <div className="flex items-center gap-2.5">
                          <img
                            src={localPreviews[v.image] || v.image}
                            alt={v.labelAr}
                            className="h-14 w-20 rounded-lg object-cover"
                          />
                          <div className="space-y-1">
                            <input
                              type="text"
                              value={v.labelAr}
                              onChange={(e) => {
                                const next = [...editingCar.variants];
                                next[idx] = { ...next[idx], labelAr: e.target.value };
                                setEditingCar({ ...editingCar, variants: next });
                              }}
                              className="w-32 rounded border border-white/10 bg-obsidian-950 px-2 py-0.5 text-xs text-white"
                            />
                            <input
                              type="text"
                              dir="ltr"
                              value={v.labelEn}
                              onChange={(e) => {
                                const next = [...editingCar.variants];
                                next[idx] = { ...next[idx], labelEn: e.target.value };
                                setEditingCar({ ...editingCar, variants: next });
                              }}
                              className="w-32 rounded border border-white/10 bg-obsidian-950 px-2 py-0.5 text-[11px] text-zinc-300"
                            />
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() => {
                            const next = editingCar.variants.filter((_, i) => i !== idx);
                            setEditingCar({ ...editingCar, variants: next });
                          }}
                          className="rounded-lg bg-red-500/15 p-1.5 text-red-300 hover:bg-red-500/30"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}

                {/* Upload New Photo Control */}
                <div className="mt-4 grid gap-3 border-t border-white/10 pt-4 sm:grid-cols-3">
                  <input
                    type="text"
                    value={newColorAr}
                    onChange={(e) => setNewColorAr(e.target.value)}
                    placeholder="وصف اللون (مثلاً: أسود)"
                    className="rounded-xl border border-white/10 bg-obsidian-900 px-3 py-2 text-xs text-white outline-none focus:border-gold-400"
                  />
                  <input
                    type="text"
                    dir="ltr"
                    value={newColorEn}
                    onChange={(e) => setNewColorEn(e.target.value)}
                    placeholder="Color EN (e.g. Black)"
                    className="rounded-xl border border-white/10 bg-obsidian-900 px-3 py-2 text-xs text-white outline-none focus:border-gold-400"
                  />
                  <label className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-gold-400 to-gold-500 px-4 py-2 text-xs font-extrabold text-obsidian-950 transition hover:brightness-110">
                    {uploadingPhoto ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Upload className="h-4 w-4" />
                    )}
                    <span>{uploadingPhoto ? 'جاري الرفع...' : 'رفع صورة من الجهاز'}</span>
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      disabled={uploadingPhoto}
                      className="hidden"
                      onChange={(e) => {
                        const f = e.target.files?.[0];
                        if (f) handleUploadVariantPhoto(f);
                        e.currentTarget.value = '';
                      }}
                    />
                  </label>
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setEditingCar(null)}
                  className="rounded-xl border border-white/10 px-5 py-2.5 text-xs font-bold text-zinc-300 hover:text-white"
                >
                  إلغاء
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-gradient-to-r from-emerald-500 to-emerald-600 px-6 py-2.5 text-xs font-extrabold text-white shadow-lg hover:brightness-110"
                >
                  حفظ بيانات السيارة
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
