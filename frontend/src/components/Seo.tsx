import { Helmet } from 'react-helmet-async';

interface SeoProps {
  title: string;
  description?: string;
  noIndex?: boolean;
}

const DEFAULT_DESCRIPTION =
  'AsurPay is a secure, modern ATM banking simulator with a premium, responsive dashboard.';

/** Per-page document title + meta description for SEO and social sharing. */
export function Seo({ title, description = DEFAULT_DESCRIPTION, noIndex }: SeoProps) {
  const fullTitle = `${title} · AsurPay`;
  return (
    <Helmet>
      <title>{fullTitle}</title>
      <meta name="description" content={description} />
      <meta property="og:title" content={fullTitle} />
      <meta property="og:description" content={description} />
      {noIndex && <meta name="robots" content="noindex" />}
    </Helmet>
  );
}
