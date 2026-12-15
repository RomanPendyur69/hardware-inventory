import type { HardwareComponent } from '../types';
import { formatDateTime } from '../utils/format';
import { specLabel, specValue, TYPE_LABELS } from '../utils/labels';

export default function ComponentCard({ component }: { component: HardwareComponent }) {
  const title = [component.vendor, component.model].filter(Boolean).join(' ') || 'Модель не определена';
  const rows = Object.entries(component.specs)
    .map(([key, value]) => ({ key, value: specValue(key, value) }))
    .filter((row): row is { key: string; value: string } => row.value !== null);

  return (
    <article className={`card t-${component.type}`}>
      <span className="tag">{TYPE_LABELS[component.type]}</span>
      <h3>{title}</h3>
      <div className="serial">{component.serial ? `S/N ${component.serial}` : 'Серийный номер не определен'}</div>
      <dl>
        {rows.map((row) => (
          <div key={row.key} style={{ display: 'contents' }}>
            <dt>{specLabel(row.key)}</dt>
            <dd>{row.value}</dd>
          </div>
        ))}
        <dt>Обнаружен</dt>
        <dd>{formatDateTime(component.firstSeenAt)}</dd>
      </dl>
    </article>
  );
}
