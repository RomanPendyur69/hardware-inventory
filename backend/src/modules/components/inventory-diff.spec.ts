import { CollectedComponent } from '../collector/collector.types';
import { diffInventory, fingerprintOf, StoredComponent } from './inventory-diff';

const ram = (serial: string, slot: string, size = 8 * 1024 ** 3): CollectedComponent => ({
  type: 'RAM',
  vendor: 'Kingston',
  model: 'KF3200',
  serial,
  slot,
  specs: { sizeBytes: size, clockMHz: 3200 },
});

const stored = (c: CollectedComponent, id: number, isActive = true): StoredComponent => ({
  id,
  type: c.type,
  vendor: c.vendor,
  model: c.model,
  fingerprint: fingerprintOf(c),
  isActive,
  specs: c.specs,
});

describe('diffInventory', () => {
  it('не находит различий, если оборудование не менялось', () => {
    const a = ram('A1', 'BANK0');
    const diff = diffInventory([stored(a, 1)], [a]);
    expect(diff.unchanged).toHaveLength(1);
    expect(diff.added).toHaveLength(0);
    expect(diff.removed).toHaveLength(0);
    expect(diff.changed).toHaveLength(0);
  });

  it('обнаруживает добавленный компонент', () => {
    const a = ram('A1', 'BANK0');
    const b = ram('B2', 'BANK1');
    const diff = diffInventory([stored(a, 1)], [a, b]);
    expect(diff.added.map((c) => c.serial)).toEqual(['B2']);
  });

  it('обнаруживает снятый компонент', () => {
    const a = ram('A1', 'BANK0');
    const b = ram('B2', 'BANK1');
    const diff = diffInventory([stored(a, 1), stored(b, 2)], [a]);
    expect(diff.removed.map((c) => c.id)).toEqual([2]);
  });

  it('обнаруживает изменение характеристик', () => {
    const a = ram('A1', 'BANK0');
    const upgraded = { ...a, specs: { ...a.specs, clockMHz: 3600 } };
    const diff = diffInventory([stored(a, 1)], [upgraded]);
    expect(diff.changed).toHaveLength(1);
    expect(diff.changed[0].changes).toEqual({ clockMHz: { from: 3200, to: 3600 } });
  });

  it('не считает заменой перестановку планки с серийным номером в другой слот', () => {
    const before = ram('A1', 'BANK0');
    const moved = ram('A1', 'BANK2');
    const diff = diffInventory([stored(before, 1)], [moved]);
    expect(diff.added).toHaveLength(0);
    expect(diff.removed).toHaveLength(0);
  });

  it('считает новым компонентом снятый ранее и вернувшийся', () => {
    const a = ram('A1', 'BANK0');
    const diff = diffInventory([stored(a, 1, false)], [a]);
    expect(diff.added).toHaveLength(1);
  });

  it('игнорирует дубликаты в результате сканирования', () => {
    const a = ram('A1', 'BANK0');
    const diff = diffInventory([], [a, a]);
    expect(diff.added).toHaveLength(1);
  });
});
