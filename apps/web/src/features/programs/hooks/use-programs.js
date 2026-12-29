import { useQuery } from '@tanstack/react-query';
import { listPrograms } from '../api/programs-api.js';

export const usePrograms = () => useQuery({ queryKey: ['programs'], queryFn: ({ signal }) => listPrograms(signal) });
