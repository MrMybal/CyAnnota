'use client';

import { useCallback, useEffect } from 'react';
import { AppLocale, translate } from './i18n';

type HelpPage = 'overview' | 'images' | 'videos' | 'models';

export default function DocumentationHelp({ locale, page = 'overview' }: { locale: AppLocale; page?: HelpPage }) {
  const openHelp = useCallback(() => {
    const url = new URL('./Documentation/Documentation.html', window.location.href);
    url.hash = `/${locale}/${page}`;
    window.open(url.href, '_blank', 'noopener,noreferrer');
  }, [locale, page]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'F1' || event.ctrlKey || event.altKey || event.metaKey) return;
      event.preventDefault();
      openHelp();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [openHelp]);

  return <button className="button ghost compact" onClick={openHelp} title={translate(locale, 'Open the manual (F1)', 'Ouvrir le manuel (F1)')}>
    {translate(locale, 'Help', 'Aide')}
  </button>;
}
