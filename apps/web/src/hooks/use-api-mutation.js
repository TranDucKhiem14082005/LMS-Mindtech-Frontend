import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useToast } from '../components/toast.jsx';

export function useApiMutation(mutationFn, { invalidate = [], successMessage, toastError = true, onSuccess } = {}) {
  const queryClient = useQueryClient();
  const toast = useToast();

  return useMutation({
    mutationFn,
    onSuccess: async (data, variables) => {
      invalidate.forEach((key) => queryClient.invalidateQueries({ queryKey: [key] }));
      const message = typeof successMessage === 'function' ? successMessage(data, variables) : successMessage;
      if (message) toast.success(message);
      await onSuccess?.(data, variables);
    },
    onError: (error) => {
      if (toastError && error.name !== 'AbortError') toast.error(error.message);
    },
  });
}
