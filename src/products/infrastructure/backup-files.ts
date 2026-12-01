import * as DocumentPicker from 'expo-document-picker';
import { File, Paths } from 'expo-file-system';
import * as Sharing from 'expo-sharing';

import { toLocalDate } from '../domain/expiry';

/** Writes the backup to the cache and opens Android's share sheet (Drive, email, files...). */
export async function shareBackupFile(content: string): Promise<void> {
  const file = new File(Paths.cache, `miga-copia-${toLocalDate(new Date())}.json`);
  if (file.exists) file.delete();
  file.create();
  await file.write(content);
  await Sharing.shareAsync(file.uri, { mimeType: 'application/json', dialogTitle: 'Guardar copia de Miga' });
}

/** Lets the user pick a backup file. Returns null when the picker is cancelled. */
export async function pickBackupFile(): Promise<string | null> {
  // Any type: Drive and some file managers do not report JSON files as application/json.
  const result = await DocumentPicker.getDocumentAsync({ type: '*/*', copyToCacheDirectory: true });
  if (result.canceled || result.assets.length === 0) return null;
  return new File(result.assets[0].uri).text();
}
