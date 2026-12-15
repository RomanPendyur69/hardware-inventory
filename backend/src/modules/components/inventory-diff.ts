import { createHash } from 'crypto';
import { CollectedComponent } from '../collector/collector.types';

export interface StoredComponent {
  id: number;
  type: string;
  fingerprint: string;
  isActive: boolean;
  specs: Record<string, string | number | boolean | null>;
  vendor: string;
  model: string;
}

export interface InventoryDiff {
  added: (CollectedComponent & { fingerprint: string })[];
  removed: StoredComponent[];
  changed: { stored: StoredComponent; collected: CollectedComponent & { fingerprint: string }; changes: Record<string, { from: unknown; to: unknown }> }[];
  unchanged: { stored: StoredComponent; collected: CollectedComponent & { fingerprint: string } }[];
}

export function fingerprintOf(c: CollectedComponent): string {
  const key = c.serial ? [c.type, c.vendor, c.model, c.serial] : [c.type, c.vendor, c.model, c.slot];
  return createHash('sha1').update(key.join('|')).digest('hex').slice(0, 16);
}

function diffSpecs(
  before: Record<string, unknown>,
  after: Record<string, unknown>,
): Record<string, { from: unknown; to: unknown }> {
  const changes: Record<string, { from: unknown; to: unknown }> = {};
  for (const key of new Set([...Object.keys(before), ...Object.keys(after)])) {
    if (before[key] !== after[key]) changes[key] = { from: before[key] ?? null, to: after[key] ?? null };
  }
  return changes;
}

export function diffInventory(stored: StoredComponent[], collected: CollectedComponent[]): InventoryDiff {
  const withPrint = collected.map((c) => ({ ...c, fingerprint: fingerprintOf(c) }));
  const storedActive = new Map(stored.filter((s) => s.isActive).map((s) => [s.fingerprint, s]));
  const seen = new Set<string>();
  const diff: InventoryDiff = { added: [], removed: [], changed: [], unchanged: [] };

  for (const item of withPrint) {
    if (seen.has(item.fingerprint)) continue;
    seen.add(item.fingerprint);
    const existing = storedActive.get(item.fingerprint);
    if (!existing) {
      diff.added.push(item);
      continue;
    }
    const changes = diffSpecs(existing.specs, item.specs);
    if (Object.keys(changes).length) diff.changed.push({ stored: existing, collected: item, changes });
    else diff.unchanged.push({ stored: existing, collected: item });
  }

  for (const [print, s] of storedActive) {
    if (!seen.has(print)) diff.removed.push(s);
  }
  return diff;
}
