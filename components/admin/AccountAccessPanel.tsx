import React, { useState } from 'react';
import { admin2, type AdminMe } from '../../services/admin2Service';
import type { AccountAccess, AccountOrder } from '../../lib/admin/accountAccess';
import type { AccountAction } from '../../lib/admin/accountGrants';
import { ONE_TIME_PRODUCTS, isOneTimeProductId, type OneTimeProductId } from '../../lib/oneTimeProducts';
import { confirmAccountChange, PREMIUM_GIFT_DAYS } from './premiumGift';
import { Card, dateTime, ErrorBox, Loading, useLoad } from './ui';

const names: Record<string, string> = {
  google_play: 'Google Play', rustore: 'RuStore', rustore_sandbox: 'RuStore', yookassa: 'ЮKassa',
  stars: 'Telegram Stars', telegram_stars: 'Telegram Stars', 'users.premium_until': 'Срок из профиля',
  admin_gift: 'Ручная выдача', promo_code: 'Промокод', gift_code: 'Подарочный код',
  premium_month: 'Premium на месяц', premium_quarter: 'Premium на 3 месяца', premium_year: 'Premium на год',
  store_trial: 'пробный период', trial: 'пробный период', grace: 'льготный период', hold: 'приостановлено',
  paid: 'оплачено', refunded: 'возврат', confirmed: 'подтверждено', succeeded: 'оплачено', granted: 'выдано',
  cancelled_active: 'отменено, действует до конца срока', cancelled: 'отменено', canceled: 'отменено',
  active: 'активно', expired: 'завершено', pending: 'ожидает оплаты', gift: 'подарок',
  premium_granted: 'Выдан Premium', premium_revoked: 'Снят ручной Premium', product_granted: 'Выдача товара',
  product_reverted: 'Отмена выдачи', gift_issued: 'Создан подарок', gift_cancelled: 'Подарок отменён', gift_reissued: 'Код заменён',
};
function label(id: string | null) {
  if (!id) return 'Нет названия';
  if (isOneTimeProductId(id)) return ONE_TIME_PRODUCTS[id].title;
  return Object.prototype.hasOwnProperty.call(names, id) ? names[id] : id;
}

function term(until: string | null, now: string) {
  if (!until) return 'Без Premium';
  const days = (+new Date(until) - +new Date(now)) / 86400000;
  return days <= 0 ? 'Срок истёк' : (days < 1 ? 'Меньше суток' : 'Осталось ' + Math.floor(days) + ' дн.') + ' · до ' + dateTime(until, true);
}

function Orders({ rows, test = false }: { rows: AccountOrder[]; test?: boolean }) {
  const counts = new Map<string, number>();
  for (const order of rows) {
    if (order.kind === 'subscription' || !['confirmed','granted','succeeded','paid'].includes(order.status)) continue;
    const product = label(order.product);
    counts.set(product, (counts.get(product) || 0) + 1);
  }
  return <details>
    <summary>{test ? 'Тестовые операции' : 'Подписки и разовые покупки'} · {rows.length}</summary>
    {counts.size > 0 && <p>{Array.from(counts, ([name,n]) => name + ' × ' + n).join(' · ')}</p>}
    {rows.length === 0 ? <p>Записей пока нет.</p> : <>
      <p className="adm-muted">У подписки виден последний статус. Каждое продление отдельно здесь не учитывается.</p>
      <ul className="adm-plain-list">{rows.map(o => <li key={o.ref}>
        <strong>{label(o.product)}</strong> · {label(o.provider)} · {label(o.status)}
        <div><time>{dateTime(o.at, true)}</time> · {o.amount == null ? 'сумма не передана' : o.amount.toLocaleString('ru-RU') + ' ' + (o.currency === 'RUB' ? '₽' : o.currency || '')}</div>
        {o.until && <div>До {dateTime(o.until, true)}{o.renew === null ? '' : o.renew ? ' · автопродление включено' : ' · автопродление выключено'}</div>}
      </li>)}</ul>
    </>}
  </details>;
}

function Balance({ data }: { data: AccountAccess }) {
  const b = data.balance;
  if (!data.availability.products) return <p>Данные о товарах и подарках недоступны.</p>;
  return <dl className="adm-facts">
    <div><dt>Вопросы из пакетов</dt><dd>{b?.question_credits ?? 0}</dd></div>
    <div><dt>Расклады</dt><dd>{b?.spread_credits ?? 0}</dd></div>
    <div><dt>Разборы пары</dt><dd>{b?.person_credits ?? 0}</dd></div>
    <div><dt>Постеры</dt><dd>{b?.poster_credits ?? 0}</dd></div>
    <div><dt>Натальная карта навсегда</dt><dd>{b?.natal_full_at ? dateTime(b.natal_full_at,true) : '—'}</dd></div>
    <div><dt>Год вперёд навсегда</dt><dd>{b?.year_ahead_at ? dateTime(b.year_ahead_at,true) : '—'}</dd></div>
    {([['Астролог', b?.astro_until], ['Сезон вперёд', b?.season_ahead_until], ['Эзотерика', b?.eso_until]] as const).map(([name,end]) =>
      <div key={name}><dt>{name}</dt><dd>{end ? term(end, data.now) : '—'}</dd></div>)}
  </dl>;
}

const products = Object.values(ONE_TIME_PRODUCTS).filter(item => item.grant.kind !== 'thanks');
// A retry after a lost response must use the same key even after reopening the card.
const retryIds = new Map<string,string>();

type PanelProps = { id: string; name: string; me: AdminMe; onChanged: () => void };
export function AccountAccessPanel({ id, name, me, onChanged }: PanelProps) {
  const { data, busy, error, reload } = useLoad(() => admin2.accountAccess(id), [id]);
  const [days, setDays] = useState('30');
  const [product, setProduct] = useState<OneTimeProductId>('questions_3');
  const [count, setCount] = useState('1');
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState('');
  const [code, setCode] = useState('');
  const [note, setNote] = useState('');
  const canEdit = me.permissions.includes('users.edit');
  const canIssue = canEdit && me.permissions.includes('promo.manage') && data?.availability.products;
  const disabled = pending || busy || !!error;
  if (!data && busy) return <Loading text="Загружаю покупки и остатки…" />;
  if (!data || data.id !== id) return <ErrorBox error={error || new Error('Обнови данные аккаунта.')} onRetry={reload} />;
  const item = ONE_TIME_PRODUCTS[product];
  const credit = item.grant.kind === 'credit' ? item.grant : null;
  const quantity = credit ? Number(count) : 1;
  const productTitle = item.title + (quantity > 1 ? ' × ' + quantity : '');
  const active = data.periods.filter(p => p.active && !p.sandbox);
  const tests = data.orders.filter(o => o.sandbox);

  async function change(action: AccountAction, prompt: string) {
    if (disabled) return;
    const key = JSON.stringify([id,action]);
    try {
      const result = await confirmAccountChange(id, () => window.confirm(prompt + '\n' + name + ' · ID ' + id), async () => {
        setPending(true);
        setMessage('Сохраняю…');
        const requestId = retryIds.get(key) || crypto.randomUUID();
        retryIds.set(key,requestId);
        const response = await admin2.changeAccess(id,action,requestId,note.trim());
        retryIds.delete(key);
        setNote('');
        setCode(response.code || '');
        setMessage(response.repeated ? 'Уже выполнено. Повторной выдачи не было.' : 'Изменения сохранены.');
        reload();
        onChanged();
      });
      if (result === 'pending') setMessage('Изменения для этого аккаунта уже сохраняются.');
    } catch (e) {
      setMessage((e instanceof Error ? e.message : 'Ответ не получен.') + ' Проверь историю операций перед повтором.');
      reload();
    } finally {
      setPending(false);
    }
  }

  return <Card className="adm-access" title="Покупки и доступ" hint="Время московское. Тестовые операции указаны отдельно."
    action={<button className="adm-btn adm-btn--ghost" disabled={pending || busy} onClick={reload}>Обновить</button>}>
    {error ? <ErrorBox error={error} onRetry={reload} /> : null}
    <strong>Premium · {term(data.until, data.now)}</strong>
    {active.length > 0 ? <ul className="adm-plain-list">{active.map((p,i) =>
      <li key={i}>{label(p.source)} · {label(p.state)} · до {dateTime(p.until,true)}</li>)}</ul> : data.until && <p>Срок из профиля</p>}
    {canEdit && <label>Причина изменения
      <input className="adm-input" value={note} maxLength={300} disabled={disabled}
        placeholder="Необязательно, останется в журнале" onChange={e => setNote(e.target.value)} />
    </label>}
    {canEdit && <div className="adm-actions">
      <label>Дни <input className="adm-input" type="number" min={1} max={3650} value={days}
        onChange={e => setDays(e.target.value)} disabled={disabled} /></label>
      {PREMIUM_GIFT_DAYS.map(n => <button key={n} className="adm-btn adm-btn--ghost" disabled={disabled}
        onClick={() => setDays(String(n))}>{n} дн.</button>)}
      <button className="adm-btn" disabled={disabled || !Number.isInteger(+days) || +days < 1 || +days > 3650}
        onClick={() => change({ action:'grant', days:+days }, 'Добавить Premium на ' + days + ' дн.?')}>
        {data.until ? 'Продлить Premium' : 'Выдать Premium'}</button>
      {data.manual && <button className="adm-btn adm-btn--ghost" disabled={disabled}
        onClick={() => change({action:'revoke'},'Снять все активные ручные выдачи Premium? Подписки и купленные права сохранятся.')}>Снять ручной Premium</button>}
    </div>}
    <Balance data={data} />
    {canIssue && <div className="adm-actions">
      <select className="adm-select" aria-label="Товар или подарок" value={product} disabled={disabled}
        onChange={e => { if (isOneTimeProductId(e.target.value)) { setProduct(e.target.value); setCount('1'); } }}>
        {products.map(p => <option value={p.id} key={p.id}>{p.title}</option>)}
      </select>
      {credit && <label>Количество <input type="number" className="adm-input" min={1} max={100} disabled={disabled}
        value={count} onChange={e => setCount(e.target.value)} /></label>}
      <button className="adm-btn" disabled={disabled || !Number.isInteger(quantity) || quantity < 1 || quantity > 100}
        onClick={() => change({action:'grantProduct',product,quantity}, 'Выдать бесплатно «' + productTitle + '»?')}>
        {item.grant.kind === 'gift_code' ? 'Создать подарок' : 'Выдать товар'}</button>
    </div>}
    {message && <p role="status">{message}</p>}
    {code && <p>Новый код подарка <code>{code}</code> · Скопируй его сейчас. В истории видны только последние знаки.</p>}
    {!data.availability.store && <p>Записи магазинов недоступны.</p>}
    <Orders rows={data.orders.filter(o => !o.sandbox)} />
    {tests.length > 0 && <Orders rows={tests} test />}
    <details>
      <summary>Все периоды Premium · {data.periods.length}</summary>
      <ul className="adm-plain-list">{data.periods.map((p,i) => <li key={i}>
        {p.sandbox && 'Тест · '}{label(p.source)} · {label(p.state)}{p.days && ' · ' + p.days + ' дн.'}
        <div>{dateTime(p.starts,true)} — {dateTime(p.until,true)} · {p.active ? 'действует' : 'завершён'}</div>
      </li>)}</ul>
    </details>
    {data.availability.products && <details>
      <summary>Подарочные коды · {data.gifts.length}</summary>
      <ul className="adm-plain-list">{data.gifts.map((g,i) => <li key={i}>
        <strong>•••• {g.tail}</strong> · {g.sandbox && 'тест · '}{g.manual ? 'ручная выдача' : 'покупка'} · {g.days} дн.
        <div>{g.incoming ? 'Отправитель' : 'Получатель'} {g.otherId ? (g.otherName || '') + ' · ID ' + g.otherId : g.used ? 'скрыт' : 'ещё не определён'}</div>
        <div>Создан {dateTime(g.issued,true)} · {g.used ? 'активирован ' + dateTime(g.used,true) : 'не активирован'}</div>
        {canIssue && !g.used && g.manualId && !g.sandbox && <div className="adm-actions">
          <button className="adm-btn adm-btn--ghost" disabled={disabled} onClick={() => change(
            {action:'reissueGift', giftId:g.manualId!, tail:g.tail},'Заменить код •••• ' + g.tail + '? Старый код перестанет действовать.')}>Заменить код</button>
          <button className="adm-btn adm-btn--ghost" disabled={disabled} onClick={() => change(
            {action:'cancelGift', giftId:g.manualId!, tail:g.tail},'Отменить неиспользованный ручной подарок •••• ' + g.tail + '?')}>Отменить подарок</button>
        </div>}
      </li>)}</ul>
    </details>}
    <details>
      <summary>История ручных операций · {data.actions.length}</summary>
      <ul className="adm-plain-list">{data.actions.map(a => <li key={a.id}>
        <time>{dateTime(a.at,true)}</time> {label(a.action)}{a.product && ' · ' + label(a.product)}
        {a.quantity && a.quantity > 1 ? ' × ' + a.quantity : ''}{a.days ? ' · ' + a.days + ' дн.' : ''}
        {a.oldTail && ' · •••• ' + a.oldTail}{a.tail && ' · •••• ' + a.tail}
        {a.until && <span> · до {dateTime(a.until,true)}</span>}
        {a.actorId && <div className="adm-muted">{a.actorName || 'Администратор'} · {a.actorRole} · ID {a.actorId}</div>}
        {a.note && <div>{a.note}</div>}
        {canIssue && a.reversible && <div><button className="adm-btn adm-btn--ghost" disabled={disabled}
          onClick={() => change({action:'undoProduct',grantId:a.id},'Отменить выдачу «' + label(a.product) + '» от ' + dateTime(a.at,true) + '?')}>Отменить выдачу</button></div>}
      </li>)}</ul>
    </details>
  </Card>;
}
