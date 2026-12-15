import { useState } from 'react';
import { Link } from 'react-router-dom';
import { CSV_REPORT_URL, errorMessage } from '../api/client';
import Pager from '../components/Pager';
import { useDevices } from '../hooks/queries';
import { relativeTime } from '../utils/format';

export default function DevicesPage() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const { data, isLoading, error } = useDevices(page, search);

  return (
    <div className="page">
      <div className="page-head">
        <div>
          <h1>Устройства</h1>
          <p>Компьютеры, оборудование которых находится на учете.</p>
        </div>
        <div className="actions">
          <input
            type="search"
            placeholder="Поиск по имени или ОС"
            aria-label="Поиск устройств"
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1); }}
          />
          <a className="btn" href={CSV_REPORT_URL} download>Выгрузить инвентаризацию в CSV</a>
        </div>
      </div>

      <section className="panel">
        {isLoading && <div className="state">Загрузка...</div>}
        {error && <div className="state error">{errorMessage(error)}</div>}
        {data && data.data.length === 0 && (
          <div className="state">{search ? 'По запросу ничего не найдено.' : 'Устройств пока нет. Сервер зарегистрирует себя при первом запуске.'}</div>
        )}
        {data && data.data.length > 0 && (
          <>
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Имя</th>
                    <th>Операционная система</th>
                    <th>Архитектура</th>
                    <th>IP-адрес</th>
                    <th>Последняя активность</th>
                  </tr>
                </thead>
                <tbody>
                  {data.data.map((d) => (
                    <tr key={d.id}>
                      <td>
                        <Link to={`/devices/${d.id}`}>{d.hostname}</Link>
                        {d.isLocal && <> <span className="badge local">этот сервер</span></>}
                      </td>
                      <td>{d.os || '-'}</td>
                      <td>{d.arch || '-'}</td>
                      <td>{d.ip || '-'}</td>
                      <td>{relativeTime(d.lastSeenAt)}</td>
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
