import { useEffect, useRef, useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useToast } from '../components/toast.jsx';

export function useReorder({ items, queryKey, save, nameOf }) {
  const queryClient = useQueryClient();
  const toast = useToast();
  const listRef = useRef(null);
  const [lastMove, setLastMove] = useState(null);

  const mutation = useMutation({
    mutationFn: (ordered) => save(ordered.map(({ id }) => id)),
    onMutate: async (ordered) => {
      await queryClient.cancelQueries({ queryKey });
      const previous = queryClient.getQueryData(queryKey);
      queryClient.setQueryData(queryKey, ordered);
      return { previous };
    },
    onError: (error, _ordered, context) => {
      queryClient.setQueryData(queryKey, context.previous);
      toast.error(error.message);
    },
    onSettled: () => queryClient.invalidateQueries({ queryKey }),
  });

  useEffect(() => {
    if (!lastMove) return;
    const buttons = [...(listRef.current?.querySelectorAll('[data-reorder-id]') ?? [])].filter(
      (button) => button.dataset.reorderId === lastMove.id,
    );
    const target = buttons.find((button) => button.dataset.reorderDir === lastMove.dir && !button.disabled);
    (target ?? buttons.find((button) => !button.disabled))?.focus();
  }, [lastMove]);

  const move = (index, delta) => {
    const target = index + delta;
    if (mutation.isPending || target < 0 || target >= items.length) return;
    const ordered = [...items];
    const [item] = ordered.splice(index, 1);
    ordered.splice(target, 0, item);
    mutation.mutate(ordered.map((entry, position) => ({ ...entry, position: position + 1 })));
    setLastMove({ id: item.id, dir: delta < 0 ? 'up' : 'down', text: `Đã chuyển "${nameOf(item)}" tới vị trí ${target + 1}` });
  };

  return { listRef, move, announcement: lastMove?.text ?? '' };
}
