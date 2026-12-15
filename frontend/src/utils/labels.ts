import type { ComponentType, EventType } from '../types';
import { formatBytes } from './format';

export const TYPE_LABELS: Record<ComponentType, string> = {
  CPU: 'Процессор',
  RAM: 'Оперативная память',
  DISK: 'Накопитель',
  NETWORK: 'Сетевой адаптер',
  GPU: 'Видеокарта',
  MOTHERBOARD: 'Материнская плата',
};

export const TYPE_ORDER: ComponentType[] = ['MOTHERBOARD', 'CPU', 'RAM', 'GPU', 'DISK', 'NETWORK'];

export const EVENT_LABELS: Record<EventType, string> = {
  ADDED: 'Добавлен',
  REMOVED: 'Снят',
  CHANGED: 'Изменен',
};

const SPEC_LABELS: Record<string, string> = {
  physicalCores: 'Физические ядра',
  logicalCores: 'Потоки',
  baseSpeedGHz: 'Частота, ГГц',
  socket: 'Сокет',
  sizeBytes: 'Объем',
  memoryType: 'Тип памяти',
  clockMHz: 'Частота, МГц',
  diskType: 'Тип накопителя',
  interface: 'Интерфейс',
  type: 'Тип подключения',
  speedMbit: 'Скорость, Мбит/с',
  ip4: 'IPv4-адрес',
  vramMB: 'Видеопамять, МБ',
  bus: 'Шина',
  version: 'Версия',
};

export const specLabel = (key: string): string => SPEC_LABELS[key] ?? key;

export function specValue(key: string, value: string | number | boolean | null): string | null {
  if (value === null || value === '' || value === 0 || value === -1) return null;
  if (key === 'sizeBytes' && typeof value === 'number') return formatBytes(value);
  if (typeof value === 'boolean') return value ? 'да' : 'нет';
  return String(value);
}
