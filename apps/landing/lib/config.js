const DEFAULT_APP_URL = process.env.NODE_ENV === 'production' ? '/app/' : 'http://localhost:5173/app/';

export const APP_URL = process.env.NEXT_PUBLIC_APP_URL || DEFAULT_APP_URL;
