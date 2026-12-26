import React, { useState } from 'react';
import { ArrowDown, ChevronDown, ChevronUp } from 'lucide-react';
import type { DropoffPerson } from '../../../lib/admin/analyticsStudio';
import { ago, fmt } from '../ui';

export type ConnectedFunnelStep = {
  key: string;
  label: string;
  hint: string;
  count: number;
  dropoffPeople?: DropoffPerson[];
  dropoffLabel?: string;
};

/**
 * Clean horizontal connected funnel flow (works identically crisp on narrow screens & wide desktops).
 * Replaces awkward vertical bricks and lets you click drop-offs to inspect real users.
 */
export function ConnectedFunnel({
  steps,
  registrationCallout,
  onOpenPerson,
}: {
  steps: ConnectedFunnelStep[];
  registrationCallout?: string;
  onOpenPerson?: (id: string) => void;
}) {
  const [openDropKey, setOpenDropKey] = useState<string | null>(null);

  if (!steps.length || !steps.some((s) => s.count > 0)) {
    return <p className="adm-muted">За этот период событий воронки пока нет.</p>;
  }

  const base = Math.max(1, steps[0]?.count || 1);

  return (
    <div className="adm-cfunnel">
      {registrationCallout ? (
        <div className="adm-cfunnel-note">{registrationCallout}</div>
      ) : null}

      {steps.map((step, idx) => {
        const sharePct = Math.min(100, Math.round((step.count * 1000) / base) / 10);
        const next = steps[idx + 1];
        const lostCount = next ? Math.max(0, step.count - next.count) : 0;
        const passPct = next && step.count > 0 ? Math.min(100, Math.round((next.count * 1000) / step.count) / 10) : null;
        const dropPeople = next?.dropoffPeople || [];
        const dropKey = next ? `${step.key}->${next.key}` : '';
        const isOpen = openDropKey === dropKey;

        return (
          <React.Fragment key={step.key}>
            <div className="adm-cfunnel-row">
              <div className="adm-cfunnel-head">
                <div className="adm-cfunnel-left">
                  <span className="adm-funnel-v2-num">{idx + 1}</span>
                  <div>
                    <strong>{step.label}</strong>
                    <small>{step.hint}</small>
                  </div>
                </div>
                <div className="adm-cfunnel-right">
                  <span className="adm-funnel-v2-count">{fmt(step.count)}</span>
                  <span className="adm-funnel-v2-share">
                    {sharePct % 1 === 0 ? `${sharePct.toFixed(0)}%` : `${sharePct.toFixed(1)}%`}
                  </span>
                </div>
              </div>
              <div className="adm-cfunnel-track" aria-hidden="true">
                <span style={{ width: step.count > 0 ? `${Math.max(2, sharePct)}%` : '0%' }} />
              </div>
            </div>

            {next ? (
              <div className="adm-cfunnel-connector">
                <div className="adm-cfunnel-connector-line">
                  <ArrowDown size={13} aria-hidden="true" />
                  <span>
                    Дошли дальше:{' '}
                    <strong className={passPct != null && passPct < 35 ? 'is-bad' : ''}>
                      {passPct == null ? '–' : `${passPct % 1 === 0 ? passPct.toFixed(0) : passPct.toFixed(1)}%`}
                    </strong>
                    {lostCount > 0 ? ` · ушли ${fmt(lostCount)} чел.` : ''}
                  </span>
                  {dropPeople.length > 0 ? (
                    <button
                      type="button"
                      className="adm-cfunnel-drop-btn"
                      onClick={() => setOpenDropKey(isOpen ? null : dropKey)}
                    >
                      <span>{next.dropoffLabel || 'Посмотреть кто'} ({dropPeople.length})</span>
                      {isOpen ? <ChevronUp size={13} /> : <ChevronDown size={13} />}
                    </button>
                  ) : null}
                </div>

                {isOpen && dropPeople.length > 0 ? (
                  <div className="adm-cfunnel-drop-list">
                    {dropPeople.map((person) => (
                      <button
                        key={person.id}
                        type="button"
                        className="adm-cfunnel-person"
                        onClick={() => onOpenPerson && onOpenPerson(person.id)}
                      >
                        <div>
                          <strong>{person.name || (person.isGuest ? `Гость #${person.id.slice(-4)}` : `ID ${person.id}`)}</strong>
                          {person.appVersion ? <span className="adm-ver-pill">{person.appVersion}</span> : null}
                          {person.detail ? <small>{person.detail}</small> : null}
                        </div>
                        <span className="adm-muted">{ago(person.at)}</span>
                      </button>
                    ))}
                  </div>
                ) : null}
              </div>
            ) : null}
          </React.Fragment>
        );
      })}
    </div>
  );
}
