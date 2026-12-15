export type ComponentType = 'CPU' | 'RAM' | 'DISK' | 'NETWORK' | 'GPU' | 'MOTHERBOARD';

export interface CollectedComponent {
  type: ComponentType;
  vendor: string;
  model: string;
  serial: string;
  slot: string;
  specs: Record<string, string | number | boolean | null>;
}

export interface CollectedHost {
  hostname: string;
  os: string;
  platform: string;
  arch: string;
  ip: string;
}

export interface CollectedMetrics {
  cpuLoad: number;
  cpuTemp: number | null;
  memUsed: number;
  memTotal: number;
  disks: { mount: string; fs: string; size: number; used: number; usePercent: number }[];
  netRx: number;
  netTx: number;
}
