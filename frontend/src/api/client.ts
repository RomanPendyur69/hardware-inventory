import axios from 'axios';
import type {
  Device,
  EventType,
  HardwareComponent,
  InventoryEvent,
  MetricSample,
  Paged,
  ScanResult,
} from '../types';

const http = axios.create({ baseURL: '/api/v1' });

export const CSV_REPORT_URL = '/api/v1/reports/inventory?format=csv';

export async function fetchDevices(page: number, search: string): Promise<Paged<Device>> {
  const { data } = await http.get<Paged<Device>>('/devices', { params: { page, limit: 20, search: search || undefined } });
  return data;
}

export async function fetchDevice(id: number): Promise<Device> {
  const { data } = await http.get<{ data: Device }>(`/devices/${id}`);
  return data.data;
}

export async function fetchComponents(deviceId: number): Promise<HardwareComponent[]> {
  const { data } = await http.get<{ data: HardwareComponent[] }>(`/devices/${deviceId}/components`);
  return data.data;
}

export async function fetchMetrics(deviceId: number, limit = 120): Promise<MetricSample[]> {
  const { data } = await http.get<{ data: MetricSample[] }>(`/devices/${deviceId}/metrics`, { params: { limit } });
  return data.data;
}

export async function scanDevice(deviceId: number): Promise<ScanResult> {
  const { data } = await http.post<{ data: ScanResult }>(`/devices/${deviceId}/scan`);
  return data.data;
}

export async function fetchEvents(page: number, type: EventType | ''): Promise<Paged<InventoryEvent>> {
  const { data } = await http.get<Paged<InventoryEvent>>('/events', { params: { page, limit: 15, type: type || undefined } });
  return data;
}

export function errorMessage(error: unknown): string {
  if (axios.isAxiosError(error)) {
    const message = error.response?.data?.message;
    if (Array.isArray(message)) return message.join('; ');
    if (typeof message === 'string') return message;
    if (!error.response) return 'Сервер недоступен. Проверьте, что бэкенд запущен.';
  }
  return 'Неизвестная ошибка';
}
