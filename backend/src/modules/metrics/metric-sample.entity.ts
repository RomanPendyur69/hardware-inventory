import { Column, Entity, Index, ManyToOne, PrimaryGeneratedColumn } from 'typeorm';
import { Device } from '../devices/device.entity';

@Entity('metric_samples')
export class MetricSample {
  @PrimaryGeneratedColumn()
  id!: number;

  @Index()
  @Column({ type: 'integer' })
  deviceId!: number;

  @ManyToOne(() => Device, (d) => d.metrics, { onDelete: 'CASCADE' })
  device?: Device;

  @Index()
  @Column({ type: 'datetime' })
  timestamp!: Date;

  @Column({ type: 'float' })
  cpuLoad!: number;

  @Column({ type: 'float', nullable: true })
  cpuTemp!: number | null;

  @Column({ type: 'float' })
  memUsed!: number;

  @Column({ type: 'float' })
  memTotal!: number;

  @Column({ type: 'simple-json' })
  disks!: { mount: string; fs: string; size: number; used: number; usePercent: number }[];

  @Column({ type: 'float', default: 0 })
  netRx!: number;

  @Column({ type: 'float', default: 0 })
  netTx!: number;
}
