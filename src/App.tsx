import { useState } from 'react';
import { AlertTriangle, FolderTree, Layers, Package, Server, Smartphone, Terminal, Trash2 } from 'lucide-react';
import AndroidPreview from './components/AndroidPreview';

interface ModuleInfo {
  name: string;
  type: string;
  namespace: string;
  mainFiles: number;
  testFiles: number;
  resFiles: number;
  description: string;
  dependsOn: string[];
}

const MODULES: ModuleInfo[] = [
  {
    name: ':app',
    type: 'android-application',
    namespace: 'com.mdm.agent',
    mainFiles: 56,
    testFiles: 94,
    resFiles: 54,
    description:
      'Hilt Application, AdminReceiver, provisioning activities, LaunchActivity, StatusActivity, KioskLauncherActivity, CheckInService y manifiesto principal.',
    dependsOn: [':proto', ':core', ':policy', ':oem', ':kiosk', ':remote'],
  },
  {
    name: ':core',
    type: 'android-library',
    namespace: 'com.mdm.agent.core',
    mainFiles: 110,
    testFiles: 106,
    resFiles: 3,
    description:
      'Sincronización y check-in: Retrofit MdmApi, CapabilityCollector, CommandDispatcher, DeviceIdStore (DataStore), Room, CheckInCoordinator y WorkManager.',
    dependsOn: [':proto', ':policy', ':oem', ':kiosk', ':remote'],
  },
  {
    name: ':policy',
    type: 'android-library',
    namespace: 'com.mdm.agent.policy',
    mainFiles: 35,
    testFiles: 9,
    resFiles: 0,
    description:
      'Capa de abstracción de capacidades: DeviceControl, PolicyStrategy, estrategias por SDK_INT y CapabilityRegistry.',
    dependsOn: [':proto', ':devicepolicy'],
  },
  {
    name: ':kiosk',
    type: 'android-library',
    namespace: 'com.mdm.agent.kiosk',
    mainFiles: 19,
    testFiles: 12,
    resFiles: 0,
    description:
      'Modo quiosco (COSU lock-task): KioskController, LockTaskKioskController, CrashLoopGuard y ExitPinGate.',
    dependsOn: [':proto', ':devicepolicy'],
  },
  {
    name: ':devicepolicy',
    type: 'android-library',
    namespace: 'com.mdm.agent.devicepolicy',
    mainFiles: 1,
    testFiles: 1,
    resFiles: 0,
    description:
      'DpmWrites: escrituras compartidas sobre DevicePolicyManager usadas por :policy y :kiosk.',
    dependsOn: [],
  },
  {
    name: ':remote',
    type: 'android-library',
    namespace: 'com.mdm.agent.remote',
    mainFiles: 4,
    testFiles: 0,
    resFiles: 2,
    description:
      'Control remoto: RemoteControlSession, RemoteControlTierDetector e InputInjectionService (AccessibilityService deshabilitado por defecto).',
    dependsOn: [':proto'],
  },
  {
    name: ':oem',
    type: 'android-library',
    namespace: 'com.mdm.agent.oem',
    mainFiles: 3,
    testFiles: 0,
    resFiles: 0,
    description: 'Adaptadores OEM: OemAdapter, GenericOemAdapter y KnoxAdapter (sin dependencia Knox).',
    dependsOn: [':proto'],
  },
  {
    name: ':proto',
    type: 'kotlin-jvm',
    namespace: 'com.mdm.agent.proto',
    mainFiles: 12,
    testFiles: 4,
    resFiles: 0,
    description:
      'Contrato de serialización puro en Kotlin/JVM (@Serializable): CapabilityMatrix, CommandEnvelope, CommandResult y ProtocolJson.',
    dependsOn: [],
  },
];

const REMOVED_ITEMS = [
  'common/ (Java Maven server)',
  'notification/ (Java Maven server)',
  'plugins/ (Java Maven + AngularJS plugins)',
  '.mvn/ y init-plugin.{sh,bat}',
  '.github/, .ci-t0, .dockerignore, .env.example',
  'express, @types/express, tsx y bun.lock',
];

const TOOLCHAIN_VERSIONS = [
  ['AGP', '8.6.0'],
  ['Kotlin', '2.0.20'],
  ['KSP', '2.0.20-1.0.25'],
  ['Gradle Wrapper', '8.10.2'],
  ['compileSdk / targetSdk', '35 (minSdk 24)'],
  ['Hilt', '2.52'],
  ['Retrofit / OkHttp', '3.0.0 / 4.12.0'],
  ['Room / DataStore / Work', '2.8.5 / 1.1.1 / 2.12.0'],
  ['kotlinx.serialization', '1.7.1'],
  ['kotlinx.coroutines', '1.8.1'],
  ['detekt / licensee', '1.23.8 / 1.14.1'],
];

const TOTAL_MAIN = MODULES.reduce((acc, m) => acc + m.mainFiles, 0);
const TOTAL_TEST = MODULES.reduce((acc, m) => acc + m.testFiles, 0);

const API_ENDPOINTS = [
  { method: 'GET|HEAD', path: 'api/device/agent/update', action: 'agentUpdate', kt: 'agentUpdate()', dto: 'DeviceAgentUpdateResponse', auth: 'Bearer' },
  { method: 'POST', path: 'api/device/checkin', action: 'checkin', kt: 'checkIn()', dto: 'AgentCheckInRequest -> AgentCheckInResponse', auth: 'Bearer' },
  { method: 'POST', path: 'api/device/command/status', action: 'commandStatus', kt: 'commandStatus()', dto: 'DeviceCommandStatusRequest -> DeviceApiAckResponse', auth: 'Bearer' },
  { method: 'POST', path: 'api/device/enroll', action: 'enroll', kt: 'enroll()', dto: 'AgentEnrollRequest (+ enrollment_token, imei) -> AgentEnrollResponse', auth: 'Token' },
  { method: 'POST', path: 'api/device/heartbeat', action: 'heartbeat', kt: 'heartbeat()', dto: 'DeviceHeartbeatRequest -> DeviceApiAckResponse', auth: 'Bearer' },
  { method: 'POST', path: 'api/device/location', action: 'location', kt: 'location()', dto: 'DeviceLocationRequest -> DeviceApiAckResponse', auth: 'Bearer' },
  { method: 'GET|HEAD', path: 'api/device/policy', action: 'policy', kt: 'policy()', dto: 'DevicePolicyResponse', auth: 'Bearer' },
  { method: 'POST', path: 'api/device/policy/status', action: 'policyStatus', kt: 'policyStatus()', dto: 'DevicePolicyStatusRequest -> DeviceApiAckResponse', auth: 'Bearer' },
  { method: 'POST', path: 'api/device/reset/status', action: 'resetStatus', kt: 'resetStatus()', dto: 'DeviceResetStatusRequest -> DeviceApiAckResponse', auth: 'Bearer' },
];

export default function App() {
  const [tab, setTab] = useState<'preview' | 'api' | 'modules'>('preview');

  return (
    <div className="min-h-screen bg-[#05070B] text-[#F1F6FC]">
      <div className="mx-auto max-w-5xl px-6 py-8 space-y-8">
        <header className="border-b border-[#1D2A3F] pb-5 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="font-mono text-[11px] font-medium uppercase tracking-[0.12em] text-cyan-400">
              agent-android · com.mdm.agent
            </p>
            <h1 className="mt-1 text-2xl sm:text-3xl font-bold tracking-tight text-white">
              Exclusive <span className="eu-gradient-text">Unlock</span> — Material 3 Compose
            </h1>
          </div>

          <div className="inline-flex rounded-xl border border-[#1D2A3F] bg-[#0D131D] p-1 self-start sm:self-auto">
            <button
              type="button"
              onClick={() => setTab('preview')}
              className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium transition ${
                tab === 'preview'
                  ? 'bg-cyan-500/15 text-cyan-200 border border-cyan-400/30'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Smartphone className="h-3.5 w-3.5" />
              Vista de la app
            </button>
            <button
              type="button"
              onClick={() => setTab('api')}
              className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium transition ${
                tab === 'api'
                  ? 'bg-cyan-500/15 text-cyan-200 border border-cyan-400/30'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Server className="h-3.5 w-3.5" />
              API ({API_ENDPOINTS.length})
            </button>
            <button
              type="button"
              onClick={() => setTab('modules')}
              className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium transition ${
                tab === 'modules'
                  ? 'bg-cyan-500/15 text-cyan-200 border border-cyan-400/30'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Layers className="h-3.5 w-3.5" />
              Módulos ({MODULES.length})
            </button>
          </div>
        </header>

        {tab === 'preview' ? (
          <AndroidPreview />
        ) : tab === 'api' ? (
          <div className="space-y-4">
            <div className="rounded-lg border border-slate-800 bg-slate-900/70 p-4 text-sm text-slate-300">
              Configurado en{' '}
              <code className="text-emerald-300">agent-android/core/src/main/kotlin/com/mdm/agent/core/net/MdmApi.kt</code>{' '}
              y DTOs en{' '}
              <code className="text-emerald-300">agent-android/proto/src/main/kotlin/com/mdm/agent/proto/AgentEndpoints.kt</code>.
            </div>
            <div className="overflow-x-auto rounded-lg border border-slate-800 bg-slate-900/70">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-slate-800 bg-slate-950/60 text-slate-400 uppercase tracking-wider">
                  <tr>
                    <th className="px-4 py-3">Método</th>
                    <th className="px-4 py-3">Endpoint</th>
                    <th className="px-4 py-3">Controller</th>
                    <th className="px-4 py-3">MdmApi</th>
                    <th className="px-4 py-3">DTO</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800">
                  {API_ENDPOINTS.map((ep) => (
                    <tr key={ep.path} className="hover:bg-slate-800/40">
                      <td className="px-4 py-3 font-mono whitespace-nowrap">
                        <span
                          className={
                            ep.method.startsWith('GET') ? 'text-sky-300' : 'text-emerald-300'
                          }
                        >
                          {ep.method}
                        </span>
                      </td>
                      <td className="px-4 py-3 font-mono text-white whitespace-nowrap">
                        {ep.path}
                      </td>
                      <td className="px-4 py-3 font-mono text-slate-400 whitespace-nowrap">
                        @{ep.action}
                      </td>
                      <td className="px-4 py-3 font-mono text-amber-200 whitespace-nowrap">
                        {ep.kt}
                      </td>
                      <td className="px-4 py-3 font-mono text-slate-300">{ep.dto}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="text-xs text-slate-400 leading-relaxed">
              <code className="text-slate-200">POST api/device/enroll</code> mantiene el payload original{' '}
              (<code className="text-slate-200">AgentEnrollRequest</code>) y agrega{' '}
              <code className="text-slate-200">enrollment_token</code> e{' '}
              <code className="text-slate-200">imei</code> (imei1 de 15 dígitos). El resto de rutas esperan{' '}
              <code className="text-slate-200">Authorization: Bearer &lt;deviceSecret&gt;</code>.
            </p>
          </div>
        ) : (
          <div className="space-y-8">
            <div className="flex flex-wrap gap-6 text-xs text-slate-400">
              <div>
                <span className="text-lg font-semibold text-white mr-1.5">{MODULES.length}</span>
                módulos Gradle
              </div>
              <div>
                <span className="text-lg font-semibold text-white mr-1.5">{TOTAL_MAIN}</span>
                archivos main
              </div>
              <div>
                <span className="text-lg font-semibold text-white mr-1.5">{TOTAL_TEST}</span>
                archivos test
              </div>
            </div>

            <section className="grid gap-4 md:grid-cols-2">
              {MODULES.map((mod) => (
                <div
                  key={mod.name}
                  className="rounded-lg border border-slate-800 bg-slate-900/70 p-4 flex flex-col gap-2"
                >
                  <div className="flex items-center justify-between gap-2">
                    <code className="text-sm font-semibold text-emerald-300">{mod.name}</code>
                    <span className="text-xs text-slate-400 font-mono">{mod.type}</span>
                  </div>
                  <p className="text-xs text-slate-400 font-mono">{mod.namespace}</p>
                  <p className="text-sm text-slate-300 leading-relaxed">{mod.description}</p>
                  <div className="mt-auto pt-2 border-t border-slate-800/80 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400">
                    <span>
                      main: {mod.mainFiles} · test: {mod.testFiles} · res: {mod.resFiles}
                    </span>
                    {mod.dependsOn.length > 0 ? (
                      <span className="font-mono text-slate-300">{mod.dependsOn.join(', ')}</span>
                    ) : (
                      <span>sin dependencias internas</span>
                    )}
                  </div>
                </div>
              ))}
            </section>

            <div className="grid gap-6 md:grid-cols-2">
              <section className="rounded-lg border border-slate-800 bg-slate-900/70 p-5 space-y-3">
                <div className="flex items-center gap-2 text-sm font-medium text-slate-200">
                  <Package className="h-4 w-4 text-sky-400" />
                  <h2>Versiones en gradle/libs.versions.toml</h2>
                </div>
                <dl className="divide-y divide-slate-800 text-sm">
                  {TOOLCHAIN_VERSIONS.map(([label, value]) => (
                    <div key={label} className="py-1.5 flex items-center justify-between gap-4">
                      <dt className="text-slate-400">{label}</dt>
                      <dd className="font-mono text-slate-200">{value}</dd>
                    </div>
                  ))}
                </dl>
              </section>

              <section className="space-y-4">
                <div className="rounded-lg border border-slate-800 bg-slate-900/70 p-5 space-y-3">
                  <div className="flex items-center gap-2 text-sm font-medium text-slate-200">
                    <Trash2 className="h-4 w-4 text-rose-400" />
                    <h2>Elementos del servidor eliminados</h2>
                  </div>
                  <ul className="space-y-1.5 text-sm text-slate-300">
                    {REMOVED_ITEMS.map((item) => (
                      <li key={item} className="font-mono text-xs text-slate-300">
                        - {item}
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="rounded-lg border border-slate-800 bg-slate-900/70 p-5 space-y-3">
                  <div className="flex items-center gap-2 text-sm font-medium text-slate-200">
                    <FolderTree className="h-4 w-4 text-amber-400" />
                    <h2>Archivos conservados en raíz</h2>
                  </div>
                  <p className="text-xs text-slate-300 leading-relaxed">
                    <code className="text-emerald-300">agent-android/</code>,{' '}
                    <code className="text-emerald-300">LICENSE</code> y{' '}
                    <code className="text-emerald-300">NOTICE</code> (copiados al APK por{' '}
                    <code className="text-slate-200">LicenceAssets</code>).
                  </p>
                </div>
              </section>
            </div>

            <section className="rounded-lg border border-slate-800 bg-slate-900/70 p-5 space-y-3">
              <div className="flex items-center gap-2 text-sm font-medium text-slate-200">
                <Terminal className="h-4 w-4 text-emerald-400" />
                <h2>Compilación local de la APK</h2>
              </div>
              <pre className="rounded bg-slate-950 border border-slate-800 p-3 text-xs text-emerald-300 overflow-x-auto">
{`cd agent-android
./gradlew assembleDebug
# Salida: agent-android/app/build/outputs/apk/debug/app-debug.apk`}
              </pre>
            </section>

            <section className="rounded-lg border border-amber-500/30 bg-amber-950/20 p-4 flex gap-3">
              <AlertTriangle className="h-5 w-5 text-amber-400 shrink-0 mt-0.5" />
              <div className="text-sm text-amber-100/90 space-y-1">
                <p className="font-medium text-amber-200">
                  Referencias externas previas ausentes en el import original
                </p>
                <p className="text-xs text-amber-100/80 leading-relaxed">
                  Los scripts Gradle aún referencian{' '}
                  <code>../docs/licenses/allowed.txt</code> (en <code>app/build.gradle.kts</code>) y{' '}
                  <code>../proto/vectors/kiosk-scrim.json</code>,{' '}
                  <code>server-addresses.json</code>, <code>wake-signal.json</code> (solo inputs de
                  tests unitarios).
                </p>
              </div>
            </section>
          </div>
        )}
      </div>
    </div>
  );
}
