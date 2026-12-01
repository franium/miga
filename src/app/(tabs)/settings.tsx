import Backup from '@expo/material-symbols/backup.xml';
import CheckCircle from '@expo/material-symbols/check_circle.xml';
import ErrorIcon from '@expo/material-symbols/error.xml';
import SettingsBackupRestore from '@expo/material-symbols/settings_backup_restore.xml';
import Share from '@expo/material-symbols/share.xml';
import {
  AlertDialog,
  Box,
  Button,
  Card,
  Column,
  Icon,
  OutlinedButton,
  Row,
  Text,
  TextButton,
} from '@expo/ui/jetpack-compose';
import {
  background,
  clip,
  fillMaxSize,
  fillMaxWidth,
  height,
  padding,
  paddingAll,
  Shapes,
  size,
  verticalScroll,
  weight,
} from '@expo/ui/jetpack-compose/modifiers';
import { useState } from 'react';

import { parseBackup, serializeBackup } from '@/products/backup';
import type { ProductsSnapshot } from '@/products/infrastructure/product-storage';
import { pickBackupFile, shareBackupFile } from '@/products/infrastructure/backup-files';
import { useProducts } from '@/products/products-provider';
import { Screen } from '@/ui/screen';
import { TITLE_FONT, useAppColors } from '@/ui/theme';

type Feedback = { kind: 'success' | 'error'; message: string } | null;

function countProducts(count: number): string {
  return count === 1 ? '1 producto' : `${count} productos`;
}

export default function SettingsScreen() {
  const colors = useAppColors();
  const { products, history, replaceAll } = useProducts();
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState<Feedback>(null);
  const [pendingRestore, setPendingRestore] = useState<ProductsSnapshot | null>(null);

  const exportBackup = async () => {
    setBusy(true);
    setFeedback(null);
    try {
      await shareBackupFile(serializeBackup({ products, history }, new Date()));
    } catch {
      setFeedback({ kind: 'error', message: 'No se pudo crear la copia. Inténtalo de nuevo.' });
    } finally {
      setBusy(false);
    }
  };

  const chooseBackup = async () => {
    setBusy(true);
    setFeedback(null);
    try {
      const text = await pickBackupFile();
      if (text === null) return;
      const result = parseBackup(text);
      if (!result.ok) {
        setFeedback({ kind: 'error', message: 'Ese archivo no es una copia de Miga válida.' });
        return;
      }
      setPendingRestore(result.snapshot);
    } catch {
      setFeedback({ kind: 'error', message: 'No se pudo leer el archivo.' });
    } finally {
      setBusy(false);
    }
  };

  const confirmRestore = () => {
    if (!pendingRestore) return;
    replaceAll(pendingRestore);
    setFeedback({
      kind: 'success',
      message: `Copia restaurada: ${countProducts(pendingRestore.products.length)}.`,
    });
    setPendingRestore(null);
  };

  return (
    <Screen bottomInset={false}>
      <Column modifiers={[fillMaxSize(), verticalScroll()]}>
        <Text
          color={colors.onBackground}
          style={{ typography: 'headlineLarge', fontFamily: TITLE_FONT }}
          modifiers={[padding(20, 16, 20, 12)]}>
          Ajustes
        </Text>

        <Column verticalArrangement={{ spacedBy: 16 }} modifiers={[padding(16, 4, 16, 24)]}>
          <Card colors={{ containerColor: colors.surfaceContainerLow }} modifiers={[fillMaxWidth()]}>
            <Column verticalArrangement={{ spacedBy: 16 }} modifiers={[paddingAll(20)]}>
              <Row verticalAlignment="center" horizontalArrangement={{ spacedBy: 16 }}>
                <Box
                  contentAlignment="center"
                  modifiers={[size(48, 48), clip(Shapes.Circle), background(colors.secondaryContainer)]}>
                  <Icon source={Backup} tint={colors.onSecondaryContainer} />
                </Box>
                <Column modifiers={[weight(1)]}>
                  <Text color={colors.onSurface} style={{ typography: 'titleMedium' }}>
                    Copia de seguridad
                  </Text>
                  <Text color={colors.onSurfaceVariant} style={{ typography: 'bodyMedium' }}>
                    {countProducts(products.length)} abiertos
                  </Text>
                </Column>
              </Row>

              <Text color={colors.onSurfaceVariant} style={{ typography: 'bodyMedium' }}>
                Guarda tus productos en un archivo para recuperarlos si cambias de móvil o reinstalas la app.
                Desde el menú de compartir puedes guardarlo en Google Drive.
              </Text>

              <Button enabled={!busy} onClick={exportBackup} modifiers={[fillMaxWidth(), height(56)]}>
                <Row verticalAlignment="center" horizontalArrangement={{ spacedBy: 8 }}>
                  <Icon source={Share} size={20} />
                  <Text>Exportar copia</Text>
                </Row>
              </Button>
              <OutlinedButton enabled={!busy} onClick={chooseBackup} modifiers={[fillMaxWidth(), height(52)]}>
                <Row verticalAlignment="center" horizontalArrangement={{ spacedBy: 8 }}>
                  <Icon source={SettingsBackupRestore} size={20} />
                  <Text>Restaurar copia</Text>
                </Row>
              </OutlinedButton>

              {feedback && (
                <Row verticalAlignment="center" horizontalArrangement={{ spacedBy: 8 }}>
                  <Icon
                    source={feedback.kind === 'success' ? CheckCircle : ErrorIcon}
                    size={20}
                    tint={feedback.kind === 'success' ? colors.primary : colors.error}
                  />
                  <Text
                    color={feedback.kind === 'success' ? colors.onSurface : colors.error}
                    style={{ typography: 'bodyMedium' }}
                    modifiers={[weight(1)]}>
                    {feedback.message}
                  </Text>
                </Row>
              )}
            </Column>
          </Card>
        </Column>
      </Column>

      {pendingRestore && (
        <AlertDialog onDismissRequest={() => setPendingRestore(null)}>
          <AlertDialog.Icon>
            <Icon source={SettingsBackupRestore} tint={colors.error} />
          </AlertDialog.Icon>
          <AlertDialog.Title>
            <Text style={{ fontFamily: TITLE_FONT }}>¿Restaurar la copia?</Text>
          </AlertDialog.Title>
          <AlertDialog.Text>
            <Text>
              Tus {countProducts(products.length)} actuales se sustituirán por los{' '}
              {countProducts(pendingRestore.products.length)} de la copia. No se puede deshacer.
            </Text>
          </AlertDialog.Text>
          <AlertDialog.DismissButton>
            <TextButton onClick={() => setPendingRestore(null)}>
              <Text>Cancelar</Text>
            </TextButton>
          </AlertDialog.DismissButton>
          <AlertDialog.ConfirmButton>
            <TextButton colors={{ contentColor: colors.error }} onClick={confirmRestore}>
              <Text>Restaurar</Text>
            </TextButton>
          </AlertDialog.ConfirmButton>
        </AlertDialog>
      )}
    </Screen>
  );
}
