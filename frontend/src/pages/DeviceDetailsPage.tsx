import { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { errorMessage } from '../api/client';
import ComponentCard from '../components/ComponentCard';
import InventoryTable from '../components/InventoryTable';
import MetricChart from '../components/MetricChart';
import { useComponents, useDevice, useMetrics, useScan } from '../hooks/queries';
import type { ComponentType } from '../types';
import { formatBytes, formatDateTime, formatRate, relativeTime } from '../utils/format';
import { TYPE_LABELS, TYPE_ORDER } from '../utils/labels';

export default function DeviceDetailsPage() {
  const id = Number(useParams().id);
  const device = useDevice(id);
  const components = useComponents(id);
  const metrics = useMetrics(id);
  const scan = useScan(id);

  const [filter, setFilter] = useState<ComponentType | 'ALL'>('ALL');
  const [view, setView] = useState<'cards' | 'table'>('cards');

  const sorted = useMemo(
    () => [...(components.data ?? [])].sort((a, b) => TYPE_ORDER.indexOf(a.type) - TYPE_ORDER.indexOf(b.type)),
    [components.data],
  );
  const visible = filter === 'ALL' ? sorted : sorted.filter((c) => c.type === filter);
  const presentTypes = TYPE_ORDER.filter((t) => sorted.some((c) => c.type === t));

  const samples = metrics.data ?? [];
  const latest = samples[samples.length - 1];
  const memPercent = latest && latest.memTotal > 0 ? (latest.memUsed / latest.memTotal) * 100 : 0;

  if (device.isLoading) return <div className="page"><div className="state">Загрузка...</div></div>;
  if (device.error || !device.data) {
    return (
      <div className="page">
        <div className="state error">{errorMessage(device.error)}</div>
        <Link to="/">К списку устройств</Link>
      </div>
    );
  }
  const d = device.data;

  return (
    <div className="page">
      <div className="page-head">
        <div>
          <Link to="/">← Все устройства</Link>
          <h1>{d.hostname}</h1>
          <p>{[d.os, d.arch, d.ip].filter(Boolean).join(', ') || 'Данные об устройстве не заполнены'}. Активность: {relativeTime(d.lastSeenAt)}.</p>
        </div>
        {d.isLocal && (
          <button className="btn primary" disabled={scan.isPending} onClick={() => scan.mutate()}>
            {scan.isPending ? 'Сканирование...' : 'Сканировать оборудование'}
          </button>
        )}
      </div>

      {scan.isError && <div className="notice error">{errorMessage(scan.error)}</div>}
      {scan.data && (
        <div className="notice">
          Сканирование завершено: добавлено {scan.data.added}, снято {scan.data.removed}, изменено {scan.data.changed}, без изменений {scan.data.unchanged}.
        </div>
      )}

      <div className="stats">
        <div className="stat">
          <div className="label">Загрузка процессора</div>
          <div className="value">{latest ? `${latest.cpuLoad.toFixed(1)}%` : '-'}</div>
          <div className="hint">{latest?.cpuTemp != null ? `Температура ${latest.cpuTemp} °C` : 'Датчик температуры недоступен'}</div>
        </div>
        <div className="stat">
          <div className="label">Оперативная память</div>
          <div className="value">{latest ? `${memPercent.toFixed(0)}%` : '-'}</div>
          <div className="hint">{latest ? `${formatBytes(latest.memUsed)} из ${formatBytes(latest.memTotal)}` : 'Нет данных'}</div>
        </div>
        <div className="stat">
          <div className="label">Сеть</div>
          <div className="value">{latest ? formatRate(latest.netRx) : '-'}</div>
          <div className="hint">{latest ? `Передача ${formatRate(latest.netTx)}` : 'Нет данных'}</div>
        </div>
        <div className="stat">
          <div className="label">На учете с</div>
          <div className="value">{new Date(d.registeredAt).toLocaleDateString('ru-RU')}</div>
          <div className="hint">Компонентов: {sorted.length}</div>
        </div>
      </div>

      <div className="charts">
        <MetricChart
          title="Загрузка процессора"
          samples={samples}
          series={[{ key: 'cpu', name: 'Процессор', color: 'var(--t-cpu)' }]}
          pick={(s) => s.cpuLoad}
          format={(v) => `${Math.round(v)}%`}
          domain={[0, 100]}
        />
        <MetricChart
          title="Использование памяти"
          samples={samples}
          series={[{ key: 'mem', name: 'Память', color: 'var(--t-ram)' }]}
          pick={(s) => (s.memTotal > 0 ? (s.memUsed / s.memTotal) * 100 : 0)}
          format={(v) => `${Math.round(v)}%`}
          domain={[0, 100]}
        />
        <MetricChart
          title="Сетевой трафик"
          samples={samples}
          series={[
            { key: 'rx', name: 'Прием', color: 'var(--t-network)' },
            { key: 'tx', name: 'Передача', color: 'var(--t-disk)' },
          ]}
          pick={(s, key) => (key === 'rx' ? s.netRx : s.netTx)}
          format={formatRate}
        />
      </div>

      {latest && latest.disks.length > 0 && (
        <section className="panel">
          <div className="panel-head"><h2>Заполнение дисков</h2></div>
          <div className="panel-body">
            {latest.disks
              .filter((disk) => disk.size > 0)
              .map((disk) => (
                <div className="disk-row" key={disk.mount + disk.fs}>
                  <span>{disk.mount}</span>
                  <div className={`meter ${disk.usePercent >= 90 ? 'high' : ''}`} role="img" aria-label={`Занято ${disk.usePercent}%`}>
                    <span style={{ width: `${Math.min(100, disk.usePercent)}%` }} />
                  </div>
                  <span>{formatBytes(disk.used)} из {formatBytes(disk.size)} ({Math.round(disk.usePercent)}%)</span>
                </div>
              ))}
          </div>
        </section>
      )}

      <section className="panel">
        <div className="panel-head">
          <h2>Компоненты</h2>
          <div className="actions">
            <div className="chips">
              <button className="chip" aria-pressed={filter === 'ALL'} onClick={() => setFilter('ALL')}>Все</button>
              {presentTypes.map((t) => (
                <button key={t} className="chip" aria-pressed={filter === t} onClick={() => setFilter(t)}>{TYPE_LABELS[t]}</button>
              ))}
            </div>
            <div className="toggle" role="group" aria-label="Вид отображения">
              <button aria-pressed={view === 'cards'} onClick={() => setView('cards')}>Карточки</button>
              <button aria-pressed={view === 'table'} onClick={() => setView('table')}>Таблица</button>
            </div>
          </div>
        </div>
        {components.isLoading && <div className="state">Загрузка...</div>}
        {components.error && <div className="state error">{errorMessage(components.error)}</div>}
        {components.data && visible.length === 0 && (
          <div className="state">Компонентов нет.{d.isLocal ? ' Нажмите «Сканировать оборудование».' : ' Для удаленных устройств нужен агент сбора данных.'}</div>
        )}
        {visible.length > 0 &&
          (view === 'cards' ? (
            <div className="cards">{visible.map((c) => <ComponentCard key={c.id} component={c} />)}</div>
          ) : (
            <InventoryTable components={visible} />
          ))}
      </section>

      {latest && <p className="sub">Последний замер: {formatDateTime(latest.timestamp)}. Графики обновляются автоматически.</p>}
    </div>
  );
}
