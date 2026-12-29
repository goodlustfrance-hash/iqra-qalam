import type { Lang } from '@/lib/i18n/translations'
import type { useDailyProgress } from '@/lib/useDailyProgress'

const messages = {
  fr: { local: 'Sur cet appareil', waiting: 'Synchronisation…', synced: 'Synchronisé avec ton compte', offline: 'Synchronisation en attente', reset: 'Remise à zéro à minuit, heure locale' },
  en: { local: 'On this device', waiting: 'Syncing…', synced: 'Synced with your account', offline: 'Sync pending', reset: 'Resets at local midnight' },
  es: { local: 'En este dispositivo', waiting: 'Sincronizando…', synced: 'Sincronizado con tu cuenta', offline: 'Sincronización pendiente', reset: 'Reinicio a medianoche local' },
  id: { local: 'Di perangkat ini', waiting: 'Menyinkronkan…', synced: 'Tersinkron dengan akun Anda', offline: 'Menunggu sinkronisasi', reset: 'Diatur ulang pada tengah malam waktu setempat' },
  zh: { local: '仅此设备', waiting: '正在同步…', synced: '已同步至账号', offline: '等待同步', reset: '当地时间午夜重置' },
}

export function ProgressStatus({ lang = 'fr', status }: { lang?: Lang, status: ReturnType<typeof useDailyProgress>['syncStatus'] }) {
  const text = messages[lang]
  return <p className="mt-1 text-xs">{text[status]} · {text.reset}</p>
}
