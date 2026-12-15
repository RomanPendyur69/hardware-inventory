import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { fetchComponents, fetchDevice, fetchDevices, fetchEvents, fetchMetrics, scanDevice } from '../api/client';
import type { EventType } from '../types';

export const useDevices = (page: number, search: string) =>
  useQuery({ queryKey: ['devices', page, search], queryFn: () => fetchDevices(page, search), placeholderData: keepPreviousData });

export const useDevice = (id: number) => useQuery({ queryKey: ['device', id], queryFn: () => fetchDevice(id) });

export const useComponents = (id: number) => useQuery({ queryKey: ['components', id], queryFn: () => fetchComponents(id) });

export const useMetrics = (id: number) =>
  useQuery({ queryKey: ['metrics', id], queryFn: () => fetchMetrics(id), refetchInterval: 10_000 });

export const useEvents = (page: number, type: EventType | '') =>
  useQuery({ queryKey: ['events', page, type], queryFn: () => fetchEvents(page, type), placeholderData: keepPreviousData });

export function useScan(deviceId: number) {
  const client = useQueryClient();
  return useMutation({
    mutationFn: () => scanDevice(deviceId),
    onSuccess: () => {
      void client.invalidateQueries({ queryKey: ['components', deviceId] });
      void client.invalidateQueries({ queryKey: ['events'] });
      void client.invalidateQueries({ queryKey: ['device', deviceId] });
    },
  });
}
