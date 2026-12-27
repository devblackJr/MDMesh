import { useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Copy,
  Eye,
  EyeOff,
  Lock,
  ShieldAlert,
  Smartphone,
  Sparkles,
} from 'lucide-react';

type ScreenKind = 'status' | 'kiosk-grid' | 'kiosk-idle' | 'kiosk-splash' | 'kiosk-hold';
type KioskState = 'off' | 'ready' | 'locked';
type DeviceIdMode = 'known' | 'enrolling-error' | 'credentials-lost';
type KioskExitMode = 'visible' | 'gesture' | 'none';
type KioskIconSize = 'small' | 'medium' | 'large';
type OemSkinId = 'oneui' | 'hyperos' | 'helloui' | 'magicos' | 'coloros' | 'originos' | 'generic';
type IconShapeKind = 'circle' | 'squircle' | 'rounded' | 'pebble';
type ClockStyle =
  | 'one-ui-centered'
  | 'hyperos-split'
  | 'moto-ring'
  | 'magic-card'
  | 'coloros-dual'
  | 'origin-tile'
  | 'pixel-at-a-glance';

type DialogState =
  | null
  | { type: 'return-confirm'; hasExit: boolean }
  | { type: 'exit-pin' }
  | { type: 'exit-locked' };

interface OemProfile {
  id: OemSkinId;
  name: string;
  maker: string;
  accentColor: string;
  accentSoftColor: string;
  cardRadius: number;
  controlRadius: number;
  dockRadius: number;
  iconShape: IconShapeKind;
  iconShapeLabel: string;
  iconRadiusPx: number;
  clockStyle: ClockStyle;
  clockLabel: string;
  dockGlassAlpha: number;
  dockBorderAlpha: number;
}

// Mirrors agent-android/app/src/main/kotlin/com/mdm/agent/ui/BrandVisualStyle.kt
const OEM_PROFILES: OemProfile[] = [
  {
    id: 'oneui',
    name: 'One UI',
    maker: 'Samsung',
    accentColor: '#22D3EE',
    accentSoftColor: '#0A1F2E',
    cardRadius: 24,
    controlRadius: 18,
    dockRadius: 28,
    iconShape: 'squircle',
    iconShapeLabel: 'Squircle',
    iconRadiusPx: 20,
    clockStyle: 'one-ui-centered',
    clockLabel: 'Centrado',
    dockGlassAlpha: 0.18,
    dockBorderAlpha: 0.28,
  },
  {
    id: 'hyperos',
    name: 'HyperOS',
    maker: 'Xiaomi / POCO',
    accentColor: '#22D3EE',
    accentSoftColor: '#0A1F2E',
    cardRadius: 20,
    controlRadius: 15,
    dockRadius: 26,
    iconShape: 'rounded',
    iconShapeLabel: 'Cuadrado red.',
    iconRadiusPx: 16,
    clockStyle: 'hyperos-split',
    clockLabel: 'Split',
    dockGlassAlpha: 0.2,
    dockBorderAlpha: 0.26,
  },
  {
    id: 'helloui',
    name: 'Hello UI',
    maker: 'Motorola',
    accentColor: '#22D3EE',
    accentSoftColor: '#0A1F2E',
    cardRadius: 22,
    controlRadius: 16,
    dockRadius: 30,
    iconShape: 'circle',
    iconShapeLabel: 'Círculo',
    iconRadiusPx: 999,
    clockStyle: 'moto-ring',
    clockLabel: 'Moto Ring',
    dockGlassAlpha: 0.16,
    dockBorderAlpha: 0.22,
  },
  {
    id: 'magicos',
    name: 'MagicOS',
    maker: 'Honor / Huawei',
    accentColor: '#22D3EE',
    accentSoftColor: '#0A1F2E',
    cardRadius: 18,
    controlRadius: 14,
    dockRadius: 24,
    iconShape: 'rounded',
    iconShapeLabel: 'Cuadrado red.',
    iconRadiusPx: 16,
    clockStyle: 'magic-card',
    clockLabel: 'Magic Card',
    dockGlassAlpha: 0.2,
    dockBorderAlpha: 0.28,
  },
  {
    id: 'coloros',
    name: 'ColorOS',
    maker: 'OPPO / Realme',
    accentColor: '#14B8A6',
    accentSoftColor: '#0A2A2D',
    cardRadius: 20,
    controlRadius: 16,
    dockRadius: 26,
    iconShape: 'pebble',
    iconShapeLabel: 'Pebble',
    iconRadiusPx: 22,
    clockStyle: 'coloros-dual',
    clockLabel: 'Dual Teal',
    dockGlassAlpha: 0.19,
    dockBorderAlpha: 0.26,
  },
  {
    id: 'originos',
    name: 'OriginOS',
    maker: 'vivo / iQOO',
    accentColor: '#22D3EE',
    accentSoftColor: '#0A1F2E',
    cardRadius: 20,
    controlRadius: 16,
    dockRadius: 24,
    iconShape: 'rounded',
    iconShapeLabel: 'Cuadrado red.',
    iconRadiusPx: 16,
    clockStyle: 'origin-tile',
    clockLabel: 'Origin Tile',
    dockGlassAlpha: 0.18,
    dockBorderAlpha: 0.25,
  },
  {
    id: 'generic',
    name: 'Android',
    maker: 'Genérico / Pixel',
    accentColor: '#22D3EE',
    accentSoftColor: '#0A1F2E',
    cardRadius: 22,
    controlRadius: 16,
    dockRadius: 28,
    iconShape: 'circle',
    iconShapeLabel: 'Círculo',
    iconRadiusPx: 999,
    clockStyle: 'pixel-at-a-glance',
    clockLabel: 'At a Glance',
    dockGlassAlpha: 0.18,
    dockBorderAlpha: 0.24,
  },
];

// Mirrors ExclusiveUnlockColors in ui/theme/Color.kt
const C = {
  obsidian: '#05070B',
  surface: '#0D131D',
  elevated: '#131C2B',
  border: '#1D2A3F',
  borderStrong: '#2B3F5E',
  text: '#F1F6FC',
  secondary: '#9FB0C7',
  muted: '#6E829E',
  blue: '#3B82F6',
  cyan: '#22D3EE',
  teal: '#2DD4BF',
  emerald: '#34D399',
  okBg: '#08241C',
  okBorder: '#115E46',
  okInk: '#34D399',
  warnBg: '#241B0A',
  warnBorder: '#5C4212',
  warnInk: '#FBBF24',
  alertBg: '#261217',
  alertBorder: '#5E222E',
  alertInk: '#F87171',
};

interface SampleApp {
  pkg: string;
  label: string;
  iconKey: 'chrome' | 'dialer' | 'messages' | 'camera' | 'calc' | 'settings' | 'play' | 'files';
}

const SAMPLE_APPS: SampleApp[] = [
  { pkg: 'com.android.dialer', label: 'Teléfono', iconKey: 'dialer' },
  { pkg: 'com.google.android.apps.messaging', label: 'Mensajes', iconKey: 'messages' },
  { pkg: 'com.android.chrome', label: 'Chrome', iconKey: 'chrome' },
  { pkg: 'com.android.camera2', label: 'Cámara', iconKey: 'camera' },
  { pkg: 'com.android.vending', label: 'Play Store', iconKey: 'play' },
  { pkg: 'com.android.settings', label: 'Ajustes', iconKey: 'settings' },
  { pkg: 'com.android.calculator2', label: 'Calculadora', iconKey: 'calc' },
  { pkg: 'com.google.android.apps.nbu.files', label: 'Archivos', iconKey: 'files' },
];

function OriginalAppIcon({ iconKey, size }: { iconKey: SampleApp['iconKey']; size: number }) {
  const s = { width: size, height: size, display: 'block' as const };
  switch (iconKey) {
    case 'chrome':
      return (
        <svg viewBox="0 0 48 48" style={s} aria-hidden="true">
          <rect width="48" height="48" fill="#FFFFFF" />
          <g transform="translate(24 24) scale(0.86) translate(-24 -24)">
            <path d="M24 4a20 20 0 0 1 17.32 10H24a10 10 0 0 0-8.66 5L8.29 10.7A19.95 19.95 0 0 1 24 4z" fill="#EA4335" />
            <path d="M8.29 10.7L15.34 19A10 10 0 0 0 24 34l-5.73 9.93A20 20 0 0 1 8.29 10.7z" fill="#34A853" />
            <path d="M24 34a10 10 0 0 0 8.66-15L41.32 14A20 20 0 0 1 18.27 43.93L24 34z" fill="#FBBC05" />
            <circle cx="24" cy="24" r="9.6" fill="#FFFFFF" />
            <circle cx="24" cy="24" r="7.5" fill="#4285F4" />
          </g>
        </svg>
      );
    case 'dialer':
      return (
        <svg viewBox="0 0 48 48" style={s} aria-hidden="true">
          <defs>
            <linearGradient id="euDialerBg" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#34A853" />
              <stop offset="100%" stopColor="#1E8E3E" />
            </linearGradient>
          </defs>
          <rect width="48" height="48" fill="url(#euDialerBg)" />
          <path
            d="M31.9 28.4c-1.5-.8-3.1-1.6-4.7-2.2-.7-.3-1.5-.1-2 .5l-1.6 1.8c-.4.4-1 .5-1.5.2-2.7-1.5-5-3.8-6.5-6.5-.3-.5-.2-1.1.2-1.5l1.8-1.6c.6-.5.8-1.3.5-2-.6-1.6-1.4-3.2-2.2-4.7-.4-.8-1.4-1.2-2.2-.9-2.2.8-3.9 2.9-3.7 5.4.5 7.9 7 14.4 14.9 14.9 2.5.2 4.6-1.5 5.4-3.7.3-.8-.1-1.8-.9-2.2z"
            fill="#FFFFFF"
            transform="translate(2.5 2.5)"
          />
        </svg>
      );
    case 'messages':
      return (
        <svg viewBox="0 0 48 48" style={s} aria-hidden="true">
          <defs>
            <linearGradient id="euMsgBg" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#4285F4" />
              <stop offset="100%" stopColor="#1A73E8" />
            </linearGradient>
          </defs>
          <rect width="48" height="48" fill="url(#euMsgBg)" />
          <path
            d="M14 14h20a4 4 0 0 1 4 4v11a4 4 0 0 1-4 4H21l-7 5.2a1 1 0 0 1-1.6-.8V18a4 4 0 0 1 4-4z"
            fill="#FFFFFF"
          />
          <rect x="17" y="19.5" width="14" height="2.4" rx="1.2" fill="#1A73E8" />
          <rect x="17" y="24.5" width="9.5" height="2.4" rx="1.2" fill="#4285F4" />
        </svg>
      );
    case 'camera':
      return (
        <svg viewBox="0 0 48 48" style={s} aria-hidden="true">
          <rect width="48" height="48" fill="#202124" />
          <path d="M12 16h5l2.2-3h9.6l2.2 3h5a3 3 0 0 1 3 3v15a3 3 0 0 1-3 3H12a3 3 0 0 1-3-3V19a3 3 0 0 1 3-3z" fill="#3C4043" />
          <circle cx="24" cy="26.5" r="7.5" fill="#171717" stroke="#9AA0A6" strokeWidth="1.6" />
          <circle cx="24" cy="26.5" r="4.6" fill="#1A73E8" />
          <circle cx="24" cy="26.5" r="2.2" fill="#0B192C" />
          <circle cx="25.6" cy="24.8" r="1.1" fill="#8AB4F8" />
          <circle cx="34.5" cy="20.5" r="1.5" fill="#FDD663" />
        </svg>
      );
    case 'play':
      return (
        <svg viewBox="0 0 48 48" style={s} aria-hidden="true">
          <rect width="48" height="48" fill="#FFFFFF" />
          <g transform="translate(1.5 0)">
            <path d="M13 10.6c-.4.4-.6 1-.6 1.8v23.2c0 .8.2 1.4.6 1.8l.1.1 13-13v-.3L13.1 10.5l-.1.1z" fill="#4285F4" />
            <path d="M30.4 28.8l-4.3-4.3v-.3l4.3-4.3.1.1 5.1 2.9c1.5.8 1.5 2.2 0 3l-5.1 2.9h-.1z" fill="#FBBC05" />
            <path d="M30.5 28.7L26.1 24.3 13 37.4c.5.5 1.3.6 2.2.1l15.3-8.8z" fill="#EA4335" />
            <path d="M30.5 19.9L15.2 11.1c-.9-.5-1.7-.4-2.2.1l13.1 13.1 4.4-4.4z" fill="#34A853" />
          </g>
        </svg>
      );
    case 'settings':
      return (
        <svg viewBox="0 0 48 48" style={s} aria-hidden="true">
          <defs>
            <linearGradient id="euSetBg" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#607D8B" />
              <stop offset="100%" stopColor="#37474F" />
            </linearGradient>
          </defs>
          <rect width="48" height="48" fill="url(#euSetBg)" />
          <g transform="translate(24 24)">
            <path
              d="M-3.1-13h6.2l.8 3.2a9.9 9.9 0 0 1 2.4 1l2.8-1.7 4.4 4.4-1.7 2.8c.4.8.7 1.6 1 2.4l3.2.8v6.2l-3.2.8a9.9 9.9 0 0 1-1 2.4l1.7 2.8-4.4 4.4-2.8-1.7a9.9 9.9 0 0 1-2.4 1l-.8 3.2h-6.2l-.8-3.2a9.9 9.9 0 0 1-2.4-1l-2.8 1.7-4.4-4.4 1.7-2.8a9.9 9.9 0 0 1-1-2.4L-13 3.1v-6.2l3.2-.8c.2-.8.6-1.6 1-2.4l-1.7-2.8 4.4-4.4 2.8 1.7c.8-.4 1.6-.7 2.4-1l.8-3.2z"
              fill="#ECEFF1"
            />
            <circle r="4.6" fill="#455A64" />
          </g>
        </svg>
      );
    case 'calc':
      return (
        <svg viewBox="0 0 48 48" style={s} aria-hidden="true">
          <rect width="48" height="48" fill="#1F2429" />
          <rect x="0" y="0" width="24" height="24" fill="#2A3038" />
          <rect x="24" y="0" width="24" height="24" fill="#20252C" />
          <rect x="0" y="24" width="24" height="24" fill="#20252C" />
          <rect x="24" y="24" width="24" height="24" fill="#1A73E8" />
          <path d="M12 8.5v7M8.5 12h7" stroke="#FFFFFF" strokeWidth="2.4" strokeLinecap="round" />
          <path d="M32 12h8" stroke="#8AB4F8" strokeWidth="2.4" strokeLinecap="round" />
          <path d="M9.5 33.5l5 5M14.5 33.5l-5 5" stroke="#8AB4F8" strokeWidth="2.2" strokeLinecap="round" />
          <path d="M32 33.8h8M32 38.2h8" stroke="#FFFFFF" strokeWidth="2.4" strokeLinecap="round" />
        </svg>
      );
    case 'files':
      return (
        <svg viewBox="0 0 48 48" style={s} aria-hidden="true">
          <rect width="48" height="48" fill="#FFFFFF" />
          <path d="M10 15.5a3 3 0 0 1 3-3h7.2l3.3 3.5H35a3 3 0 0 1 3 3v3H10v-6.5z" fill="#1A73E8" />
          <rect x="10" y="19" width="28" height="16" rx="3" fill="#4285F4" />
          <path d="M10 22h28v2H10z" fill="#669DF6" opacity="0.55" />
          <rect x="10" y="31.5" width="10" height="3.5" rx="1.5" fill="#34A853" />
          <rect x="20" y="31.5" width="9" height="3.5" fill="#FBBC05" />
          <rect x="29" y="31.5" width="9" height="3.5" rx="1.5" fill="#EA4335" />
        </svg>
      );
  }
}

const DEMO_PIN = '1234';
const DEVICE_ID = 'dev_01j8x4k9q2m5v7n3';
const SERVER_URL = 'http://exclusiveunlock.xyz/';

function shapeClass(shape: IconShapeKind): string {
  switch (shape) {
    case 'squircle':
      return 'oem-shape-squircle';
    case 'rounded':
      return 'oem-shape-rounded';
    case 'pebble':
      return 'oem-shape-pebble';
    default:
      return 'oem-shape-circle';
  }
}

function ExclusiveUnlockLogo({
  subtitle,
  size = 36,
  compact = false,
}: {
  subtitle?: string;
  size?: number;
  compact?: boolean;
}) {
  return (
    <div className="inline-flex items-center" style={{ gap: compact ? 9 : 12 }}>
      <svg width={size} height={size} viewBox="0 0 40 40" className="shrink-0" aria-hidden="true">
        <defs>
          <linearGradient id="euLogoGrad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#3B82F6" />
            <stop offset="38%" stopColor="#06B6D4" />
            <stop offset="72%" stopColor="#14B8A6" />
            <stop offset="100%" stopColor="#10B981" />
          </linearGradient>
        </defs>
        <rect x="1.5" y="1.5" width="37" height="37" rx="11" fill="#131C2B" stroke="url(#euLogoGrad)" strokeWidth="2.4" />
        <path
          d="M14.5 18V13.2C14.5 7.6 25.5 7.6 25.5 12.8"
          fill="none"
          stroke="url(#euLogoGrad)"
          strokeWidth="3.2"
          strokeLinecap="round"
        />
        <rect x="11.5" y="18" width="17" height="12.5" rx="3.4" fill="url(#euLogoGrad)" />
        <circle cx="20" cy="24.2" r="2.1" fill="#05070B" />
      </svg>
      <div className="leading-tight">
        <div
          style={{
            fontSize: compact ? 16 : 19,
            letterSpacing: '-0.03em',
            lineHeight: 1.05,
          }}
        >
          <span className="font-bold text-[#F1F6FC]">Exclusive </span>
          <span className="font-extrabold eu-gradient-text">Unlock</span>
        </div>
        {subtitle && (
          <div className="font-mono uppercase text-[10px] tracking-[0.09em] mt-0.5" style={{ color: C.secondary }}>
            {subtitle}
          </div>
        )}
      </div>
    </div>
  );
}

function OemClock({ profile }: { profile: OemProfile }) {
  const hour = '09';
  const minute = '41';
  const date = 'sáb, 26 dic';

  if (profile.clockStyle === 'hyperos-split') {
    return (
      <div className="w-full px-1 flex items-center justify-between">
        <div className="text-[46px] font-extrabold leading-none tracking-[-0.04em] text-[#F1F6FC]">
          {hour}:{minute}
        </div>
        <span
          className="px-3 py-1.5 text-[10px] font-mono uppercase tracking-[0.08em] border"
          style={{
            borderRadius: profile.controlRadius,
            backgroundColor: 'rgba(255,255,255,0.08)',
            borderColor: `rgba(255,255,255,${profile.dockBorderAlpha})`,
            color: profile.accentColor,
          }}
        >
          {date}
        </span>
      </div>
    );
  }
  if (profile.clockStyle === 'moto-ring') {
    return (
      <div className="w-full flex justify-center">
        <div
          className="w-[126px] h-[126px] rounded-full p-[3px] flex items-center justify-center"
          style={{ background: 'linear-gradient(135deg,#2563EB,#06B6D4,#14B8A6,#10B981)' }}
        >
          <div className="w-full h-full rounded-full bg-[#061320]/90 flex flex-col items-center justify-center">
            <div className="font-mono text-[28px] font-semibold leading-none tracking-[-0.03em] text-[#F1F6FC]">
              {hour}:{minute}
            </div>
            <div className="mt-1 text-[9px] font-mono uppercase tracking-[0.08em]" style={{ color: profile.accentColor }}>
              {date}
            </div>
          </div>
        </div>
      </div>
    );
  }
  if (profile.clockStyle === 'magic-card') {
    return (
      <div
        className="w-full px-4 py-3.5 border"
        style={{
          borderRadius: profile.cardRadius,
          backgroundColor: `rgba(255,255,255,${profile.dockGlassAlpha})`,
          borderColor: `rgba(255,255,255,${profile.dockBorderAlpha})`,
          backdropFilter: 'blur(16px)',
        }}
      >
        <div className="text-[10px] font-mono uppercase tracking-[0.08em]" style={{ color: profile.accentColor }}>
          {date}
        </div>
        <div className="mt-1 text-[42px] font-extrabold leading-none tracking-[-0.04em] eu-gradient-text">
          {hour}:{minute}
        </div>
      </div>
    );
  }
  if (profile.clockStyle === 'coloros-dual') {
    return (
      <div className="w-full flex items-center gap-3 px-1">
        <span
          className="w-1 h-12 rounded-full shrink-0"
          style={{ background: 'linear-gradient(180deg,#2563EB,#06B6D4,#14B8A6,#10B981)' }}
        />
        <div>
          <div className="text-[42px] leading-none tracking-[-0.04em]">
            <span className="font-extrabold" style={{ color: profile.accentColor }}>{hour}</span>
            <span className="font-semibold text-[#F1F6FC]">:{minute}</span>
          </div>
          <div className="mt-1 text-[11px] font-medium" style={{ color: profile.accentColor }}>
            {date}
          </div>
        </div>
      </div>
    );
  }
  if (profile.clockStyle === 'origin-tile') {
    return (
      <div
        className="w-full px-4 py-3 flex items-center justify-between border"
        style={{
          borderRadius: profile.cardRadius,
          backgroundColor: `rgba(255,255,255,${profile.dockGlassAlpha})`,
          borderColor: `rgba(255,255,255,${profile.dockBorderAlpha})`,
          backdropFilter: 'blur(16px)',
        }}
      >
        <div className="font-mono text-[38px] font-semibold leading-none tracking-[-0.04em] text-[#F1F6FC]">
          {hour}:{minute}
        </div>
        <span
          className="px-2.5 py-1 text-[10px] font-mono uppercase tracking-[0.06em]"
          style={{
            borderRadius: profile.controlRadius,
            backgroundColor: profile.accentSoftColor,
            color: profile.accentColor,
          }}
        >
          {date}
        </span>
      </div>
    );
  }
  if (profile.clockStyle === 'one-ui-centered') {
    return (
      <div className="w-full text-center">
        <div className="font-mono text-[46px] font-semibold leading-none tracking-[-0.04em] text-[#F1F6FC]">
          {hour}:{minute}
        </div>
        <div className="mt-1 text-[12px] font-medium" style={{ color: profile.accentColor }}>
          {date}
        </div>
      </div>
    );
  }
  return (
    <div className="w-full px-1">
      <div className="text-[12px] font-medium" style={{ color: profile.accentColor }}>
        {date}
      </div>
      <div className="text-[48px] font-light leading-none tracking-[-0.03em] text-[#F1F6FC] mt-0.5">
        {hour}:{minute}
      </div>
    </div>
  );
}

export default function AndroidPreview() {
  const [screen, setScreen] = useState<ScreenKind>('kiosk-grid');
  const [oemId, setOemId] = useState<OemSkinId>('oneui');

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

  // KioskLauncherActivity state controls
  const [exitMode, setExitMode] = useState<KioskExitMode>('visible');
  const [iconSize, setIconSize] = useState<KioskIconSize>('small');
  const [showEmptyGrid, setShowEmptyGrid] = useState(false);
  const [lastLaunched, setLastLaunched] = useState<string | null>(null);

  // Dialog state
  const [dialog, setDialog] = useState<DialogState>(null);
  const [pin, setPin] = useState('');
  const [pinVisible, setPinVisible] = useState(false);
  const [pinError, setPinError] = useState<string | null>(null);
  const [wrongAttempts, setWrongAttempts] = useState(0);

  // 7-tap top-right corner gesture
  const gestureRef = useRef({ taps: 0, first: 0 });
  const [gestureHint, setGestureHint] = useState(0);

  const profile = OEM_PROFILES.find((p) => p.id === oemId) ?? OEM_PROFILES[0];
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

  const iconPx = iconSize === 'large' ? 60 : iconSize === 'medium' ? 54 : 48;
  const gridCols = iconSize === 'large' ? 3 : 4;
  const dockApps = SAMPLE_APPS.slice(0, 4);

  return (
    <div className="grid gap-8 lg:grid-cols-[372px_1fr] items-start">
      {/* Shared SVG clipPath for true Squircle superellipse */}
      <svg width="0" height="0" className="absolute pointer-events-none" aria-hidden="true">
        <defs>
          <clipPath id="eu-squircle-clip" clipPathUnits="objectBoundingBox">
            <path d="M 0,0.5 C 0,0.08 0.08,0 0.5,0 C 0.92,0 1,0.08 1,0.5 C 1,0.92 0.92,1 0.5,1 C 0.08,1 0,0.92 0,0.5 Z" />
          </clipPath>
        </defs>
      </svg>

      {/* Controls Panel */}
      <aside
        className="rounded-2xl border p-5 space-y-5"
        style={{ backgroundColor: C.surface, borderColor: C.border }}
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-sm font-semibold text-white">
            <Smartphone className="h-4 w-4 text-cyan-400" />
            <h2>Vista Compose M3</h2>
          </div>
          <span
            className="font-mono text-[10px] uppercase px-2 py-0.5 rounded-full border"
            style={{ backgroundColor: C.elevated, borderColor: C.borderStrong, color: C.teal }}
          >
            Obsidian Dark
          </span>
        </div>

        {/* Adaptive OEM Selector */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <label className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              <Sparkles className="h-3 w-3 text-cyan-400" />
              Fabricante (auto-adaptable)
            </label>
            <span className="font-mono text-[10px] text-slate-400">{profile.maker}</span>
          </div>
          <div className="grid grid-cols-2 gap-1.5">
            {OEM_PROFILES.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => setOemId(p.id)}
                className={`text-left px-2.5 py-2 rounded-xl text-xs font-medium border transition ${
                  oemId === p.id
                    ? 'border-cyan-400/70 bg-cyan-500/12 text-white'
                    : 'border-[#1D2A3F] bg-[#080D15] text-slate-300 hover:border-[#2B3F5E]'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span>{p.name}</span>
                  <span className="font-mono text-[9px] text-cyan-300/80">{p.cardRadius}dp</span>
                </div>
                <div className="text-[10px] text-slate-400 mt-0.5">{p.iconShapeLabel}</div>
              </button>
            ))}
          </div>
          <div
            className="rounded-xl border px-3 py-2 flex items-center justify-between text-[11px] font-mono"
            style={{ backgroundColor: '#080D15', borderColor: C.border, color: C.secondary }}
          >
            <span>Reloj: {profile.clockLabel}</span>
            <span>Dock glass: {Math.round(profile.dockGlassAlpha * 100)}%</span>
          </div>
        </div>

        {/* Screen Selector */}
        <div className="space-y-1.5 pt-3 border-t" style={{ borderColor: C.border }}>
          <label className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
            Activity / Pantalla
          </label>
          <div className="grid grid-cols-1 gap-1.5">
            {(
              [
                ['kiosk-grid', 'KioskLauncher — Launcher adaptativo'],
                ['status', 'StatusActivity — Estado y enrolamiento'],
                ['kiosk-idle', 'KioskLauncher — Idle / Reposo'],
                ['kiosk-splash', 'KioskLauncher — Splash'],
                ['kiosk-hold', 'KioskLauncher — App closed'],
              ] as [ScreenKind, string][]
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => {
                  setDialog(null);
                  setScreen(key);
                }}
                className={`text-left px-3 py-2 rounded-xl text-xs font-medium border transition ${
                  screen === key
                    ? 'bg-emerald-500/14 border-emerald-400/60 text-emerald-200'
                    : 'bg-[#080D15] border-[#1D2A3F] text-slate-300 hover:border-[#2B3F5E]'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        {screen === 'status' ? (
          <div className="space-y-3.5 pt-3 border-t" style={{ borderColor: C.border }}>
            <div className="flex items-center justify-between">
              <span className="text-xs text-slate-300">Device Owner</span>
              <button
                type="button"
                onClick={() => setDeviceOwner((v) => !v)}
                className={`px-2.5 py-1 rounded-lg text-xs font-medium border ${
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
                    className={`py-1.5 rounded-lg text-xs border capitalize ${
                      kioskState === st
                        ? 'eu-gradient-btn border-transparent font-semibold'
                        : 'bg-[#080D15] text-slate-300 border-[#1D2A3F]'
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
                    className={`text-left px-2.5 py-1.5 rounded-lg text-xs border ${
                      deviceIdMode === m
                        ? 'bg-cyan-500/15 text-cyan-200 border-cyan-400/50 font-medium'
                        : 'bg-[#080D15] text-slate-300 border-[#1D2A3F]'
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
              className="w-full py-2 px-3 rounded-xl text-xs font-semibold eu-gradient-btn transition hover:opacity-95"
            >
              Probar enrolamiento manual (12 car.)
            </button>
          </div>
        ) : (
          <div className="space-y-3.5 pt-3 border-t" style={{ borderColor: C.border }}>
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
                    className={`py-1.5 rounded-lg text-xs border capitalize ${
                      exitMode === m
                        ? 'eu-gradient-btn border-transparent font-semibold'
                        : 'bg-[#080D15] text-slate-300 border-[#1D2A3F]'
                    }`}
                  >
                    {m}
                  </button>
                ))}
              </div>
              {exitMode === 'gesture' && (
                <p className="text-[11px] text-slate-400">
                  Toca 7 veces la esquina superior derecha ({gestureHint}/7).
                </p>
              )}
            </div>

            {screen === 'kiosk-grid' && (
              <>
                <div className="space-y-1.5">
                  <span className="text-xs text-slate-300">Tamaño de íconos</span>
                  <div className="grid grid-cols-3 gap-1.5">
                    {(['small', 'medium', 'large'] as KioskIconSize[]).map((sz) => (
                      <button
                        key={sz}
                        type="button"
                        onClick={() => setIconSize(sz)}
                        className={`py-1.5 rounded-lg text-xs border capitalize ${
                          iconSize === sz
                            ? 'bg-cyan-500/15 text-cyan-200 border-cyan-400/50 font-medium'
                            : 'bg-[#080D15] text-slate-300 border-[#1D2A3F]'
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
                    className={`px-2.5 py-1 rounded-lg text-xs border ${
                      showEmptyGrid
                        ? 'bg-amber-500/15 border-amber-500/50 text-amber-300'
                        : 'bg-[#080D15] border-[#1D2A3F] text-slate-300'
                    }`}
                  >
                    {showEmptyGrid ? 'Vacía' : 'Con apps'}
                  </button>
                </div>
              </>
            )}

            <div className="text-[11px] text-slate-400 pt-1">
              PIN demo de salida: <code className="text-emerald-300 font-mono">{DEMO_PIN}</code>
              {wrongAttempts >= 3 && (
                <button
                  type="button"
                  onClick={() => {
                    setWrongAttempts(0);
                    setDialog(null);
                  }}
                  className="ml-2 underline text-cyan-300"
                >
                  Desbloquear
                </button>
              )}
            </div>
          </div>
        )}

        <p className="text-[11px] text-slate-500 leading-relaxed pt-2 border-t" style={{ borderColor: C.border }}>
          Refleja los archivos Compose reales (<code>ExclusiveUnlockTheme.kt</code>,{' '}
          <code>OemLauncherProfile.kt</code>, <code>StatusComposeScreen.kt</code>,{' '}
          <code>KioskComposeScreen.kt</code>). Tipografía: <strong>Plus Jakarta Sans</strong> +{' '}
          <strong>JetBrains Mono</strong>.
        </p>
      </aside>

      {/* Phone Viewport */}
      <div className="flex justify-center">
        <div
          className="relative w-[364px] h-[752px] rounded-[46px] border-[10px] border-[#141B29] shadow-[0_30px_90px_-20px_rgba(6,182,212,0.3)] overflow-hidden flex flex-col select-none"
          style={{
            background: 'linear-gradient(180deg, #04070B 0%, #08223A 52%, #09424B 100%)',
            color: C.text,
          }}
        >
          {/* Ambient radial obsidian glow */}
          <div
            className="pointer-events-none absolute -top-20 -left-16 w-72 h-72 rounded-full opacity-30 blur-3xl"
            style={{ background: 'radial-gradient(circle, #2563EB 0%, transparent 70%)' }}
          />
          <div
            className="pointer-events-none absolute top-56 -right-24 w-64 h-64 rounded-full opacity-25 blur-3xl"
            style={{ background: 'radial-gradient(circle, #06B6D4 0%, transparent 70%)' }}
          />
          <div
            className="pointer-events-none absolute -bottom-16 left-8 w-72 h-72 rounded-full opacity-22 blur-3xl"
            style={{ background: 'radial-gradient(circle, #10B981 0%, transparent 70%)' }}
          />

          {/* Android Status Bar */}
          <div
            className="relative z-10 h-9 px-6 flex items-center justify-between text-[11px] font-mono shrink-0"
            style={{ color: C.secondary }}
          >
            <span>09:41</span>
            <div className="w-16 h-4 rounded-full bg-black/85 border border-white/10" />
            <span>5G · 98%</span>
          </div>

          {/* Screen Content */}
          <div className="relative z-10 flex-1 overflow-y-auto">
            {screen === 'status' && (
              <div className="px-4 py-4 flex flex-col gap-3.5">
                {/* Header */}
                <div className="flex items-center justify-between">
                  <ExclusiveUnlockLogo subtitle="DEVICE AGENT" size={38} />
                  <span
                    className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-medium border"
                    style={{
                      backgroundColor: C.elevated,
                      borderColor: C.borderStrong,
                      color: C.secondary,
                    }}
                  >
                    <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: C.cyan }} />
                    {profile.name}
                  </span>
                </div>

                {/* Device Card */}
                <div
                  className="border px-4 py-4 flex flex-col gap-3"
                  style={{
                    borderRadius: profile.cardRadius,
                    backgroundColor: 'rgba(13,19,29,0.92)',
                    borderColor: C.border,
                    backdropFilter: 'blur(12px)',
                  }}
                >
                  {/* Management Callout */}
                  <div
                    className="rounded-xl border px-3 py-2.5 flex items-start gap-2.5"
                    style={{
                      backgroundColor: deviceOwner ? C.okBg : C.alertBg,
                      borderColor: deviceOwner ? C.okBorder : C.alertBorder,
                    }}
                  >
                    {deviceOwner ? (
                      <CheckCircle2 className="h-4 w-4 mt-0.5 shrink-0" style={{ color: C.okInk }} />
                    ) : (
                      <ShieldAlert className="h-4 w-4 mt-0.5 shrink-0" style={{ color: C.alertInk }} />
                    )}
                    <div>
                      <p
                        className="text-[13px] font-semibold leading-tight"
                        style={{ color: deviceOwner ? C.okInk : C.alertInk }}
                      >
                        {deviceOwner ? 'Managed by MDMesh' : 'Not managed'}
                      </p>
                      <p
                        className="mt-0.5 text-[12px] leading-snug"
                        style={{ color: deviceOwner ? C.okInk : C.alertInk, opacity: 0.9 }}
                      >
                        {deviceOwner
                          ? 'Device Owner is active.'
                          : "MDMesh isn't the Device Owner, so it can't manage this device."}
                      </p>
                    </div>
                  </div>

                  <div className="h-px" style={{ backgroundColor: C.border }} />

                  {/* Device ID */}
                  <div className="flex items-center justify-between gap-2">
                    <div className="min-w-0 flex-1">
                      <p className="font-mono text-[10px] uppercase tracking-[0.09em]" style={{ color: C.muted }}>
                        Device ID
                      </p>
                      <p className="mt-0.5 font-mono text-[13px] truncate" style={{ color: C.text }}>
                        {deviceIdMode === 'enrolling-error' ? 'Enrolling…' : DEVICE_ID}
                      </p>
                      {copiedTarget === 'id' && (
                        <p className="text-[11px] mt-0.5" style={{ color: C.emerald }}>
                          Copied
                        </p>
                      )}
                    </div>
                    {deviceIdMode !== 'enrolling-error' && (
                      <button
                        type="button"
                        onClick={() => copyValue('id', DEVICE_ID)}
                        className="h-10 w-10 rounded-xl flex items-center justify-center shrink-0 hover:opacity-85"
                        style={{ backgroundColor: C.elevated, color: C.cyan }}
                      >
                        <Copy className="h-4 w-4" />
                      </button>
                    )}
                  </div>

                  {deviceIdMode === 'credentials-lost' && (
                    <p className="text-[12px] leading-snug" style={{ color: C.warnInk }}>
                      The server no longer accepts this device's credentials and can't restore them.
                      Factory-reset the device and scan a new QR code to enroll it again.
                    </p>
                  )}

                  {deviceIdMode === 'enrolling-error' && (
                    <div
                      className="rounded-xl border px-3 py-2 flex items-start gap-2.5"
                      style={{ backgroundColor: C.warnBg, borderColor: C.warnBorder }}
                    >
                      <AlertTriangle className="h-4 w-4 mt-0.5 shrink-0" style={{ color: C.warnInk }} />
                      <div>
                        <p className="text-[12.5px] font-semibold" style={{ color: C.warnInk }}>
                          Enrolment hasn't finished
                        </p>
                        <p className="text-[11.5px]" style={{ color: C.warnInk, opacity: 0.9 }}>
                          Last error: network unreachable at 09:38
                        </p>
                      </div>
                    </div>
                  )}

                  <div className="h-px" style={{ backgroundColor: C.border }} />

                  {/* Version */}
                  <div>
                    <p className="font-mono text-[10px] uppercase tracking-[0.09em]" style={{ color: C.muted }}>
                      Agent version
                    </p>
                    <p className="mt-0.5 font-mono text-[13px]" style={{ color: C.text }}>
                      0.1.15 (build 16)
                    </p>
                  </div>

                  <div className="h-px" style={{ backgroundColor: C.border }} />

                  {/* Server */}
                  <div className="flex items-center justify-between gap-2">
                    <div className="min-w-0 flex-1">
                      <p className="font-mono text-[10px] uppercase tracking-[0.09em]" style={{ color: C.muted }}>
                        Server
                      </p>
                      <p className="mt-0.5 font-mono text-[13px] truncate" style={{ color: C.text }}>
                        {SERVER_URL}
                      </p>
                      {copiedTarget === 'server' && (
                        <p className="text-[11px] mt-0.5" style={{ color: C.emerald }}>
                          Copied
                        </p>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => copyValue('server', SERVER_URL)}
                      className="h-10 w-10 rounded-xl flex items-center justify-center shrink-0 hover:opacity-85"
                      style={{ backgroundColor: C.elevated, color: C.cyan }}
                    >
                      <Copy className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                {/* Manual Token Enrollment Card */}
                {showManualEnrollCard && (
                  <div
                    className="eu-accent-card px-4 py-4 flex flex-col gap-3"
                    style={{
                      borderRadius: profile.cardRadius,
                      backgroundColor: 'rgba(13,19,29,0.94)',
                    }}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="text-[15px] font-semibold" style={{ color: C.text }}>
                        Enrolamiento por Token
                      </h3>
                      <span
                        className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-semibold border shrink-0"
                        style={{
                          backgroundColor: manualSuccess ? C.okBg : C.elevated,
                          borderColor: manualSuccess ? C.okBorder : C.borderStrong,
                          color: manualSuccess ? C.emerald : C.secondary,
                        }}
                      >
                        <span
                          className="h-1.5 w-1.5 rounded-full"
                          style={{ backgroundColor: manualSuccess ? C.emerald : C.muted }}
                        />
                        {manualSuccess ? 'Vinculado' : 'Sin vincular'}
                      </span>
                    </div>

                    <p className="text-[12.5px]" style={{ color: C.secondary }}>
                      Ingresa tu código alfanumérico de 12 caracteres.
                    </p>

                    <div className="relative">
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
                        className="w-full h-12 rounded-[14px] border pl-3.5 pr-11 font-mono text-[15px] tracking-[0.12em] outline-none disabled:opacity-60"
                        style={{
                          backgroundColor: C.elevated,
                          borderColor: manualError ? C.alertInk : C.borderStrong,
                          color: C.text,
                        }}
                      />
                      <button
                        type="button"
                        onClick={() => setManualVisible((v) => !v)}
                        className="absolute right-0 top-0 h-12 w-11 flex items-center justify-center hover:opacity-80"
                        style={{ color: C.secondary }}
                      >
                        {manualVisible ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </button>
                    </div>

                    <p
                      className="font-mono text-[10.5px] uppercase tracking-[0.06em]"
                      style={{ color: manualCode.length === 12 ? C.emerald : C.muted }}
                    >
                      {manualCode.length}/12 caracteres alfanuméricos
                    </p>

                    <button
                      type="button"
                      disabled={manualEnrolling}
                      onClick={handleManualEnroll}
                      className="w-full h-11 rounded-[14px] text-[13.5px] font-bold eu-gradient-btn transition hover:opacity-95 disabled:opacity-60"
                    >
                      {manualEnrolling ? 'Validando código…' : 'Enrolar Dispositivo'}
                    </button>

                    {(manualError || manualSuccess) && (
                      <div
                        className="rounded-xl border px-3 py-2 flex items-start gap-2"
                        style={{
                          backgroundColor: manualSuccess ? C.okBg : C.warnBg,
                          borderColor: manualSuccess ? C.okBorder : C.warnBorder,
                        }}
                      >
                        {manualSuccess ? (
                          <CheckCircle2 className="h-4 w-4 mt-0.5 shrink-0" style={{ color: C.okInk }} />
                        ) : (
                          <AlertTriangle className="h-4 w-4 mt-0.5 shrink-0" style={{ color: C.warnInk }} />
                        )}
                        <div>
                          <p
                            className="text-[12.5px] font-semibold leading-tight"
                            style={{ color: manualSuccess ? C.okInk : C.warnInk }}
                          >
                            {manualSuccess ? 'Enrolamiento completado' : 'No se pudo enrolar'}
                          </p>
                          <p
                            className="mt-0.5 text-[11.5px]"
                            style={{ color: manualSuccess ? C.okInk : C.warnInk, opacity: 0.9 }}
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
                  className="border px-4 py-4 flex flex-col gap-2.5"
                  style={{
                    borderRadius: profile.cardRadius,
                    backgroundColor: 'rgba(13,19,29,0.92)',
                    borderColor: C.border,
                  }}
                >
                  <div className="flex items-center justify-between">
                    <h3 className="text-[15px] font-semibold" style={{ color: C.text }}>
                      Kiosk
                    </h3>
                    <span
                      className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-semibold border"
                      style={{
                        backgroundColor: kioskState === 'locked' ? C.okBg : C.elevated,
                        borderColor: kioskState === 'locked' ? C.okBorder : C.borderStrong,
                        color: kioskState === 'locked' ? C.emerald : C.secondary,
                      }}
                    >
                      <span
                        className="h-1.5 w-1.5 rounded-full"
                        style={{ backgroundColor: kioskState === 'locked' ? C.emerald : C.muted }}
                      />
                      {kioskState === 'locked' ? 'Active' : 'Off'}
                    </span>
                  </div>
                  <p className="text-[12.5px]" style={{ color: C.secondary }}>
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
                        setDialog({ type: 'return-confirm', hasExit: exitMode !== 'none' })
                      }
                      className="mt-1 w-full h-11 rounded-[14px] text-[13.5px] font-bold eu-gradient-btn hover:opacity-95 transition"
                    >
                      Return to kiosk
                    </button>
                  )}
                </div>
              </div>
            )}

            {screen === 'kiosk-grid' && (
              <div className="relative h-full flex flex-col px-4 pt-2 pb-3">
                {exitMode === 'gesture' && (
                  <button
                    type="button"
                    aria-label="Exit gesture area"
                    onClick={handleCornerTap}
                    className="absolute top-0 right-0 w-[72px] h-[72px] z-20 cursor-pointer"
                  />
                )}

                {/* Top bar */}
                <div className="flex items-center justify-between">
                  <ExclusiveUnlockLogo size={28} compact />
                  <span
                    className="font-mono text-[9.5px] uppercase tracking-[0.06em] px-2.5 py-1 rounded-full border"
                    style={{
                      backgroundColor: 'rgba(14,22,36,0.72)',
                      borderColor: C.border,
                      color: C.cyan,
                    }}
                  >
                    {profile.name} · {profile.iconShapeLabel}
                  </span>
                </div>

                {/* Adaptive OEM Clock */}
                <div className="mt-5">
                  <OemClock profile={profile} />
                </div>

                {/* App Grid */}
                <div className="flex-1 mt-6 overflow-y-auto">
                  {showEmptyGrid ? (
                    <div
                      className="border p-4 text-[13px] leading-relaxed"
                      style={{
                        borderRadius: profile.cardRadius,
                        borderColor: C.borderStrong,
                        backgroundColor: 'rgba(13,19,29,0.85)',
                        color: C.secondary,
                      }}
                    >
                      No apps to show. Add installed apps to this kiosk's allowed list in the console.
                    </div>
                  ) : (
                    <div
                      className="grid gap-y-4 gap-x-2"
                      style={{ gridTemplateColumns: `repeat(${gridCols}, minmax(0, 1fr))` }}
                    >
                      {SAMPLE_APPS.map((app) => (
                        <button
                          key={app.pkg}
                          type="button"
                          onClick={() => setLastLaunched(app.label)}
                          className="flex flex-col items-center gap-1.5 p-1 rounded-xl hover:bg-white/5 transition"
                        >
                          <div
                            className="overflow-hidden shadow-lg transition-all duration-300"
                            style={{
                              width: iconPx,
                              height: iconPx,
                              borderRadius: profile.iconRadiusPx,
                              backgroundColor: profile.accentSoftColor,
                            }}
                          >
                            <OriginalAppIcon iconKey={app.iconKey} size={iconPx} />
                          </div>
                          <span className="text-[11px] font-medium truncate max-w-full" style={{ color: C.text }}>
                            {app.label}
                          </span>
                        </button>
                      ))}
                    </div>
                  )}

                  {lastLaunched && (
                    <div className="mt-4 text-center font-mono text-[11px]" style={{ color: C.teal }}>
                      Opening {lastLaunched}…
                    </div>
                  )}
                </div>

                {/* Frosted Glass Dock (adaptive opacity & corner radius by OEM) */}
                {!showEmptyGrid && (
                  <div
                    className="mt-3 w-full px-3 py-2.5 flex items-center justify-evenly border transition-all duration-300"
                    style={{
                      borderRadius: profile.dockRadius,
                      backgroundColor: `rgba(255, 255, 255, ${profile.dockGlassAlpha})`,
                      borderColor: `rgba(255, 255, 255, ${profile.dockBorderAlpha})`,
                      backdropFilter: 'blur(20px)',
                    }}
                  >
                    {dockApps.map((app) => (
                      <button
                        key={`dock-${app.pkg}`}
                        type="button"
                        onClick={() => setLastLaunched(app.label)}
                        className="overflow-hidden shadow-md transition-all duration-300 hover:scale-105"
                        style={{
                          width: 44,
                          height: 44,
                          borderRadius: profile.iconRadiusPx,
                          backgroundColor: profile.accentSoftColor,
                        }}
                        aria-label={app.label}
                      >
                        <OriginalAppIcon iconKey={app.iconKey} size={44} />
                      </button>
                    ))}
                  </div>
                )}

                {exitMode === 'visible' && (
                  <div className="mt-2.5 flex justify-center">
                    <button
                      type="button"
                      onClick={openExitDialog}
                      className="px-5 py-2 rounded-full border text-[12px] font-semibold hover:bg-white/5 transition"
                      style={{
                        backgroundColor: 'rgba(14,22,36,0.82)',
                        borderColor: C.borderStrong,
                        color: C.text,
                      }}
                    >
                      Exit kiosk
                    </button>
                  </div>
                )}
              </div>
            )}

            {screen === 'kiosk-idle' && (
              <div className="h-full flex flex-col items-center justify-center px-6 text-center gap-8">
                <OemClock profile={profile} />
                <ExclusiveUnlockLogo subtitle="MANAGED DEVICE" size={44} />
              </div>
            )}

            {screen === 'kiosk-splash' && (
              <div className="h-full flex flex-col items-center justify-center px-6 text-center">
                <div
                  className="h-10 w-10 rounded-full border-[3px] border-t-transparent animate-spin"
                  style={{ borderColor: C.cyan, borderTopColor: 'transparent' }}
                />
                <p className="mt-4 text-[15px] font-semibold" style={{ color: C.text }}>
                  Opening POS Terminal…
                </p>
              </div>
            )}

            {screen === 'kiosk-hold' && (
              <div className="relative h-full flex flex-col items-center justify-center px-5 text-center">
                <div
                  className="w-full border p-6 flex flex-col items-center gap-3"
                  style={{
                    borderRadius: profile.cardRadius,
                    backgroundColor: 'rgba(13,19,29,0.92)',
                    borderColor: C.borderStrong,
                  }}
                >
                  <AlertTriangle className="h-8 w-8" style={{ color: C.warnInk }} />
                  <h2 className="text-[19px] font-semibold" style={{ color: C.text }}>
                    App closed
                  </h2>
                  <p className="text-[13px] leading-relaxed" style={{ color: C.secondary }}>
                    The app closed several times in a row, so it wasn't opened again.
                  </p>
                  <button
                    type="button"
                    onClick={() => setScreen('kiosk-splash')}
                    className="mt-2 w-full h-11 rounded-[14px] text-[13.5px] font-bold eu-gradient-btn"
                  >
                    Open again
                  </button>
                </div>
                {exitMode === 'visible' && (
                  <button
                    type="button"
                    onClick={openExitDialog}
                    className="absolute bottom-5 px-5 py-2 rounded-full border text-[12px] font-semibold"
                    style={{
                      backgroundColor: 'rgba(14,22,36,0.82)',
                      borderColor: C.borderStrong,
                      color: C.text,
                    }}
                  >
                    Exit kiosk
                  </button>
                )}
              </div>
            )}

            {/* Dialog Overlay */}
            {dialog && (
              <div
                className="absolute inset-0 z-30 flex items-center justify-center p-4"
                style={{ backgroundColor: 'rgba(3,5,9,0.74)', backdropFilter: 'blur(6px)' }}
              >
                <div
                  className="w-full border overflow-hidden shadow-2xl"
                  style={{
                    borderRadius: profile.cardRadius,
                    backgroundColor: C.surface,
                    borderColor: C.borderStrong,
                    color: C.text,
                  }}
                >
                  <div className="px-5 pt-5">
                    <div className="flex items-start gap-2.5">
                      {dialog.type === 'exit-locked' && (
                        <Lock className="h-5 w-5 mt-0.5 shrink-0" style={{ color: C.alertInk }} />
                      )}
                      <h3 className="text-[17px] font-semibold leading-snug">
                        {dialog.type === 'return-confirm' &&
                          (dialog.hasExit ? 'Return to kiosk?' : 'Lock with no way out here?')}
                        {dialog.type === 'exit-pin' && 'Exit kiosk'}
                        {dialog.type === 'exit-locked' && 'Exit locked'}
                      </h3>
                    </div>

                    <p className="mt-2.5 text-[13px] leading-relaxed" style={{ color: C.secondary }}>
                      {dialog.type === 'return-confirm' &&
                        (dialog.hasExit
                          ? "The device locks to the kiosk again. To leave it, you'll need the exit PIN."
                          : 'This kiosk has no exit on the device. Once it locks, only an admin in the console can unlock it.')}
                      {dialog.type === 'exit-pin' && 'Enter the exit PIN to leave the kiosk.'}
                      {dialog.type === 'exit-locked' && 'Too many wrong PINs. Try again in 5 minutes.'}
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
                            className="w-full h-11 rounded-[12px] border pl-3 pr-11 font-mono text-[15px] outline-none"
                            style={{
                              backgroundColor: C.elevated,
                              borderColor: pinError ? C.alertInk : C.borderStrong,
                              color: C.text,
                            }}
                          />
                          <button
                            type="button"
                            onClick={() => setPinVisible((v) => !v)}
                            className="absolute right-0 top-0 h-11 w-11 flex items-center justify-center"
                            style={{ color: C.secondary }}
                          >
                            {pinVisible ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                          </button>
                        </div>
                        {pinError && (
                          <p className="mt-1.5 text-[12px]" style={{ color: C.alertInk }}>
                            {pinError}
                          </p>
                        )}
                      </div>
                    )}
                  </div>

                  <div className="px-5 py-4 flex items-center justify-end gap-2">
                    {dialog.type !== 'exit-locked' && (
                      <button
                        type="button"
                        onClick={() => setDialog(null)}
                        className="h-10 px-4 rounded-xl text-[13px] font-medium"
                        style={{ color: C.secondary }}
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
                      className={`h-10 px-4 rounded-xl text-[13px] font-bold ${
                        dialog.type === 'return-confirm' && !dialog.hasExit ? '' : 'eu-gradient-btn'
                      }`}
                      style={
                        dialog.type === 'return-confirm' && !dialog.hasExit
                          ? { backgroundColor: C.alertInk, color: C.obsidian }
                          : undefined
                      }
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
          <div className="relative z-10 h-5 flex items-center justify-center shrink-0">
            <div className="w-28 h-1 rounded-full bg-white/25" />
          </div>
        </div>
      </div>
    </div>
  );
}
