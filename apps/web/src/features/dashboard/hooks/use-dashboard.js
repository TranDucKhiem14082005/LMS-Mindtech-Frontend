import { useQuery } from '@tanstack/react-query';
import { getDashboard } from '../api/dashboard-api.js';

export const useDashboard = () => useQuery({ queryKey: ['dashboard'], queryFn: ({ signal }) => getDashboard(signal) });
