import type { HardwareComponent } from '../types';
import { formatDateTime } from '../utils/format';
import { specLabel, specValue, TYPE_LABELS } from '../utils/labels';

export default function InventoryTable({ components }: { components: HardwareComponent[] }) {
  return (
    <div className="table-wrap">
      <table>
        <thead>
          <tr>
            <th>Тип</th>
            <th>Производитель и модель</th>
            <th>Серийный номер</th>
            <th>Характеристики</th>
            <th>Обнаружен</th>
          </tr>
        </thead>
        <tbody>
          {components.map((c) => {
            const specs = Object.entries(c.specs)
              .map(([k, v]) => ({ k, v: specValue(k, v) }))
              .filter((s) => s.v !== null)
              .map((s) => `${specLabel(s.k)}: ${s.v}`)
              .join('; ');
            return (
              <tr key={c.id}>
                <td><span className={`tag t-${c.type}`}>{TYPE_LABELS[c.type]}</span></td>
                <td>{[c.vendor, c.model].filter(Boolean).join(' ') || '-'}</td>
                <td>{c.serial || '-'}</td>
                <td>{specs || '-'}</td>
                <td>{formatDateTime(c.firstSeenAt)}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
