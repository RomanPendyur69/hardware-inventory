import { Column, Entity, Index, ManyToOne, PrimaryGeneratedColumn } from 'typeorm';
import { Device } from '../devices/device.entity';

@Entity('components')
@Index(['deviceId', 'fingerprint'], { unique: true })
export class ComponentEntity {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column({ type: 'integer' })
  deviceId!: number;

  @ManyToOne(() => Device, (d) => d.components, { onDelete: 'CASCADE' })
  device?: Device;

  @Column({ type: 'varchar' })
  type!: string;

  @Column({ type: 'varchar', default: '' })
  vendor!: string;

  @Column({ type: 'varchar', default: '' })
  model!: string;

  @Column({ type: 'varchar', default: '' })
  serial!: string;

  @Column({ type: 'varchar' })
  fingerprint!: string;

  @Column({ type: 'simple-json' })
  specs!: Record<string, string | number | boolean | null>;

  @Column({ type: 'datetime' })
  firstSeenAt!: Date;

  @Column({ type: 'datetime' })
  lastSeenAt!: Date;

  @Column({ type: 'boolean', default: true })
  isActive!: boolean;
}
