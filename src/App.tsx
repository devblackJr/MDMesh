import { AlertTriangle, FolderTree, Layers, Package, Terminal, Trash2 } from 'lucide-react';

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
    namespace: 'com.mdmesh.agent',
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
    namespace: 'com.mdmesh.core',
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
    namespace: 'com.mdmesh.policy',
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
    namespace: 'com.mdmesh.kiosk',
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
    namespace: 'com.mdmesh.devicepolicy',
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
    namespace: 'com.mdmesh.remote',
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
    namespace: 'com.mdmesh.oem',
    mainFiles: 3,
    testFiles: 0,
    resFiles: 0,
    description: 'Adaptadores OEM: OemAdapter, GenericOemAdapter y KnoxAdapter (sin dependencia Knox).',
    dependsOn: [':proto'],
  },
  {
    name: ':proto',
    type: 'kotlin-jvm',
    namespace: 'com.mdmesh.proto',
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

export default function App() {
  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <div className="mx-auto max-w-5xl px-6 py-10 space-y-8">
        <header className="border-b border-slate-800 pb-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-medium uppercase tracking-wider text-emerald-400">
              agent-android/
            </p>
            <h1 className="mt-1 text-3xl font-semibold tracking-tight text-white">
              MDMesh — Proyecto Kotlin APK
            </h1>
            <p className="mt-2 text-sm text-slate-400 max-w-2xl">
              El lado servidor fue eliminado. Este repositorio conserva únicamente el proyecto Android
              Kotlin, los 8 módulos Gradle usados por la APK y los archivos LICENSE / NOTICE requeridos
              por la tarea LicenceAssets.
            </p>
          </div>
          <div className="flex gap-4 text-right text-xs text-slate-400 shrink-0">
            <div>
              <div className="text-xl font-semibold text-white">{MODULES.length}</div>
              <div>módulos</div>
            </div>
            <div>
              <div className="text-xl font-semibold text-white">{TOTAL_MAIN}</div>
              <div>archivos main</div>
            </div>
            <div>
              <div className="text-xl font-semibold text-white">{TOTAL_TEST}</div>
              <div>archivos test</div>
            </div>
          </div>
        </header>

        <section className="space-y-4">
          <div className="flex items-center gap-2 text-sm font-medium text-slate-200">
            <Layers className="h-4 w-4 text-emerald-400" />
            <h2>Módulos conservados en agent-android/</h2>
          </div>
          <div className="grid gap-4 md:grid-cols-2">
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
          </div>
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
          <p className="text-sm text-slate-400">
            Este entorno web no incluye JDK 17 ni Android SDK, por lo que la APK se compila en local
            o CI dentro de <code className="text-slate-200">agent-android/</code>:
          </p>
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
              <code>server-addresses.json</code>, <code>wake-signal.json</code> (solo inputs de tests
              unitarios). Ninguno estaba presente en el repositorio importado; si compilas en local,
              agrega <code>docs/licenses/allowed.txt</code> o ajusta el bloque{' '}
              <code>licensee</code>.
            </p>
          </div>
        </section>
      </div>
    </div>
  );
}
