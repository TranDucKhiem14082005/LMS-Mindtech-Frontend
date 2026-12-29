import { useEffect } from 'react';
import { useBlocker } from 'react-router-dom';

const placeOf = ({ pathname, search }) => `${pathname}?${new URLSearchParams(search).get('tab') ?? ''}`;

export function useUnsavedChanges(isDirty) {
  useEffect(() => {
    if (!isDirty) return undefined;
    const warn = (event) => event.preventDefault();
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [isDirty]);

  return useBlocker(
    ({ currentLocation, nextLocation }) =>
      isDirty && placeOf(currentLocation) !== placeOf(nextLocation) && nextLocation.pathname !== '/login',
  );
}
