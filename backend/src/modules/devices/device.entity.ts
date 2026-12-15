import { Column, Entity, OneToMany, PrimaryGeneratedColumn } from 'typeorm';
import { ComponentEntity } from '../components/component.entity';
import { MetricSample } from '../metrics/metric-sample.entity';
import { InventoryEvent } from '../events/inventory-event.entity';

@Entity('devices')
export class Device {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column({ type: 'varchar', unique: true })
  hostname!: string;

  @Column({ type: 'varchar', nullable: true })
  os!: string | null;

  @Column({ type: 'varchar', nullable: true })
  platform!: string | null;

  @Column({ type: 'varchar', nullable: true })
  arch!: string | null;

  @Column({ type: 'varchar', nullable: true })
  ip!: string | null;

  @Column({ type: 'boolean', default: false })
  isLocal!: boolean;

  @Column({ type: 'datetime' })
  registeredAt!: Date;

  @Column({ type: 'datetime' })
  lastSeenAt!: Date;

  @OneToMany(() => ComponentEntity, (c) => c.device)
  components?: ComponentEntity[];

  @OneToMany(() => MetricSample, (m) => m.device)
  metrics?: MetricSample[];

  @OneToMany(() => InventoryEvent, (e) => e.device)
  events?: InventoryEvent[];
}
