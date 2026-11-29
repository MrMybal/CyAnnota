'use client';

import { useEffect, useState } from 'react';
import packageMetadata from '../package.json';
import { AppLocale, translate } from './i18n';

const RELEASES_URL = 'https://github.com/MrMybal/CyAnnota/releases';
const LATEST_RELEASE_API = 'https://api.github.com/repos/MrMybal/CyAnnota/releases/latest';
const UPDATE_CACHE_KEY = 'cyannota.latest-release.v1';
const UPDATE_CACHE_DURATION = 6 * 60 * 60 * 1000;

export const APP_VERSION = packageMetadata.version;

type LatestRelease = {
  tag: string;
  checkedAt: number;
};

function versionParts(version: string) {
  return version
    .trim()
    .replace(/^v/i, '')
    .split('.')
    .slice(0, 3)
    .map((part) => Number.parseInt(part, 10) || 0);
}

function isNewerVersion(candidate: string, current: string) {
  const candidateParts = versionParts(candidate);
  const currentParts = versionParts(current);
  for (let index = 0; index < 3; index += 1) {
    const candidatePart = candidateParts[index] || 0;
    const currentPart = currentParts[index] || 0;
    if (candidatePart > currentPart) return true;
    if (candidatePart < currentPart) return false;
  }
  return false;
}

function readCachedRelease() {
  try {
    const value = window.localStorage.getItem(UPDATE_CACHE_KEY);
    if (!value) return null;
    const parsed = JSON.parse(value) as Partial<LatestRelease>;
    if (typeof parsed.tag !== 'string' || typeof parsed.checkedAt !== 'number') return null;
    return parsed as LatestRelease;
  } catch {
    return null;
  }
}

export default function VersionStatus({ locale }: { locale: AppLocale }) {
  const [latestRelease, setLatestRelease] = useState<LatestRelease | null>(null);
  const [desktopState, setDesktopState] = useState<CyAnnotaUpdaterState | null>(null);

  useEffect(() => {
    let cancelled = false;
    const desktop = window.cyAnnotaDesktop;
    if (desktop?.getUpdaterState) {
      const unsubscribe = desktop.onUpdaterState((state) => { if (!cancelled) setDesktopState(state); });
      desktop.getUpdaterState().then((state) => { if (!cancelled) setDesktopState(state); }).catch(() => {
        if (!cancelled) setDesktopState({ mode: 'repair-required', status: 'error', busy: false, error: 'CyInstaller bridge unavailable.' });
      });
      return () => { cancelled = true; unsubscribe(); };
    }

    async function checkLatestRelease() {
      const cached = readCachedRelease();
      if (cached) setLatestRelease(cached);
      if (cached && Date.now() - cached.checkedAt < UPDATE_CACHE_DURATION) return;

      try {
        const response = await fetch(LATEST_RELEASE_API, {
          cache: 'no-store',
          headers: { Accept: 'application/vnd.github+json' },
        });
        if (!response.ok) return;
        const data = await response.json() as { tag_name?: unknown };
        const tag = typeof data.tag_name === 'string' ? data.tag_name.trim() : '';
        if (!tag || cancelled) return;
        const next = { tag, checkedAt: Date.now() };
        window.localStorage.setItem(UPDATE_CACHE_KEY, JSON.stringify(next));
        setLatestRelease(next);
      } catch {
        // CyAnnota remains fully usable offline; update checks are optional.
      }
    }

    checkLatestRelease().catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, []);

  if (desktopState) {
    const t = (english: string, french: string) => translate(locale, english, french);
    const available = ['update_available', 'update_ready'].includes(desktopState.status);
    const managed = desktopState.mode === 'managed';
    const label = desktopState.busy ? t('Checking…', 'Recherche…')
      : desktopState.status === 'error' ? t('Update error', 'Erreur de mise à jour')
      : desktopState.mode === 'development' ? t('Development', 'Développement')
      : !managed ? t('CyInstaller migration required', 'Migration CyInstaller requise')
      : desktopState.status === 'up_to_date' ? t('Up to date', 'À jour') : t('Check updates', 'Rechercher une mise à jour');
    return (
      <span className="brand-version-row" aria-live="polite">
        <span className="brand-version">v{APP_VERSION}</span>
        {window.cyAnnotaDesktop?.browserHost && <>
          <span className="brand-version" title={t('Local app in your browser; no administrator rights required', 'Application locale dans le navigateur ; aucun droit administrateur requis')}>{t('Local browser', 'Navigateur local')}</span>
          <button className="update-control" onClick={() => { void window.cyAnnotaDesktop?.requestClose?.().catch(() => {}); }}>{t('Close app', 'Fermer l’application')}</button>
        </>}
        <button className="update-control" disabled={desktopState.busy || desktopState.mode === 'development'}
          title={desktopState.error || (desktopState.result?.offline ? t('Offline result from the engine cache', 'Résultat hors ligne du cache du moteur') : t('Check through CyInstaller', 'Rechercher avec CyInstaller'))}
          onClick={() => {
            const operation = managed ? window.cyAnnotaDesktop?.checkForUpdates()
              : window.cyAnnotaDesktop?.openUpdater({ locale });
            void operation?.catch(() => {});
          }}>{label}</button>
        {managed && <button className={'update-control ' + (available ? 'update-warning' : '')}
          disabled={desktopState.busy} onClick={() => { void window.cyAnnotaDesktop?.openUpdater({ locale }).catch(() => {}); }}>
          {available ? t('Update ', 'Mettre à jour ') + (desktopState.latestVersion || '') : 'CyInstaller…'}
        </button>}
      </span>
    );
  }

  const updateAvailable = latestRelease && isNewerVersion(latestRelease.tag, APP_VERSION);
  const releaseUrl = updateAvailable
    ? RELEASES_URL + '/tag/' + encodeURIComponent(latestRelease.tag)
    : RELEASES_URL;

  return (
    <span className="brand-version-row" aria-live="polite">
      <span className="brand-version">v{APP_VERSION}</span>
      {updateAvailable && (
        <a
          className="update-warning"
          href={releaseUrl}
          target="_blank"
          rel="noreferrer"
          title={translate(locale, 'Open the latest GitHub release', 'Ouvrir la derni\u00e8re release GitHub')}
        >
          <span aria-hidden="true">&#9679;</span>
          {translate(locale, 'Update ', 'Mise \u00e0 jour ')}{latestRelease.tag}{translate(locale, ' available', ' disponible')}
        </a>
      )}
    </span>
  );
}
