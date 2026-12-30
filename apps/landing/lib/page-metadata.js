export const pageMetadata = ({ seoTitle, seoText, title }, { description }) => ({ title: seoTitle || title, description: seoText || description || undefined });
