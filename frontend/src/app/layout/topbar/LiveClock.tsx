import { memo, useEffect, useState } from 'react';
import { CalendarDays } from 'lucide-react';

const dateFormatter = new Intl.DateTimeFormat('fr-FR', {
  weekday: 'short',
  day: 'numeric',
  month: 'short',
  timeZone: 'Africa/Niamey'
});

const timeFormatter = new Intl.DateTimeFormat('fr-FR', {
  hour: '2-digit',
  minute: '2-digit',
  timeZone: 'Africa/Niamey'
});

export const LiveClock = memo(function LiveClock() {
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    // Synchronisation sur le début de la minute puis toutes les 60 s
    let interval: ReturnType<typeof setInterval>;
    const timeout = setTimeout(() => {
      setNow(new Date());
      interval = setInterval(() => setNow(new Date()), 60_000);
    }, 60_000 - (Date.now() % 60_000));

    return () => {
      clearTimeout(timeout);
      clearInterval(interval);
    };
  }, []);

  return (
    <div
      className="hidden items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 xl:flex"
      title="Heure de Niamey (WAT)"
    >
      <CalendarDays className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
      <time dateTime={now.toISOString()} className="text-xs font-medium capitalize text-slate-600">
        {dateFormatter.format(now)}
        <span className="mx-1.5 text-slate-300" aria-hidden="true">
          |
        </span>
        <span className="tabular-nums text-slate-900">{timeFormatter.format(now)}</span>
      </time>
    </div>
  );
});