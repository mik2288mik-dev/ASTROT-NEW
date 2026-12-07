import React, { useCallback, useEffect, useState } from 'react';
import { Calendar, ChevronLeft, ChevronRight, Eye, EyeOff, MessageSquare, Pencil, Plus, RefreshCw, Trash2, Upload } from 'lucide-react';
import { adminFetch } from '../../../services/admin2Service';

interface AdminFeedComment {
  id: number;
  postId: string;
  authorName: string;
  body: string;
  createdAt: string;
}

interface AdminFeedItem {
  id: string;
  baseId: string;
  source: 'auto' | 'custom' | 'override';
  hidden: boolean;
  dateKey: string;
  timeMsk: string;
  category: string;
  title: string;
  body: string;
  imageUrl: string | null;
  emoji: string | null;
  pushHighlight: boolean;
  views: number;
  commentsCount: number;
  comments: AdminFeedComment[];
}

const CATEGORIES = [
  'Редакция',
  'Луна и небо',
  'Астрофакт',
  'Зодиак',
  'Отношения',
  'Уют',
  'Любопытное',
  'Приметы',
  'Праздник дня',
  'Традиции',
  'Космос',
  'Нумерология',
];

function mskTodayKey(): string {
  return new Date(Date.now() + 3 * 3_600_000).toISOString().slice(0, 10);
}

function shiftDateKey(dateKey: string, delta: number): string {
  const dt = new Date(`${dateKey}T12:00:00Z`);
  dt.setUTCDate(dt.getUTCDate() + delta);
  return dt.toISOString().slice(0, 10);
}

function compressImageFile(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Не удалось прочитать файл'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Не удалось декодировать картинку'));
      img.onload = () => {
        const maxW = 960;
        const scale = img.width > maxW ? maxW / img.width : 1;
        const w = Math.max(1, Math.round(img.width * scale));
        const h = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        if (!ctx) return reject(new Error('Canvas недоступен'));
        ctx.drawImage(img, 0, 0, w, h);
        resolve(canvas.toDataURL('image/webp', 0.82));
      };
      img.src = String(reader.result || '');
    };
    reader.readAsDataURL(file);
  });
}

export function FeedSection({ canEdit }: { canEdit: boolean }) {
  const [dateKey, setDateKey] = useState<string>(mskTodayKey);
  const [items, setItems] = useState<AdminFeedItem[]>([]);
  const [gallery, setGallery] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [openComments, setOpenComments] = useState<Record<string, boolean>>({});

  // Composer / Editor state
  const [editorOpen, setEditorOpen] = useState(false);
  const [editingPostId, setEditingPostId] = useState<string | null>(null);
  const [overridesId, setOverridesId] = useState<string | null>(null);
  const [formDate, setFormDate] = useState<string>(mskTodayKey);
  const [formTime, setFormTime] = useState<string>('12:00');
  const [formCat, setFormCat] = useState<string>('Редакция');
  const [formTitle, setFormTitle] = useState<string>('');
  const [formBody, setFormBody] = useState<string>('');
  const [formImg, setFormImg] = useState<string>('');
  const [formPush, setFormPush] = useState<boolean>(false);
  const [showGallery, setShowGallery] = useState<boolean>(false);
  const [saving, setSaving] = useState<boolean>(false);

  const loadDay = useCallback(async (targetDate: string) => {
    setLoading(true);
    setError('');
    try {
      const data = await adminFetch<{ dateKey: string; items: AdminFeedItem[]; gallery: string[] }>(
        `/api/admin/v2/feed?date=${encodeURIComponent(targetDate)}`,
      );
      setItems(data.items || []);
      if (Array.isArray(data.gallery) && data.gallery.length) setGallery(data.gallery);
    } catch (err: any) {
      setError(err?.message || 'Не удалось загрузить ленту');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadDay(dateKey);
  }, [dateKey, loadDay]);

  const openNewPost = () => {
    setEditingPostId(null);
    setOverridesId(null);
    setFormDate(dateKey);
    const mskNow = new Date(Date.now() + 3 * 3_600_000).toISOString().slice(11, 16);
    setFormTime(dateKey === mskTodayKey() ? mskNow : '12:00');
    setFormCat('Редакция');
    setFormTitle('');
    setFormBody('');
    setFormImg('');
    setFormPush(false);
    setShowGallery(false);
    setEditorOpen(true);
  };

  const openEditPost = (item: AdminFeedItem) => {
    if (item.source === 'custom') {
      setEditingPostId(item.id);
      setOverridesId(null);
    } else {
      setEditingPostId(null);
      setOverridesId(item.id);
    }
    setFormDate(item.dateKey);
    setFormTime(item.timeMsk || '12:00');
    setFormCat(item.category || 'Редакция');
    setFormTitle(item.title);
    setFormBody(item.body);
    setFormImg(item.imageUrl || '');
    setFormPush(Boolean(item.pushHighlight));
    setShowGallery(false);
    setEditorOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formTitle.trim() || !formBody.trim()) {
      setError('Заполни заголовок и текст новости');
      return;
    }
    setSaving(true);
    setError('');
    setNotice('');
    try {
      await adminFetch('/api/admin/v2/feed', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          postId: editingPostId,
          overridesId,
          dateKey: formDate,
          timeMsk: formTime,
          category: formCat,
          title: formTitle.trim(),
          body: formBody.trim(),
          imageUrl: formImg.trim() || null,
          hidden: false,
          pushHighlight: formPush,
        }),
      });
      setEditorOpen(false);
      setNotice('Новость сохранена и сразу появится в ленте NEBO');
      if (formDate !== dateKey) setDateKey(formDate);
      else await loadDay(dateKey);
    } catch (err: any) {
      setError(err?.message || 'Ошибка сохранения');
    } finally {
      setSaving(false);
    }
  };

  const toggleHide = async (item: AdminFeedItem) => {
    setError('');
    try {
      await adminFetch('/api/admin/v2/feed', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          postId: item.source === 'custom' ? item.id : null,
          overridesId: item.source === 'custom' ? null : item.id,
          dateKey: item.dateKey,
          timeMsk: item.timeMsk,
          category: item.category,
          title: item.title,
          body: item.body,
          imageUrl: item.imageUrl,
          hidden: !item.hidden,
          pushHighlight: item.pushHighlight,
        }),
      });
      setNotice(item.hidden ? 'Пост снова показан в ленте' : 'Пост скрыт из ленты');
      await loadDay(dateKey);
    } catch (err: any) {
      setError(err?.message || 'Не удалось обновить статус поста');
    }
  };

  const removeCustomOrReset = async (item: AdminFeedItem) => {
    setError('');
    try {
      await adminFetch(`/api/admin/v2/feed?postId=${encodeURIComponent(item.id)}`, { method: 'DELETE' });
      setNotice(item.source === 'custom' ? 'Свой пост удалён' : 'Авто-пост возвращён к оригиналу');
      await loadDay(dateKey);
    } catch (err: any) {
      setError(err?.message || 'Не удалось удалить пост');
    }
  };

  const removeComment = async (commentId: number) => {
    setError('');
    try {
      await adminFetch(`/api/admin/v2/feed?commentId=${commentId}`, { method: 'DELETE' });
      setNotice('Комментарий удалён');
      await loadDay(dateKey);
    } catch (err: any) {
      setError(err?.message || 'Не удалось удалить комментарий');
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await compressImageFile(file);
      setFormImg(dataUrl);
    } catch (err: any) {
      setError(err?.message || 'Ошибка загрузки картинки');
    }
  };

  const totalViews = items.reduce((sum, x) => sum + x.views, 0);
  const totalComments = items.reduce((sum, x) => sum + x.commentsCount, 0);
  const visibleCount = items.filter((x) => !x.hidden).length;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      {/* Top date picker & action bar */}
      <div className="adm-card" style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 12, padding: 14 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
          <button type="button" className="adm-btn" onClick={() => setDateKey((d) => shiftDateKey(d, -1))} title="Предыдущий день">
            <ChevronLeft size={16} />
          </button>
          <label style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontWeight: 600 }}>
            <Calendar size={16} />
            <input
              type="date"
              value={dateKey}
              onChange={(e) => e.target.value && setDateKey(e.target.value)}
              style={{ padding: '6px 10px', borderRadius: 8, border: '1px solid var(--adm-border, #d8dde8)', fontSize: 14 }}
            />
          </label>
          <button type="button" className="adm-btn" onClick={() => setDateKey((d) => shiftDateKey(d, 1))} title="Следующий день">
            <ChevronRight size={16} />
          </button>
          <button type="button" className="adm-btn" onClick={() => setDateKey(mskTodayKey())}>Сегодня</button>
          <button type="button" className="adm-btn" onClick={() => void loadDay(dateKey)} disabled={loading}>
            <RefreshCw size={15} />
          </button>
        </div>

        {canEdit ? (
          <button type="button" className="adm-btn adm-btn--primary" onClick={openNewPost} style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
            <Plus size={16} /> Написать новость
          </button>
        ) : null}
      </div>

      {/* Day telemetry summary */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: 12 }}>
        <div className="adm-card" style={{ padding: 14 }}>
          <div style={{ fontSize: 12, opacity: 0.7 }}>Постов на {dateKey}</div>
          <div style={{ fontSize: 24, fontWeight: 700, marginTop: 4 }}>{visibleCount} <span style={{ fontSize: 13, fontWeight: 400, opacity: 0.65 }}>/ {items.length}</span></div>
        </div>
        <div className="adm-card" style={{ padding: 14 }}>
          <div style={{ fontSize: 12, opacity: 0.7 }}>Просмотры за этот день</div>
          <div style={{ fontSize: 24, fontWeight: 700, marginTop: 4 }}>{totalViews}</div>
        </div>
        <div className="adm-card" style={{ padding: 14 }}>
          <div style={{ fontSize: 12, opacity: 0.7 }}>Комментарии</div>
          <div style={{ fontSize: 24, fontWeight: 700, marginTop: 4 }}>{totalComments}</div>
        </div>
      </div>

      {error ? <div className="adm-card" style={{ padding: 12, borderColor: '#dc2626', color: '#dc2626' }}>{error}</div> : null}
      {notice ? <div className="adm-card" style={{ padding: 12, borderColor: '#16a34a', color: '#15803d' }}>{notice}</div> : null}

      {/* Create / Edit Post form */}
      {editorOpen ? (
        <form className="adm-card" onSubmit={handleSave} style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <strong style={{ fontSize: 16 }}>{overridesId ? 'Редактировать авто-пост' : editingPostId ? 'Редактировать свой пост' : 'Новая новость в ленту NEBO'}</strong>
            <button type="button" className="adm-btn" onClick={() => setEditorOpen(false)}>Закрыть</button>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: 10 }}>
            <label style={{ display: 'flex', flexDirection: 'column', gap: 4, fontSize: 13 }}>
              Дата выхода
              <input type="date" value={formDate} onChange={(e) => setFormDate(e.target.value)} required style={{ padding: '7px 10px', borderRadius: 8, border: '1px solid var(--adm-border, #d8dde8)' }} />
            </label>
            <label style={{ display: 'flex', flexDirection: 'column', gap: 4, fontSize: 13 }}>
              Время (МСК)
              <input type="time" value={formTime} onChange={(e) => setFormTime(e.target.value)} required style={{ padding: '7px 10px', borderRadius: 8, border: '1px solid var(--adm-border, #d8dde8)' }} />
            </label>
            <label style={{ display: 'flex', flexDirection: 'column', gap: 4, fontSize: 13 }}>
              Рубрика
              <select value={formCat} onChange={(e) => setFormCat(e.target.value)} style={{ padding: '7px 10px', borderRadius: 8, border: '1px solid var(--adm-border, #d8dde8)' }}>
                {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
            </label>
          </div>
          <label style={{ display: 'flex', flexDirection: 'column', gap: 4, fontSize: 13 }}>
            Заголовок
            <input type="text" value={formTitle} onChange={(e) => setFormTitle(e.target.value)} placeholder="Например: Почему кошки всегда садятся туда, где тебе хорошо" required style={{ padding: '8px 10px', borderRadius: 8, border: '1px solid var(--adm-border, #d8dde8)' }} />
          </label>
          <label style={{ display: 'flex', flexDirection: 'column', gap: 4, fontSize: 13 }}>
            Текст новости (пустая строка делит превью и «Читать дальше» как в Telegram)
            <textarea rows={5} value={formBody} onChange={(e) => setFormBody(e.target.value)} placeholder="Первый абзац виден сразу, второй откроется по тапу..." required style={{ padding: '8px 10px', borderRadius: 8, border: '1px solid var(--adm-border, #d8dde8)', resize: 'vertical' }} />
          </label>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
              <input type="text" value={formImg} onChange={(e) => setFormImg(e.target.value)} placeholder="Ссылка на картинку (/assets/nebo-feed/...) или загрузи файл" style={{ flex: 1, minWidth: 220, padding: '7px 10px', borderRadius: 8, border: '1px solid var(--adm-border, #d8dde8)' }} />
              <label className="adm-btn" style={{ display: 'inline-flex', alignItems: 'center', gap: 6, cursor: 'pointer' }}>
                <Upload size={15} /> Загрузить картинку
                <input type="file" accept="image/*" onChange={handleFileUpload} style={{ display: 'none' }} />
              </label>
              <button type="button" className="adm-btn" onClick={() => setShowGallery((v) => !v)}>
                {showGallery ? 'Скрыть галерею' : 'Выбрать из NEBO'}
              </button>
              {formImg ? <button type="button" className="adm-btn" onClick={() => setFormImg('')}>Убрать картинку</button> : null}
            </div>
            {formImg ? (
              <img src={formImg} alt="Превью" style={{ maxHeight: 160, width: 'fit-content', borderRadius: 12, objectFit: 'cover' }} />
            ) : null}
            {showGallery && gallery.length ? (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(76px, 1fr))', gap: 6, maxHeight: 200, overflowY: 'auto', padding: 6, borderRadius: 10, border: '1px solid var(--adm-border, #d8dde8)' }}>
                {gallery.map((url) => (
                  <button key={url} type="button" onClick={() => { setFormImg(url); setShowGallery(false); }} style={{ padding: 0, border: formImg === url ? '2px solid #2563eb' : '1px solid transparent', borderRadius: 8, overflow: 'hidden', cursor: 'pointer' }}>
                    <img src={url} alt="" style={{ width: '100%', height: 58, objectFit: 'cover', display: 'block' }} loading="lazy" />
                  </button>
                ))}
              </div>
            ) : null}
          </div>
          <label style={{ display: 'inline-flex', alignItems: 'center', gap: 8, fontSize: 13 }}>
            <input type="checkbox" checked={formPush} onChange={(e) => setFormPush(e.target.checked)} />
            Пометить как главный повод дня (под общий пуш)
          </label>
          <div style={{ display: 'flex', gap: 10 }}>
            <button type="submit" className="adm-btn adm-btn--primary" disabled={saving}>
              {saving ? 'Сохраняем...' : 'Сохранить и опубликовать в ленту'}
            </button>
            <button type="button" className="adm-btn" onClick={() => setEditorOpen(false)}>Отмена</button>
          </div>
        </form>
      ) : null}

      {/* Posts list for selected date */}
      {loading ? (
        <div className="adm-card" style={{ padding: 20 }}>Загружаем ленту на {dateKey}...</div>
      ) : items.length === 0 ? (
        <div className="adm-card" style={{ padding: 20 }}>На {dateKey} постов пока нет. Нажми «Написать новость», чтобы добавить свой пост.</div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {items.map((item) => (
            <div key={item.id} className="adm-card" style={{ padding: 14, opacity: item.hidden ? 0.55 : 1, display: 'flex', flexDirection: 'column', gap: 10 }}>
              <div style={{ display: 'flex', gap: 12, alignItems: 'flex-start' }}>
                {item.imageUrl ? (
                  <img src={item.imageUrl} alt="" style={{ width: 92, height: 68, borderRadius: 10, objectFit: 'cover', flexShrink: 0 }} />
                ) : null}
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, alignItems: 'center', fontSize: 12, opacity: 0.8 }}>
                    <strong>{item.timeMsk} МСК</strong>
                    <span>· {item.category}</span>
                    <span style={{ padding: '2px 7px', borderRadius: 999, background: item.source === 'custom' ? '#dbeafe' : item.source === 'override' ? '#fef3c7' : '#f1f5f9', color: '#111827' }}>
                      {item.source === 'custom' ? 'Свой пост' : item.source === 'override' ? 'Отредактирован' : 'Авто'}
                    </span>
                    {item.hidden ? <span style={{ padding: '2px 7px', borderRadius: 999, background: '#fee2e2', color: '#991b1b' }}>Скрыт</span> : null}
                    {item.pushHighlight ? <span style={{ padding: '2px 7px', borderRadius: 999, background: '#dcfce7', color: '#166534' }}>Пуш-повод</span> : null}
                  </div>
                  <h3 style={{ margin: '6px 0 4px', fontSize: 16 }}>{item.title}</h3>
                  <p style={{ margin: 0, fontSize: 14, lineHeight: 1.45, whiteSpace: 'pre-line' }}>{item.body}</p>
                </div>
              </div>

              <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 8, paddingTop: 8, borderTop: '1px solid var(--adm-border, #e5e7eb)' }}>
                <div style={{ display: 'flex', gap: 14, fontSize: 13 }}>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}><Eye size={15} /> {item.views} просм.</span>
                  <button type="button" className="adm-btn" style={{ padding: '3px 9px', fontSize: 12 }} onClick={() => setOpenComments((s) => ({ ...s, [item.id]: !s[item.id] }))}>
                    <MessageSquare size={14} style={{ marginRight: 4, verticalAlign: 'middle' }} />
                    Комментарии: {item.commentsCount}
                  </button>
                </div>
                {canEdit ? (
                  <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                    <button type="button" className="adm-btn" onClick={() => openEditPost(item)}><Pencil size={14} /> Править</button>
                    <button type="button" className="adm-btn" onClick={() => void toggleHide(item)}>
                      {item.hidden ? <><Eye size={14} /> Показать</> : <><EyeOff size={14} /> Скрыть</>}
                    </button>
                    {item.source !== 'auto' ? (
                      <button type="button" className="adm-btn" onClick={() => void removeCustomOrReset(item)}>
                        <Trash2 size={14} /> {item.source === 'custom' ? 'Удалить' : 'Сбросить правку'}
                      </button>
                    ) : null}
                  </div>
                ) : null}
              </div>

              {openComments[item.id] ? (
                <div style={{ padding: 10, borderRadius: 10, background: 'rgba(15,23,42,.04)', display: 'flex', flexDirection: 'column', gap: 8 }}>
                  {item.comments.length === 0 ? (
                    <div style={{ fontSize: 13, opacity: 0.7 }}>Комментариев пока нет.</div>
                  ) : item.comments.map((c) => (
                    <div key={c.id} style={{ display: 'flex', justifyContent: 'space-between', gap: 8, fontSize: 13 }}>
                      <div><strong>{c.authorName}:</strong> {c.body}</div>
                      {canEdit ? (
                        <button type="button" className="adm-btn" style={{ padding: '2px 7px', fontSize: 12 }} onClick={() => void removeComment(c.id)}>Удалить</button>
                      ) : null}
                    </div>
                  ))}
                </div>
              ) : null}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
