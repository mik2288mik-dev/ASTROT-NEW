import React, { useRef, useState } from 'react';
import { CosmicSheet } from './lumia-ui/CosmicSheet';
import { startAndroidUpdate } from '../services/androidUpdates';
import { resolveDistributionChannel } from '../lib/distributionChannel';
import { getUiLanguage } from '../lib/i18n';

export function AndroidUpdatePrompt({ open, required, versionName, onClose }: {
  open: boolean;
  required: boolean;
  versionName?: string | null;
  onClose(): void;
}) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(false);
  const running = useRef(false);
  const lang = getUiLanguage();
  const isGooglePlay = resolveDistributionChannel() === 'google_play';
  const storeName = isGooglePlay ? 'Google Play' : 'RuStore';
  const ver = versionName ? ` ${versionName}` : '';
  const tr = (ru: string, en: string, es: string) => (lang === 'en' ? en : lang === 'es' ? es : ru);

  const update = async () => {
    if (running.current) return;
    running.current = true;
    setBusy(true);
    setError(false);
    try { if (await startAndroidUpdate() === 'cancelled' || !required) onClose(); }
    catch { setError(true); }
    finally { running.current = false; setBusy(false); }
  };
  return (
    <CosmicSheet
      open={open}
      title={required
        ? tr('Нужно обновить приложение', 'Update required', 'Actualización necesaria')
        : tr('Доступна новая версия NEBO', 'A new version of NEBO is available', 'Hay una nueva versión de NEBO')}
      closeLabel={required ? tr('Отмена', 'Cancel', 'Cancelar') : tr('Позже', 'Later', 'Más tarde')}
      closeButtonText={required ? tr('Отмена', 'Cancel', 'Cancelar') : tr('Позже', 'Later', 'Más tarde')}
      onClose={onClose}
      footer={
        <button type="button" className="forecast-bottom-sheet-primary" disabled={busy} onClick={() => void update()}>
          {busy
            ? tr('Открываем обновление…', 'Opening update…', 'Abriendo actualización…')
            : tr('Обновить', 'Update', 'Actualizar')}
        </button>
      }
    >
      {required ? (
        <p>
          {tr(
            `Доступна новая версия NEBO${ver}. Обнови приложение, чтобы пользоваться всеми разделами. Пока можно остаться на главной.`,
            `A new version of NEBO${ver} is available. Update the app to use all sections. For now, you can stay on the Home screen.`,
            `Hay una nueva versión de NEBO${ver}. Actualiza la app para usar todas las secciones. Mientras tanto, puedes quedarte en Inicio.`,
          )}
        </p>
      ) : (
        <p>
          {tr(
            `В ${storeName} вышла новая версия NEBO${ver}. Обнови приложение, чтобы получить исправления и новинки.`,
            `A new version of NEBO${ver} is out on ${storeName}. Update the app to get fixes and new features.`,
            `Hay una nueva versión de NEBO${ver} en ${storeName}. Actualiza la app para recibir mejoras y novedades.`,
          )}
        </p>
      )}
      {error ? (
        <p role="alert">
          {tr(
            `Не удалось открыть обновление. Попробуй ещё раз или открой NEBO в ${storeName}.`,
            `Could not open the update. Try again or open NEBO in ${storeName}.`,
            `No se pudo abrir la actualización. Inténtalo de nuevo o abre NEBO en ${storeName}.`,
          )}
        </p>
      ) : null}
    </CosmicSheet>
  );
}
