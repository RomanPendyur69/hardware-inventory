import { Column, Entity, Index, ManyToOne, PrimaryGeneratedColumn } from 'typeorm';
import { Device } from '../devices/device.entity';

export enum EventType {
  ADDED = 'ADDED',
  REMOVED = 'REMOVED',
  CHANGED = 'CHANGED',
}

@Entity('inventory_events')
export class InventoryEvent {
  @PrimaryGeneratedColumn()
  id!: number;

  @Index()
  @Column({ type: 'integer' })
  deviceId!: number;

  @ManyToOne(() => Device, (d) => d.events, { onDelete: 'CASCADE' })
  device?: Device;

  @Column({ type: 'integer', nullable: true })
  componentId!: number | null;

  @Column({ type: 'varchar' })
  type!: EventType;

  @Column({ type: 'varchar' })
  componentType!: string;

  @Column({ type: 'varchar' })
  summary!: string;

  @Column({ type: 'simple-json', nullable: true })
  details!: Record<string, unknown> | null;

  @Column({ type: 'datetime' })
  timestamp!: Date;
}
