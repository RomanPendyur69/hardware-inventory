export type ComponentType = 'CPU' | 'RAM' | 'DISK' | 'NETWORK' | 'GPU' | 'MOTHERBOARD';
export type EventType = 'ADDED' | 'REMOVED' | 'CHANGED';

export interface Device {
  id: number;
  hostname: string;
  os: string | null;
  platform: string | null;
  arch: string | null;
  ip: string | null;
  isLocal: boolean;
  registeredAt: string;
  lastSeenAt: string;
}

export interface HardwareComponent {
  id: number;
  deviceId: number;
  type: ComponentType;
  vendor: string;
  model: string;
  serial: string;
  specs: Record<string, string | number | boolean | null>;
  firstSeenAt: string;
  lastSeenAt: string;
  isActive: boolean;
}

export interface DiskUsage {
  mount: string;
  fs: string;
  size: number;
  used: number;
  usePercent: number;
}

export interface MetricSample {
  id: number;
  deviceId: number;
  timestamp: string;
  cpuLoad: number;
  cpuTemp: number | null;
  memUsed: number;
  memTotal: number;
  disks: DiskUsage[];
  netRx: number;
  netTx: number;
}

export interface InventoryEvent {
  id: number;
  deviceId: number;
  componentId: number | null;
  type: EventType;
  componentType: ComponentType;
  summary: string;
  details: Record<string, unknown> | null;
  timestamp: string;
}

export interface PageMeta {
  page: number;
  limit: number;
  total: number;
}

export interface Paged<T> {
  data: T[];
  meta: PageMeta;
}

export interface ScanResult {
  deviceId: number;
  added: number;
  removed: number;
  changed: number;
  unchanged: number;
  scannedAt: string;
}
