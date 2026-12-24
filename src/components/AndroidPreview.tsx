import { useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Copy,
  Eye,
  EyeOff,
  Lock,
  Moon,
  ShieldAlert,
  Smartphone,
  Sun,
} from 'lucide-react';

type ScreenKind = 'status' | 'kiosk-grid' | 'kiosk-idle' | 'kiosk-splash' | 'kiosk-hold';
type KioskState = 'off' | 'ready' | 'locked';
type DeviceIdMode = 'known' | 'enrolling-error' | 'credentials-lost';
type KioskExitMode = 'visible' | 'gesture' | 'none';
type KioskIconSize = 'small' | 'medium' | 'large';
type DialogState =
  | null
  | { type: 'return-confirm'; hasExit: boolean }
  | { type: 'exit-pin' }
  | { type: 'exit-locked' };

interface Tokens {
  app: string;
  surface: string;
  surface2: string;
  border: string;
  borderStrong: string;
  controlBorder: string;
  ink: string;
  onInk: string;
  text: string;
  text2: string;
  secondary: string;
  okInk: string;
  okSoft: string;
  okWash: string;
  okLine: string;
  warnInk: string;
  warnSoft: string;
  warnLine: string;
  alertInk: string;
  alertSoft: string;
  alertLine: string;
  dim: string;
}

// Exact colour tokens from agent-android/app/src/main/res/values/colors_v2.xml
const LIGHT: Tokens = {
  app: '#F6F7F9',
  surface: '#FFFFFF',
  surface2: '#F1F2F5',
  border: '#E7E9EE',
  borderStrong: '#D6DAE1',
  controlBorder: '#838B99',
  ink: '#15181D',
  onInk: '#FFFFFF',
  text: '#1B2230',
  text2: '#384152',
  secondary: '#4A5163',
  okInk: '#096139',
  okSoft: '#E6F6EE',
  okWash: '#F7FCF9',
  okLine: '#BFE8D2',
  warnInk: '#77450C',
  warnSoft: '#FCF1E3',
  warnLine: '#F1D3AD',
  alertInk: '#902626',
  alertSoft: '#FBE9E9',
  alertLine: '#F0D4D4',
  dim: 'rgba(0,0,0,0.35)',
};

// Exact colour tokens from agent-android/app/src/main/res/values-night/colors_v2.xml
const DARK: Tokens = {
  app: '#0F1115',
  surface: '#161922',
  surface2: '#1E222C',
  border: '#272C37',
  borderStrong: '#39404E',
  controlBorder: '#727B8B',
  ink: '#F2F4F8',
  onInk: '#15181D',
  text: '#E7EBF1',
  text2: '#C4CCD7',
  secondary: '#AEB6C1',
  okInk: '#4FD194',
  okSoft: '#13261D',
  okWash: '#121F19',
  okLine: '#1F4A35',
  warnInk: '#F0B265',
  warnSoft: '#2A2015',
  warnLine: '#4D3A20',
  alertInk: '#F4A0A0',
  alertSoft: '#2A1B1E',
  alertLine: '#45292D',
  dim: 'rgba(0,0,0,0.6)',
};

const KIOSK_BG = '#0F1115';
const KIOSK_TEXT = '#E7EBF1';
const KIOSK_SECONDARY = '#BCC2CA'; // 80% E7EBF1 blended over 0F1115
const KIOSK_LINE = '#43464A'; // 24% E7EBF1 over 0F1115

const SAMPLE_APPS = [
  { pkg: 'com.android.chrome', label: 'Chrome', color: '#2563EB', glyph: 'C' },
  { pkg: 'com.android.calculator2', label: 'Calculator', color: '#0F766E', glyph: '+' },
  { pkg: 'com.android.settings', label: 'Settings', color: '#475569', glyph: 'S' },
  { pkg: 'com.example.pos', label: 'POS Terminal', color: '#7C3AED', glyph: 'P' },
  { pkg: 'com.example.scanner', label: 'Scanner', color: '#B45309', glyph: '#' },
  { pkg: 'com.android.camera2', label: 'Camera', color: '#334155', glyph: 'O' },
];

const DEMO_PIN = '1234';
const DEVICE_ID = 'dev_01j8x4k9q2m5v7n3';
const SERVER_URL = 'http://exclusiveunlock.xyz/';

function Wordmark({
  ink,
  secondary,
  size = 20,
}: {
  ink: string;
  secondary: string;
  size?: number;
}) {
  const markSize = Math.round(size * 0.55);
  const gap = Math.round(size * 0.55);
  return (
    <div className="inline-flex items-center" style={{ gap, lineHeight: 1 }}>
      <span
        style={{
          width: markSize,
          height: markSize,
          backgroundColor: ink,
          display: 'inline-block',
          flexShrink: 0,
        }}
      />
      <span style={{ fontSize: size, letterSpacing: '-0.01em' }}>
        <strong style={{ color: ink, fontWeight: 700 }}>MDM</strong>
        <span style={{ color: secondary, fontWeight: 500 }}>esh</span>
      </span>
    </div>
  );
}

export default function AndroidPreview() {
  const [screen, setScreen] = useState<ScreenKind>('status');
  const [darkMode, setDarkMode] = useState(false);

  // StatusActivity state controls (StatusUiState)
  const [deviceOwner, setDeviceOwner] = useState(true);
  const [kioskState, setKioskState] = useState<KioskState>('ready');
  const [deviceIdMode, setDeviceIdMode] = useState<DeviceIdMode>('known');
  const [copiedTarget, setCopiedTarget] = useState<'id' | 'server' | null>(null);

  // Manual token enrollment card state (ManualEnrollUiState)
  const [manualCode, setManualCode] = useState('');
  const [manualVisible, setManualVisible] = useState(false);
  const [manualEnrolling, setManualEnrolling] = useState(false);
  const [manualError, setManualError] = useState<string | null>(null);
  const [manualSuccess, setManualSuccess] = useState<string | null>(null);

  // KioskLauncherActivity state controls (KioskScreen)
  const [exitMode, setExitMode] = useState<KioskExitMode>('visible');
  const [iconSize, setIconSize] = useState<KioskIconSize>('small');
  const [showEmptyGrid, setShowEmptyGrid] = useState(false);
  const [lastLaunched, setLastLaunched] = useState<string | null>(null);

  // Dialog state (MdmDialog + ExitPinDialog)
  const [dialog, setDialog] = useState<DialogState>(null);
  const [pin, setPin] = useState('');
  const [pinVisible, setPinVisible] = useState(false);
  const [pinError, setPinError] = useState<string | null>(null);
  const [wrongAttempts, setWrongAttempts] = useState(0);

  // Secret 7-tap top-right corner gesture
  const gestureRef = useRef({ taps: 0, first: 0 });
  const [gestureHint, setGestureHint] = useState<number>(0);

  const t = darkMode ? DARK : LIGHT;
  const isKioskScreen = screen !== 'status';

  useEffect(() => {
    if (!copiedTarget) return;
    const id = window.setTimeout(() => setCopiedTarget(null), 1600);
    return () => window.clearTimeout(id);
  }, [copiedTarget]);

  useEffect(() => {
    if (!lastLaunched) return;
    const id = window.setTimeout(() => setLastLaunched(null), 2000);
    return () => window.clearTimeout(id);
  }, [lastLaunched]);

  function copyValue(target: 'id' | 'server', value: string) {
    navigator.clipboard?.writeText(value).catch(() => {});
    setCopiedTarget(target);
  }

  function normalizeManualCode(raw: string) {
    return raw.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 12);
  }

  function handleManualEnroll() {
    if (manualEnrolling) return;
    const normalized = normalizeManualCode(manualCode);
    setManualCode(normalized);
    if (normalized.length !== 12) {
      setManualError('El código debe ser exactamente de 12 caracteres alfanuméricos.');
      setManualSuccess(null);
      return;
    }
    setManualError(null);
    setManualSuccess(null);
    setManualEnrolling(true);
    window.setTimeout(() => {
      setManualEnrolling(false);
      setManualSuccess('Dispositivo vinculado correctamente.');
      setDeviceIdMode('known');
    }, 900);
  }

  const showManualEnrollCard =
    (!deviceOwner && deviceIdMode !== 'known') || manualEnrolling || manualSuccess !== null;

  function openExitDialog() {
    setPin('');
    setPinError(null);
    setPinVisible(false);
    setDialog({ type: wrongAttempts >= 3 ? 'exit-locked' : 'exit-pin' });
  }

  function submitPin() {
    if (pin === DEMO_PIN) {
      setWrongAttempts(0);
      setDialog(null);
      setKioskState('ready');
      setScreen('status');
      return;
    }
    const nextWrong = wrongAttempts + 1;
    setWrongAttempts(nextWrong);
    setPin('');
    if (nextWrong >= 3) {
      setDialog({ type: 'exit-locked' });
      return;
    }
    const left = 3 - nextWrong;
    setPinError(
      left === 1
        ? 'Wrong PIN. 1 more wrong PIN locks the exit.'
        : `Wrong PIN. ${left} more wrong PINs lock the exit.`,
    );
  }

  function handleCornerTap() {
    if (exitMode !== 'gesture') return;
    const now = Date.now();
    if (now - gestureRef.current.first > 3000) {
      gestureRef.current = { taps: 0, first: now };
    }
    gestureRef.current.taps += 1;
    setGestureHint(gestureRef.current.taps);
    if (gestureRef.current.taps >= 7) {
      gestureRef.current = { taps: 0, first: 0 };
      setGestureHint(0);
      openExitDialog();
    }
  }

  const iconPx = iconSize === 'large' ? 72 : iconSize === 'medium' ? 58 : 46;
  const gridCols = iconSize === 'large' ? 2 : 3;

  return (
    <div className="grid gap-8 lg:grid-cols-[360px_1fr] items-start">
      {/* Controls Panel */}
      <aside className="rounded-xl border border-slate-800 bg-slate-900/70 p-5 space-y-5">
        <div className="flex items-center gap-2 text-sm font-medium text-white">
          <Smartphone className="h-4 w-4 text-emerald-400" />
          <h2>Pantallas reales de la APK</h2>
        </div>

        <div className="space-y-1.5">
          <label className="text-[11px] font-medium uppercase tracking-wider text-slate-400">
            Activity / Vista
          </label>
          <div className="grid grid-cols-1 gap-1.5">
            {(
              [
                ['status', 'StatusActivity (estado del agente)'],
                ['kiosk-grid', 'KioskLauncherActivity — Grid'],
                ['kiosk-idle', 'KioskLauncherActivity — Idle'],
                ['kiosk-splash', 'KioskLauncherActivity — Splash'],
                ['kiosk-hold', 'KioskLauncherActivity — App closed'],
              ] as [ScreenKind, string][]
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => {
                  setDialog(null);
                  setScreen(key);
                }}
                className={`text-left px-3 py-2 rounded-lg text-xs font-medium border transition ${
                  screen === key
                    ? 'bg-emerald-500/15 border-emerald-500/60 text-emerald-200'
                    : 'bg-slate-950/60 border-slate-800 text-slate-300 hover:border-slate-700'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        {screen === 'status' ? (
          <div className="space-y-4 pt-3 border-t border-slate-800">
            <div className="flex items-center justify-between">
              <span className="text-xs text-slate-300">Tema (DayNight v2)</span>
              <button
                type="button"
                onClick={() => setDarkMode((v) => !v)}
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-slate-700 bg-slate-950 text-xs text-slate-200"
              >
                {darkMode ? <Moon className="h-3.5 w-3.5" /> : <Sun className="h-3.5 w-3.5" />}
                {darkMode ? 'Dark' : 'Light'}
              </button>
            </div>

            <div className="flex items-center justify-between">
              <span className="text-xs text-slate-300">Device Owner</span>
              <button
                type="button"
                onClick={() => setDeviceOwner((v) => !v)}
                className={`px-2.5 py-1 rounded-md text-xs font-medium border ${
                  deviceOwner
                    ? 'bg-emerald-500/15 border-emerald-500/50 text-emerald-300'
                    : 'bg-rose-500/15 border-rose-500/50 text-rose-300'
                }`}
              >
                {deviceOwner ? 'Activo' : 'No gestionado'}
              </button>
            </div>

            <div className="space-y-1.5">
              <span className="text-xs text-slate-300">Estado de Kiosk</span>
              <div className="grid grid-cols-3 gap-1.5">
                {(['off', 'ready', 'locked'] as KioskState[]).map((st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => setKioskState(st)}
                    className={`py-1.5 rounded-md text-xs border capitalize ${
                      kioskState === st
                        ? 'bg-slate-200 text-slate-950 border-slate-200 font-medium'
                        : 'bg-slate-950 text-slate-300 border-slate-800'
                    }`}
                  >
                    {st}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-1.5">
              <span className="text-xs text-slate-300">Estado de Device ID</span>
              <div className="grid grid-cols-1 gap-1.5">
                {(
                  [
                    ['known', 'Enrollado (ID asignado)'],
                    ['enrolling-error', 'Enrolando con error'],
                    ['credentials-lost', 'Credenciales rechazadas'],
                  ] as [DeviceIdMode, string][]
                ).map(([m, label]) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => {
                      setDeviceIdMode(m);
                      if (m !== 'known') {
                        setManualSuccess(null);
                        setManualError(null);
                      }
                    }}
                    className={`text-left px-2.5 py-1.5 rounded-md text-xs border ${
                      deviceIdMode === m
                        ? 'bg-slate-200 text-slate-950 border-slate-200 font-medium'
                        : 'bg-slate-950 text-slate-300 border-slate-800'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                setDeviceOwner(false);
                setDeviceIdMode('enrolling-error');
                setManualCode('');
                setManualVisible(false);
                setManualEnrolling(false);
                setManualError(null);
                setManualSuccess(null);
              }}
              className="w-full py-2 px-3 rounded-lg text-xs font-medium border border-emerald-500/40 bg-emerald-500/10 text-emerald-200 hover:bg-emerald-500/20 transition"
            >
              Probar enrolamiento manual (12 car.)
            </button>
          </div>
        ) : (
          <div className="space-y-4 pt-3 border-t border-slate-800">
            <div className="space-y-1.5">
              <span className="text-xs text-slate-300">Modo de salida (KioskExit)</span>
              <div className="grid grid-cols-3 gap-1.5">
                {(['visible', 'gesture', 'none'] as KioskExitMode[]).map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => {
                      setExitMode(m);
                      setGestureHint(0);
                    }}
                    className={`py-1.5 rounded-md text-xs border capitalize ${
                      exitMode === m
                        ? 'bg-slate-200 text-slate-950 border-slate-200 font-medium'
                        : 'bg-slate-950 text-slate-300 border-slate-800'
                    }`}
                  >
                    {m}
                  </button>
                ))}
              </div>
              {exitMode === 'gesture' && (
                <p className="text-[11px] text-slate-400">
                  Toca 7 veces la esquina superior derecha del teléfono para abrir el PIN (
                  {gestureHint}/7).
                </p>
              )}
            </div>

            {screen === 'kiosk-grid' && (
              <>
                <div className="space-y-1.5">
                  <span className="text-xs text-slate-300">Tamaño de iconos</span>
                  <div className="grid grid-cols-3 gap-1.5">
                    {(['small', 'medium', 'large'] as KioskIconSize[]).map((sz) => (
                      <button
                        key={sz}
                        type="button"
                        onClick={() => setIconSize(sz)}
                        className={`py-1.5 rounded-md text-xs border capitalize ${
                          iconSize === sz
                            ? 'bg-slate-200 text-slate-950 border-slate-200 font-medium'
                            : 'bg-slate-950 text-slate-300 border-slate-800'
                        }`}
                      >
                        {sz}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-xs text-slate-300">Lista de apps vacía</span>
                  <button
                    type="button"
                    onClick={() => setShowEmptyGrid((v) => !v)}
                    className={`px-2.5 py-1 rounded-md text-xs border ${
                      showEmptyGrid
                        ? 'bg-amber-500/15 border-amber-500/50 text-amber-300'
                        : 'bg-slate-950 border-slate-800 text-slate-300'
                    }`}
                  >
                    {showEmptyGrid ? 'Vacía' : 'Con apps'}
                  </button>
                </div>
              </>
            )}

            <div className="text-[11px] text-slate-400 pt-1">
              PIN de prueba para probar el diálogo de salida:{' '}
              <code className="text-emerald-300 font-mono">{DEMO_PIN}</code>
              {wrongAttempts >= 3 && (
                <button
                  type="button"
                  onClick={() => {
                    setWrongAttempts(0);
                    setDialog(null);
                  }}
                  className="ml-2 underline text-sky-300"
                >
                  Desbloquear
                </button>
              )}
            </div>
          </div>
        )}

        <p className="text-[11px] text-slate-500 leading-relaxed pt-2 border-t border-slate-800">
          Vista interactiva fiel a los archivos XML, tokens <code>colors_v2.xml</code> y textos{' '}
          <code>strings.xml</code> reales de <code>agent-android/app/src/main/</code>. (Sin JDK ni
          emulador Android en este contenedor.)
        </p>
      </aside>

      {/* Phone Viewport */}
      <div className="flex justify-center">
        <div
          className="relative w-[360px] h-[740px] rounded-[42px] border-[10px] border-slate-800 shadow-2xl overflow-hidden flex flex-col select-none"
          style={{
            backgroundColor: isKioskScreen ? KIOSK_BG : t.app,
            color: isKioskScreen ? KIOSK_TEXT : t.text,
          }}
        >
          {/* Android Status Bar */}
          <div
            className="h-8 px-6 flex items-center justify-between text-[11px] font-medium shrink-0"
            style={{
              color: isKioskScreen ? KIOSK_TEXT : t.secondary,
              backgroundColor: isKioskScreen ? KIOSK_BG : t.app,
            }}
          >
            <span>9:41</span>
            <div className="w-16 h-4 rounded-full bg-black/80" />
            <span>5G · 98%</span>
          </div>

          {/* Screen Content */}
          <div className="relative flex-1 overflow-y-auto">
            {screen === 'status' && (
              <div className="px-4 py-6 flex flex-col">
                {/* Wordmark + Subtitle */}
                <Wordmark ink={t.ink} secondary={t.secondary} size={20} />
                <p className="mt-1 text-[14px]" style={{ color: t.secondary }}>
                  Device agent
                </p>

                {/* Device Card */}
                <div
                  className="mt-6 rounded-[16px] border px-5 py-4 flex flex-col"
                  style={{ backgroundColor: t.surface, borderColor: t.border }}
                >
                  {/* Management Callout */}
                  <div
                    className="rounded-[10px] border px-3 py-2.5 flex items-start gap-2.5"
                    style={{
                      backgroundColor: deviceOwner ? t.okWash : t.alertSoft,
                      borderColor: deviceOwner ? t.okLine : t.alertLine,
                    }}
                  >
                    {deviceOwner ? (
                      <CheckCircle2
                        className="h-4 w-4 mt-0.5 shrink-0"
                        style={{ color: t.okInk }}
                      />
                    ) : (
                      <ShieldAlert
                        className="h-4 w-4 mt-0.5 shrink-0"
                        style={{ color: t.alertInk }}
                      />
                    )}
                    <div>
                      <p
                        className="text-[14px] font-medium leading-tight"
                        style={{ color: deviceOwner ? t.okInk : t.alertInk }}
                      >
                        {deviceOwner ? 'Managed by MDMesh' : 'Not managed'}
                      </p>
                      <p
                        className="mt-0.5 text-[13px] leading-snug"
                        style={{ color: deviceOwner ? t.okInk : t.alertInk, opacity: 0.92 }}
                      >
                        {deviceOwner
                          ? 'Device Owner is active.'
                          : "MDMesh isn't the Device Owner, so it can't manage this device."}
                      </p>
                    </div>
                  </div>

                  {/* Divider */}
                  <div className="my-3 h-px" style={{ backgroundColor: t.border }} />

                  {/* Device ID Row */}
                  <div className="flex items-center justify-between gap-2 min-h-[48px] -mr-2.5">
                    <div className="min-w-0 flex-1">
                      <p
                        className="text-[13px] font-medium uppercase tracking-[0.04em]"
                        style={{ color: t.secondary }}
                      >
                        Device ID
                      </p>
                      <p
                        className="mt-1 text-[15px] font-mono truncate"
                        style={{ color: t.text }}
                      >
                        {deviceIdMode === 'enrolling-error' ? 'Enrolling…' : DEVICE_ID}
                      </p>
                      {copiedTarget === 'id' && (
                        <p className="text-[12px] mt-0.5" style={{ color: t.okInk }}>
                          Copied
                        </p>
                      )}
                    </div>
                    {deviceIdMode !== 'enrolling-error' && (
                      <button
                        type="button"
                        onClick={() => copyValue('id', DEVICE_ID)}
                        title="Copy device ID"
                        className="h-12 w-12 rounded-[10px] flex items-center justify-center shrink-0 hover:opacity-80"
                        style={{ color: t.controlBorder }}
                      >
                        <Copy className="h-[18px] w-[18px]" />
                      </button>
                    )}
                  </div>

                  {deviceIdMode === 'credentials-lost' && (
                    <p
                      className="mt-2 text-[14px] leading-snug"
                      style={{ color: t.warnInk }}
                    >
                      The server no longer accepts this device's credentials and can't restore
                      them. Factory-reset the device and scan a new QR code to enroll it again.
                    </p>
                  )}

                  {deviceIdMode === 'enrolling-error' && (
                    <div
                      className="mt-3 rounded-[10px] border px-3 py-2.5 flex items-start gap-2.5"
                      style={{ backgroundColor: t.warnSoft, borderColor: t.warnLine }}
                    >
                      <AlertTriangle
                        className="h-4 w-4 mt-0.5 shrink-0"
                        style={{ color: t.warnInk }}
                      />
                      <div>
                        <p
                          className="text-[14px] font-medium leading-tight"
                          style={{ color: t.warnInk }}
                        >
                          Enrolment hasn't finished
                        </p>
                        <p
                          className="mt-0.5 text-[13px] leading-snug"
                          style={{ color: t.warnInk }}
                        >
                          Last error: network unreachable at 09:38
                        </p>
                      </div>
                    </div>
                  )}

                  <div className="my-3 h-px" style={{ backgroundColor: t.border }} />

                  {/* Agent Version Row */}
                  <div className="min-h-[48px] flex flex-col justify-center">
                    <p
                      className="text-[13px] font-medium uppercase tracking-[0.04em]"
                      style={{ color: t.secondary }}
                    >
                      Agent version
                    </p>
                    <p className="mt-1 text-[15px] font-mono" style={{ color: t.text }}>
                      0.1.15 (build 16)
                    </p>
                  </div>

                  <div className="my-3 h-px" style={{ backgroundColor: t.border }} />

                  {/* Server Row */}
                  <div className="flex items-center justify-between gap-2 min-h-[48px] -mr-2.5">
                    <div className="min-w-0 flex-1">
                      <p
                        className="text-[13px] font-medium uppercase tracking-[0.04em]"
                        style={{ color: t.secondary }}
                      >
                        Server
                      </p>
                      <p
                        className="mt-1 text-[15px] font-mono truncate"
                        style={{ color: t.text }}
                      >
                        {SERVER_URL}
                      </p>
                      {copiedTarget === 'server' && (
                        <p className="text-[12px] mt-0.5" style={{ color: t.okInk }}>
                          Copied
                        </p>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => copyValue('server', SERVER_URL)}
                      title="Copy server address"
                      className="h-12 w-12 rounded-[10px] flex items-center justify-center shrink-0 hover:opacity-80"
                      style={{ color: t.controlBorder }}
                    >
                      <Copy className="h-[18px] w-[18px]" />
                    </button>
                  </div>
                </div>

                {/* Manual Token Enrollment Card (activity_status.xml) */}
                {showManualEnrollCard && (
                  <div
                    className="mt-4 rounded-[16px] border px-5 py-4 flex flex-col"
                    style={{ backgroundColor: t.surface, borderColor: t.border }}
                  >
                    <div className="flex items-center justify-between gap-3">
                      <h3 className="text-[16px] font-medium" style={{ color: t.text }}>
                        Enrolamiento por Token
                      </h3>
                      <span
                        className="inline-flex items-center rounded-full px-2.5 py-0.5 text-[13px] font-medium border shrink-0"
                        style={{
                          backgroundColor: manualSuccess ? t.okSoft : t.surface2,
                          borderColor: manualSuccess ? t.okLine : t.border,
                          color: manualSuccess ? t.okInk : t.secondary,
                        }}
                      >
                        {manualSuccess ? 'Vinculado' : 'Sin vincular'}
                      </span>
                    </div>

                    <p className="mt-1 text-[13px]" style={{ color: t.secondary }}>
                      Ingresa tu código alfanumérico de 12 caracteres.
                    </p>

                    <div className="relative mt-3">
                      <input
                        type={manualVisible ? 'text' : 'password'}
                        value={manualCode}
                        maxLength={12}
                        disabled={manualEnrolling}
                        autoCapitalize="characters"
                        spellCheck={false}
                        onChange={(e) => {
                          setManualCode(normalizeManualCode(e.target.value));
                          if (manualError) setManualError(null);
                        }}
                        onKeyDown={(e) => e.key === 'Enter' && handleManualEnroll()}
                        placeholder="Ej. A1B2C3D4E5F6"
                        className="w-full h-12 rounded-[10px] border pl-3 pr-12 text-[15px] font-mono outline-none disabled:opacity-60"
                        style={{
                          backgroundColor: t.surface,
                          borderColor: manualError ? t.alertInk : t.controlBorder,
                          color: t.text,
                        }}
                      />
                      <button
                        type="button"
                        onClick={() => setManualVisible((v) => !v)}
                        aria-label={manualVisible ? 'Ocultar código' : 'Mostrar código'}
                        className="absolute right-0 top-0 h-12 w-12 flex items-center justify-center rounded-[10px] hover:opacity-80"
                        style={{ color: t.secondary }}
                      >
                        {manualVisible ? (
                          <EyeOff className="h-[18px] w-[18px]" />
                        ) : (
                          <Eye className="h-[18px] w-[18px]" />
                        )}
                      </button>
                    </div>

                    <p className="mt-1 px-3 text-[12px]" style={{ color: t.secondary }}>
                      {manualCode.length}/12 caracteres alfanuméricos
                    </p>

                    <button
                      type="button"
                      disabled={manualEnrolling}
                      onClick={handleManualEnroll}
                      className="mt-3 w-full h-10 rounded-[10px] text-[14px] font-medium transition hover:opacity-90 disabled:opacity-60"
                      style={{ backgroundColor: t.ink, color: t.onInk }}
                    >
                      {manualEnrolling ? 'Validando código…' : 'Enrolar Dispositivo'}
                    </button>

                    {(manualError || manualSuccess) && (
                      <div
                        className="mt-3 rounded-[10px] border px-3 py-2.5 flex items-start gap-2.5"
                        style={{
                          backgroundColor: manualSuccess ? t.okWash : t.alertSoft,
                          borderColor: manualSuccess ? t.okLine : t.alertLine,
                        }}
                      >
                        {manualSuccess ? (
                          <CheckCircle2
                            className="h-4 w-4 mt-0.5 shrink-0"
                            style={{ color: t.okInk }}
                          />
                        ) : (
                          <AlertTriangle
                            className="h-4 w-4 mt-0.5 shrink-0"
                            style={{ color: t.alertInk }}
                          />
                        )}
                        <div>
                          <p
                            className="text-[14px] font-medium leading-tight"
                            style={{ color: manualSuccess ? t.okInk : t.alertInk }}
                          >
                            {manualSuccess ? 'Enrolamiento completado' : 'No se pudo enrolar'}
                          </p>
                          <p
                            className="mt-0.5 text-[13px] leading-snug"
                            style={{ color: manualSuccess ? t.okInk : t.alertInk, opacity: 0.92 }}
                          >
                            {manualSuccess ?? manualError}
                          </p>
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {/* Kiosk Card */}
                <div
                  className="mt-4 rounded-[16px] border px-5 py-4"
                  style={{ backgroundColor: t.surface, borderColor: t.border }}
                >
                  <div className="flex items-center justify-between gap-3">
                    <h3 className="text-[16px] font-medium" style={{ color: t.text }}>
                      Kiosk
                    </h3>
                    <span
                      className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[13px] font-medium border"
                      style={{
                        backgroundColor: kioskState === 'locked' ? t.okSoft : t.surface2,
                        borderColor: kioskState === 'locked' ? t.okLine : t.border,
                        color: kioskState === 'locked' ? t.okInk : t.secondary,
                      }}
                    >
                      <span
                        className="h-2 w-2 rounded-full"
                        style={{
                          backgroundColor: kioskState === 'locked' ? t.okInk : t.controlBorder,
                        }}
                      />
                      {kioskState === 'locked' ? 'Active' : 'Off'}
                    </span>
                  </div>

                  <p className="mt-1 text-[14px]" style={{ color: t.text2 }}>
                    {kioskState === 'locked'
                      ? 'This device is locked to the kiosk.'
                      : kioskState === 'ready'
                        ? "A kiosk is set up for this device but isn't running."
                        : 'No kiosk is running on this device.'}
                  </p>

                  {deviceOwner && kioskState === 'ready' && (
                    <button
                      type="button"
                      onClick={() =>
                        setDialog({
                          type: 'return-confirm',
                          hasExit: exitMode !== 'none',
                        })
                      }
                      className="mt-3 w-full h-10 rounded-[10px] text-[14px] font-medium transition hover:opacity-90"
                      style={{ backgroundColor: t.ink, color: t.onInk }}
                    >
                      Return to kiosk
                    </button>
                  )}
                </div>
              </div>
            )}

            {screen === 'kiosk-grid' && (
              <div className="relative h-full flex flex-col">
                {/* Invisible 7-tap top-right exit corner */}
                {exitMode === 'gesture' && (
                  <button
                    type="button"
                    aria-label="Exit gesture area"
                    onClick={handleCornerTap}
                    className="absolute top-0 right-0 w-[72px] h-[72px] z-10 cursor-pointer"
                  />
                )}

                <div className="px-6 pt-6 pb-24 flex-1 overflow-y-auto">
                  <h2 className="text-[20px] font-medium" style={{ color: KIOSK_TEXT }}>
                    MDMesh Kiosk
                  </h2>

                  {showEmptyGrid ? (
                    <div
                      className="mt-4 rounded-[12px] border p-4 text-[14px] leading-relaxed"
                      style={{ borderColor: KIOSK_LINE, color: KIOSK_SECONDARY }}
                    >
                      No apps to show. Add installed apps to this kiosk's allowed list in the
                      console.
                    </div>
                  ) : (
                    <div
                      className="mt-5 grid gap-y-5 gap-x-2"
                      style={{ gridTemplateColumns: `repeat(${gridCols}, minmax(0, 1fr))` }}
                    >
                      {SAMPLE_APPS.map((app) => (
                        <button
                          key={app.pkg}
                          type="button"
                          onClick={() => setLastLaunched(app.label)}
                          className="flex flex-col items-center gap-2 p-2 rounded-xl hover:bg-white/10 transition"
                        >
                          <div
                            className="rounded-2xl flex items-center justify-center font-semibold text-white shadow-sm"
                            style={{
                              width: iconPx,
                              height: iconPx,
                              backgroundColor: app.color,
                              fontSize: Math.round(iconPx * 0.4),
                            }}
                          >
                            {app.glyph}
                          </div>
                          <span
                            className="text-[13px] text-center leading-tight line-clamp-2"
                            style={{ color: KIOSK_TEXT }}
                          >
                            {app.label}
                          </span>
                        </button>
                      ))}
                    </div>
                  )}

                  {lastLaunched && (
                    <div className="mt-6 text-center text-[13px]" style={{ color: KIOSK_SECONDARY }}>
                      Opening {lastLaunched}…
                    </div>
                  )}
                </div>

                {exitMode === 'visible' && (
                  <div className="absolute bottom-6 left-0 right-0 flex justify-center">
                    <button
                      type="button"
                      onClick={openExitDialog}
                      className="h-10 px-5 rounded-[10px] border text-[14px] font-medium hover:bg-white/10 transition"
                      style={{
                        backgroundColor: KIOSK_BG,
                        borderColor: KIOSK_LINE,
                        color: KIOSK_TEXT,
                      }}
                    >
                      Exit kiosk
                    </button>
                  </div>
                )}
              </div>
            )}

            {screen === 'kiosk-idle' && (
              <div className="h-full flex flex-col items-center justify-center px-6 text-center">
                <Wordmark ink={KIOSK_TEXT} secondary={KIOSK_SECONDARY} size={24} />
                <p className="mt-2 text-[14px]" style={{ color: KIOSK_SECONDARY }}>
                  Managed device
                </p>
              </div>
            )}

            {screen === 'kiosk-splash' && (
              <div className="h-full flex flex-col items-center justify-center px-6 text-center">
                <div
                  className="h-8 w-8 rounded-full border-2 border-t-transparent animate-spin"
                  style={{ borderColor: KIOSK_TEXT, borderTopColor: 'transparent' }}
                />
                <p className="mt-4 text-[16px]" style={{ color: KIOSK_TEXT }}>
                  Opening POS Terminal…
                </p>
              </div>
            )}

            {screen === 'kiosk-hold' && (
              <div className="h-full flex flex-col items-center justify-center px-6 text-center">
                <AlertTriangle className="h-8 w-8" style={{ color: KIOSK_TEXT }} />
                <h2 className="mt-4 text-[20px] font-medium" style={{ color: KIOSK_TEXT }}>
                  App closed
                </h2>
                <p className="mt-2 text-[14px] leading-relaxed" style={{ color: KIOSK_SECONDARY }}>
                  The app closed several times in a row, so it wasn't opened again.
                </p>
                <button
                  type="button"
                  onClick={() => setScreen('kiosk-splash')}
                  className="mt-4 h-10 px-5 rounded-[10px] text-[14px] font-medium"
                  style={{ backgroundColor: KIOSK_TEXT, color: KIOSK_BG }}
                >
                  Open again
                </button>
                {exitMode === 'visible' && (
                  <button
                    type="button"
                    onClick={openExitDialog}
                    className="absolute bottom-6 h-10 px-5 rounded-[10px] border text-[14px] font-medium"
                    style={{
                      backgroundColor: KIOSK_BG,
                      borderColor: KIOSK_LINE,
                      color: KIOSK_TEXT,
                    }}
                  >
                    Exit kiosk
                  </button>
                )}
              </div>
            )}

            {/* MdmDialog Overlay */}
            {dialog && (
              <div
                className="absolute inset-0 z-20 flex items-center justify-center p-4"
                style={{ backgroundColor: isKioskScreen ? 'rgba(0,0,0,0.6)' : t.dim }}
              >
                <div
                  className="w-full rounded-[16px] overflow-hidden shadow-2xl"
                  style={{
                    backgroundColor: isKioskScreen ? DARK.surface : t.surface,
                    color: isKioskScreen ? DARK.text : t.text,
                  }}
                >
                  <div className="px-6 pt-6">
                    <div className="flex items-start gap-3">
                      {dialog.type === 'exit-locked' && (
                        <Lock
                          className="h-5 w-5 mt-0.5 shrink-0"
                          style={{ color: isKioskScreen ? DARK.text : t.text }}
                        />
                      )}
                      <h3 className="text-[18px] font-medium leading-snug">
                        {dialog.type === 'return-confirm' &&
                          (dialog.hasExit ? 'Return to kiosk?' : 'Lock with no way out here?')}
                        {dialog.type === 'exit-pin' && 'Exit kiosk'}
                        {dialog.type === 'exit-locked' && 'Exit locked'}
                      </h3>
                    </div>

                    <p
                      className="mt-4 text-[14px] leading-[1.5]"
                      style={{ color: isKioskScreen ? DARK.text2 : t.text2 }}
                    >
                      {dialog.type === 'return-confirm' &&
                        (dialog.hasExit
                          ? "The device locks to the kiosk again. To leave it, you'll need the exit PIN."
                          : 'This kiosk has no exit on the device. Once it locks, only an admin in the MDMesh console can unlock it, and only while the device is online.')}
                      {dialog.type === 'exit-pin' && 'Enter the exit PIN to leave the kiosk.'}
                      {dialog.type === 'exit-locked' &&
                        'Too many wrong PINs. Try again in 5 minutes.'}
                    </p>

                    {dialog.type === 'exit-pin' && (
                      <div className="mt-4">
                        <div className="relative">
                          <input
                            type={pinVisible ? 'text' : 'password'}
                            inputMode="numeric"
                            value={pin}
                            onChange={(e) => {
                              setPin(e.target.value);
                              if (pinError) setPinError(null);
                            }}
                            onKeyDown={(e) => e.key === 'Enter' && submitPin()}
                            placeholder="Exit PIN"
                            className="w-full h-12 rounded-[10px] border pl-3 pr-12 text-[15px] outline-none"
                            style={{
                              backgroundColor: isKioskScreen ? DARK.surface : t.surface,
                              borderColor: pinError
                                ? isKioskScreen
                                  ? DARK.alertInk
                                  : t.alertInk
                                : isKioskScreen
                                  ? DARK.controlBorder
                                  : t.controlBorder,
                              color: isKioskScreen ? DARK.text : t.text,
                            }}
                          />
                          <button
                            type="button"
                            onClick={() => setPinVisible((v) => !v)}
                            aria-label={pinVisible ? 'Hide PIN' : 'Show PIN'}
                            className="absolute right-0 top-0 h-12 w-12 flex items-center justify-center"
                            style={{ color: isKioskScreen ? DARK.secondary : t.secondary }}
                          >
                            {pinVisible ? (
                              <EyeOff className="h-4 w-4" />
                            ) : (
                              <Eye className="h-4 w-4" />
                            )}
                          </button>
                        </div>
                        {pinError && (
                          <p
                            className="mt-1 px-3 text-[13px]"
                            style={{ color: isKioskScreen ? DARK.alertInk : t.alertInk }}
                          >
                            {pinError}
                          </p>
                        )}
                      </div>
                    )}
                  </div>

                  {/* DialogButtonBar */}
                  <div className="px-6 py-5 flex items-center justify-end gap-2">
                    {dialog.type !== 'exit-locked' && (
                      <button
                        type="button"
                        onClick={() => setDialog(null)}
                        className="h-10 px-4 rounded-[10px] text-[14px] font-medium"
                        style={{ color: isKioskScreen ? DARK.text2 : t.text2 }}
                      >
                        Cancel
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        if (dialog.type === 'return-confirm') {
                          setDialog(null);
                          setKioskState('locked');
                          setScreen('kiosk-grid');
                        } else if (dialog.type === 'exit-pin') {
                          submitPin();
                        } else {
                          setDialog(null);
                        }
                      }}
                      className="h-10 px-4 rounded-[10px] text-[14px] font-medium"
                      style={{
                        backgroundColor:
                          dialog.type === 'return-confirm' && !dialog.hasExit
                            ? isKioskScreen
                              ? DARK.alertInk
                              : t.alertInk
                            : isKioskScreen
                              ? DARK.ink
                              : t.ink,
                        color: isKioskScreen ? DARK.onInk : t.onInk,
                      }}
                    >
                      {dialog.type === 'return-confirm'
                        ? dialog.hasExit
                          ? 'Return to kiosk'
                          : 'Lock anyway'
                        : dialog.type === 'exit-pin'
                          ? 'Exit'
                          : 'OK'}
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Android Gesture Handle */}
          <div
            className="h-6 flex items-center justify-center shrink-0"
            style={{ backgroundColor: isKioskScreen ? KIOSK_BG : t.app }}
          >
            <div
              className="w-28 h-1 rounded-full"
              style={{
                backgroundColor: isKioskScreen ? 'rgba(231,235,241,0.35)' : t.controlBorder,
                opacity: 0.55,
              }}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
