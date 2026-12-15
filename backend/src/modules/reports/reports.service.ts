import { Injectable } from '@nestjs/common';
import { ComponentsService } from '../components/components.service';
import { DevicesService } from '../devices/devices.service';

export interface InventoryRow {
  device: string;
  type: string;
  vendor: string;
  model: string;
  serial: string;
  specs: string;
  firstSeenAt: string;
  lastSeenAt: string;
}

const HEADERS: { key: keyof InventoryRow; title: string }[] = [
  { key: 'device', title: 'Устройство' },
  { key: 'type', title: 'Тип' },
  { key: 'vendor', title: 'Производитель' },
  { key: 'model', title: 'Модель' },
  { key: 'serial', title: 'Серийный номер' },
  { key: 'specs', title: 'Характеристики' },
  { key: 'firstSeenAt', title: 'Обнаружен' },
  { key: 'lastSeenAt', title: 'Последняя проверка' },
];

@Injectable()
export class ReportsService {
  constructor(
    private readonly components: ComponentsService,
    private readonly devices: DevicesService,
  ) {}

  async inventoryRows(): Promise<InventoryRow[]> {
    const [components, devices] = await Promise.all([this.components.findAllActive(), this.devices.findAllRaw()]);
    const names = new Map(devices.map((d) => [d.id, d.hostname]));
    return components.map((c) => ({
      device: names.get(c.deviceId) ?? String(c.deviceId),
      type: c.type,
      vendor: c.vendor,
      model: c.model,
      serial: c.serial,
      specs: Object.entries(c.specs)
        .map(([k, v]) => `${k}=${v}`)
        .join('; '),
      firstSeenAt: new Date(c.firstSeenAt).toISOString(),
      lastSeenAt: new Date(c.lastSeenAt).toISOString(),
    }));
  }

  toCsv(rows: InventoryRow[]): string {
    const escape = (value: string) => `"${value.replace(/"/g, '""')}"`;
    const lines = [HEADERS.map((h) => escape(h.title)).join(';')];
    for (const row of rows) lines.push(HEADERS.map((h) => escape(String(row[h.key] ?? ''))).join(';'));
    return '\uFEFF' + lines.join('\r\n');
  }
}
