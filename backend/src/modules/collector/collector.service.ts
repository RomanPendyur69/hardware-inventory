import { Injectable, Logger } from '@nestjs/common';
import * as si from 'systeminformation';
import { CollectedComponent, CollectedHost, CollectedMetrics } from './collector.types';

const text = (value: unknown): string => (value === undefined || value === null ? '' : String(value).trim());
const num = (value: unknown): number => (typeof value === 'number' && Number.isFinite(value) ? value : 0);

@Injectable()
export class CollectorService {
  private readonly logger = new Logger(CollectorService.name);

  async collectHost(): Promise<CollectedHost> {
    const [osInfo, ifaces] = await Promise.all([si.osInfo(), si.networkInterfaces()]);
    const list = Array.isArray(ifaces) ? ifaces : [ifaces];
    const main = list.find((i) => !i.internal && i.ip4);
    return {
      hostname: text(osInfo.hostname) || 'unknown-host',
      os: `${text(osInfo.distro)} ${text(osInfo.release)}`.trim(),
      platform: text(osInfo.platform),
      arch: text(osInfo.arch),
      ip: main?.ip4 ?? '',
    };
  }

  async collectComponents(): Promise<CollectedComponent[]> {
    const [board, cpu, memLayout, mem, disks, ifaces, graphics] = await Promise.all([
      this.safe(() => si.baseboard()),
      this.safe(() => si.cpu()),
      this.safe(() => si.memLayout()),
      this.safe(() => si.mem()),
      this.safe(() => si.diskLayout()),
      this.safe(() => si.networkInterfaces()),
      this.safe(() => si.graphics()),
    ]);

    const result: CollectedComponent[] = [];

    if (board && (text(board.manufacturer) || text(board.model))) {
      result.push({
        type: 'MOTHERBOARD',
        vendor: text(board.manufacturer),
        model: text(board.model),
        serial: text(board.serial),
        slot: 'board',
        specs: { version: text(board.version) },
      });
    }

    if (cpu) {
      result.push({
        type: 'CPU',
        vendor: text(cpu.manufacturer),
        model: text(cpu.brand),
        serial: '',
        slot: 'cpu0',
        specs: {
          physicalCores: num(cpu.physicalCores),
          logicalCores: num(cpu.cores),
          baseSpeedGHz: num(cpu.speed),
          socket: text(cpu.socket),
        },
      });
    }

    const modules = (memLayout ?? []).filter((m) => num(m.size) > 0);
    if (modules.length) {
      modules.forEach((m, i) =>
        result.push({
          type: 'RAM',
          vendor: text(m.manufacturer),
          model: text(m.partNum),
          serial: text(m.serialNum),
          slot: text(m.bank) || `slot${i}`,
          specs: { sizeBytes: num(m.size), memoryType: text(m.type), clockMHz: num(m.clockSpeed) },
        }),
      );
    } else if (mem) {
      result.push({
        type: 'RAM',
        vendor: '',
        model: 'Системная память',
        serial: '',
        slot: 'total',
        specs: { sizeBytes: num(mem.total), memoryType: '', clockMHz: 0 },
      });
    }

    (disks ?? []).forEach((d, i) =>
      result.push({
        type: 'DISK',
        vendor: text(d.vendor),
        model: text(d.name),
        serial: text(d.serialNum),
        slot: text(d.device) || `disk${i}`,
        specs: { sizeBytes: num(d.size), diskType: text(d.type), interface: text(d.interfaceType) },
      }),
    );

    const ifaceList = ifaces ? (Array.isArray(ifaces) ? ifaces : [ifaces]) : [];
    ifaceList
      .filter((n) => !n.internal && text(n.mac) && !n.virtual)
      .forEach((n) =>
        result.push({
          type: 'NETWORK',
          vendor: '',
          model: text(n.ifaceName) || text(n.iface),
          serial: text(n.mac),
          slot: text(n.iface),
          specs: { type: text(n.type), speedMbit: num(n.speed), ip4: text(n.ip4) },
        }),
      );

    (graphics?.controllers ?? []).forEach((g, i) =>
      result.push({
        type: 'GPU',
        vendor: text(g.vendor),
        model: text(g.model),
        serial: '',
        slot: text(g.busAddress) || `gpu${i}`,
        specs: { vramMB: num(g.vram), bus: text(g.bus) },
      }),
    );

    return result;
  }

  async collectMetrics(): Promise<CollectedMetrics> {
    const [load, temp, mem, fs, net] = await Promise.all([
      this.safe(() => si.currentLoad()),
      this.safe(() => si.cpuTemperature()),
      this.safe(() => si.mem()),
      this.safe(() => si.fsSize()),
      this.safe(() => si.networkStats()),
    ]);

    const netList = net ?? [];
    return {
      cpuLoad: Math.round(num(load?.currentLoad) * 10) / 10,
      cpuTemp: temp && typeof temp.main === 'number' && temp.main > 0 ? temp.main : null,
      memUsed: num(mem?.active ?? mem?.used),
      memTotal: num(mem?.total),
      disks: (fs ?? []).map((d) => ({
        mount: text(d.mount),
        fs: text(d.fs),
        size: num(d.size),
        used: num(d.used),
        usePercent: Math.round(num(d.use) * 10) / 10,
      })),
      netRx: netList.reduce((sum, n) => sum + num(n.rx_sec), 0),
      netTx: netList.reduce((sum, n) => sum + num(n.tx_sec), 0),
    };
  }

  private async safe<T>(fn: () => Promise<T>): Promise<T | null> {
    try {
      return await fn();
    } catch (error) {
      this.logger.warn(`Не удалось получить данные: ${error instanceof Error ? error.message : error}`);
      return null;
    }
  }
}
