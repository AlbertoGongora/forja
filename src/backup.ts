// Copia automática en un archivo del móvil (Android + Chrome/Edge/Samsung Internet).
// El usuario elige UNA vez la carpeta; la app crea "forja-copia.json" dentro
// y lo sobrescribe tras cada cambio. Siempre un solo archivo, siempre actualizado.
import { db, exportAll } from './db'

export const BACKUP_NAME = 'forja-copia.json'
export type BackupStatus = 'unsupported' | 'none' | 'ok' | 'needs-permission' | 'error'

const w = window as any

export function backupSupported() {
  let top = true
  try { top = window.self === window.top } catch { top = false }
  return top && ('showDirectoryPicker' in w || 'showSaveFilePicker' in w)
}

async function getHandle(): Promise<any | null> {
  return (await db.meta.get('backupHandle'))?.value ?? null
}

export async function backupInfo(): Promise<{ status: BackupStatus; last?: string; folder?: string }> {
  const last = (await db.meta.get('lastBackup'))?.value as string | undefined
  const folder = (await db.meta.get('backupFolder'))?.value as string | undefined
  if (!backupSupported()) return { status: 'unsupported', last }
  const h = await getHandle()
  if (!h) return { status: 'none', last }
  try {
    const perm = await h.queryPermission({ mode: 'readwrite' })
    return { status: perm === 'granted' ? 'ok' : 'needs-permission', last, folder }
  } catch {
    return { status: 'error', last, folder }
  }
}

// Pregunta solo la carpeta y crea el archivo dentro
export async function linkBackupFolder(): Promise<boolean> {
  let file: any
  let folder = ''
  if ('showDirectoryPicker' in w) {
    const dir = await w.showDirectoryPicker({ id: 'forja', mode: 'readwrite', startIn: 'documents' })
    folder = dir.name
    file = await dir.getFileHandle(BACKUP_NAME, { create: true })
  } else {
    // Respaldo: diálogo de guardar con el nombre ya puesto
    file = await w.showSaveFilePicker({ suggestedName: BACKUP_NAME, startIn: 'documents', types: [{ description: 'Copia de Forja', accept: { 'application/json': ['.json'] } }] })
  }
  await db.meta.put({ key: 'backupHandle', value: file })
  await db.meta.put({ key: 'backupFolder', value: folder })
  return writeBackup(true)
}

// Requiere un toque del usuario (Chrome lo exige para renovar permisos)
export async function reconnectBackup(): Promise<boolean> {
  const h = await getHandle()
  if (!h) return false
  const perm = await h.requestPermission({ mode: 'readwrite' })
  if (perm !== 'granted') return false
  return writeBackup(true)
}

export async function writeBackup(force = false): Promise<boolean> {
  const h = await getHandle()
  if (!h) return false
  try {
    if (!force && (await h.queryPermission({ mode: 'readwrite' })) !== 'granted') return false
    const data = JSON.stringify(await exportAll())
    const ws = await h.createWritable()
    await ws.write(data)
    await ws.close()
    await db.meta.put({ key: 'lastBackup', value: new Date().toISOString() })
    return true
  } catch {
    return false
  }
}

export async function readBackupFile(): Promise<any | null> {
  const h = await getHandle()
  if (!h) return null
  const f = await h.getFile()
  return JSON.parse(await f.text())
}

export async function unlinkBackup() {
  await db.meta.delete('backupHandle')
  await db.meta.delete('backupFolder')
}

export async function markExported() {
  await db.meta.put({ key: 'lastBackup', value: new Date().toISOString() })
}

// Pide al navegador que no borre los datos por falta de espacio
export async function requestPersistence() {
  try { if (navigator.storage?.persist && !(await navigator.storage.persisted())) await navigator.storage.persist() } catch {}
}
