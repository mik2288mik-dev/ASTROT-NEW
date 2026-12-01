import React from 'react';
import { X } from 'lucide-react';

/** «Нет соединения» (canvas PopOffline): the saved day stays, the new one comes by itself. */
export function OfflineNotice({ onClose }: { onClose: () => void }) {
  return (
    <div className="nebo-sheet-scrim" role="presentation" onClick={onClose}>
      <div className="nebo-soft-pop" role="dialog" aria-modal="true" aria-label="Нет соединения" onClick={(event) => event.stopPropagation()}>
        <button type="button" className="nebo-day-pop-close" onClick={onClose} aria-label="Закрыть"><X size={18} aria-hidden /></button>
        <img src="/assets/nebo-icons/globe.svg" alt="" width={80} height={80} />
        <h2>Нет соединения</h2>
        <p>Показываем то, что уже сохранено. Новое подтянется само, когда появится сеть. Если включён VPN, попробуй выключить его: с ним NEBO иногда не загружается.</p>
        <button type="button" className="nebo-period-cta" onClick={onClose}>Понятно</button>
      </div>
    </div>
  );
}
