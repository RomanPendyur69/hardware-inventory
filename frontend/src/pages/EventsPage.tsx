import { useState } from 'react';
import { Link } from 'react-router-dom';
import { errorMessage } from '../api/client';
import Pager from '../components/Pager';
import { useEvents } from '../hooks/queries';
import type { EventType } from '../types';
import { formatDateTime } from '../utils/format';
import { EVENT_LABELS, TYPE_LABELS } from '../utils/labels';

export default function EventsPage() {
  const [page, setPage] = useState(1);
  const [type, setType] = useState<EventType | ''>('');
  const { data, isLoading, error } = useEvents(page, type);

  return (
    <div className="page">
      <div className="page-head">
        <div>
          <h1>События</h1>
          <p>Журнал изменений оборудования: что и когда было добавлено, снято или изменено.</p>
        </div>
        <select
          aria-label="Тип события"
          value={type}
          onChange={(e) => { setType(e.target.value as EventType | ''); setPage(1); }}
        >
          <option value="">Все события</option>
          {(Object.keys(EVENT_LABELS) as EventType[]).map((t) => (
            <option key={t} value={t}>{EVENT_LABELS[t]}</option>
          ))}
        </select>
      </div>

      <section className="panel">
        {isLoading && <div className="state">Загрузка...</div>}
        {error && <div className="state error">{errorMessage(error)}</div>}
        {data && data.data.length === 0 && <div className="state">Событий нет.</div>}
        {data && data.data.length > 0 && (
          <>
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Время</th>
                    <th>Событие</th>
                    <th>Компонент</th>
                    <th>Описание</th>
                    <th>Устройство</th>
                  </tr>
                </thead>
                <tbody>
                  {data.data.map((e) => (
                    <tr key={e.id}>
                      <td>{formatDateTime(e.timestamp)}</td>
                      <td><span className={`badge ${e.type}`}>{EVENT_LABELS[e.type]}</span></td>
                      <td><span className={`tag t-${e.componentType}`}>{TYPE_LABELS[e.componentType]}</span></td>
                      <td>{e.summary}</td>
                      <td><Link to={`/devices/${e.deviceId}`}>№ {e.deviceId}</Link></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <Pager meta={data.meta} onChange={setPage} />
          </>
        )}
      </section>
    </div>
  );
}
