'use client';

import { useEffect, useId, useRef, useState } from 'react';
import { getClientId } from '@sitecore-content-sdk/analytics-core';
import { event } from '@sitecore-content-sdk/events';
import type { Locale } from '../../lib/content';
import { initializeDemoAnalytics } from './DemoAnalytics';
import { NavigationLink } from './NavigationLink';
import { Spinner } from './Spinner';

const guidePaths = {
  'meeting-room': 'meeting-rooms/plan-a-meeting-room-equipment-pilot',
  desk: 'desk-setup/one-cable-workspace',
};

const copy = {
  es: {
    open: 'Ayúdame a elegir',
    loading: 'Buscando recomendaciones…',
    close: 'Cerrar',
    marker: 'Contenido personalizado',
    chooser: '¿Qué espacio quieres preparar?',
    chooserHelp: 'Elige un punto de partida para comprobar qué equipo y conexiones necesitas.',
    'meeting-room': {
      name: 'Sala de reuniones',
      title: 'Planifica tu primera sala híbrida',
      summary: 'Empieza con una sala y prueba la configuración antes de aplicarla al resto.',
      checks: [
        'Confirma la distribución de la sala y el número de plazas.',
        'Comprueba las conexiones de audio y vídeo del ordenador anfitrión.',
        'Haz una llamada de prueba con alguien que se conecte a distancia.',
      ],
      link: 'Abrir la guía de la sala piloto',
    },
    desk: {
      name: 'Escritorio',
      title: 'Prepara un escritorio con un solo cable',
      summary: 'Comprueba qué admite tu portátil antes de elegir una base USB-C.',
      checks: [
        'Comprueba si tu puerto USB-C admite salida de vídeo.',
        'Revisa cuánta potencia necesita el portátil para cargarse.',
        'Haz una lista de las pantallas y los periféricos que quieres conectar.',
      ],
      link: 'Abrir la guía de configuración',
    },
  },
  en: {
    open: 'Help me choose',
    loading: 'Finding recommendations…',
    close: 'Close',
    marker: 'Personalized content',
    chooser: 'What are you setting up?',
    chooserHelp: 'Choose a starting point to check what gear and connections you need.',
    'meeting-room': {
      name: 'Meeting room',
      title: 'Plan your first hybrid room',
      summary: 'Start with one room and test the setup before repeating it.',
      checks: [
        'Confirm the room layout and number of seats.',
        'Check the host computer’s audio and video connections.',
        'Run a test call with someone joining remotely.',
      ],
      link: 'Open the meeting-room pilot guide',
    },
    desk: {
      name: 'Desk',
      title: 'Set up a one-cable workspace',
      summary: 'Check what your laptop supports before choosing a USB-C dock.',
      checks: [
        'Check whether your USB-C port supports video output.',
        'Check how much power your laptop needs to charge.',
        'List the displays and peripherals you want to connect.',
      ],
      link: 'Open the setup guide',
    },
  },
};

const friendlyId = process.env.NEXT_PUBLIC_SITECORE_PERSONALIZE_SETUP_ASSISTANT_FRIENDLY_ID?.trim();
const contextId = process.env.NEXT_PUBLIC_SITECORE_EDGE_CONTEXT_ID;
const siteName = process.env.NEXT_PUBLIC_DEFAULT_SITE_NAME;

type SetupDecision = {
  variantKey: 'meeting_room_interest' | 'desk_setup_interest';
  content: {
    title: string;
    intro: string;
    checklist: string[];
    primaryCta: { label: string; href: string };
  };
};

function object(value: unknown): Record<string, unknown> {
  return value && typeof value === 'object' ? value as Record<string, unknown> : {};
}

function hasText(value: unknown): value is string {
  return typeof value === 'string' && value.trim().length > 0;
}

function readDecision(value: unknown, locale: Locale): SetupDecision | undefined {
  const response = object(value);
  const { schemaVersion, action, variantKey } = response;
  if (schemaVersion !== 1 || action !== 'open_setup_assistant' || response.locale !== locale ||
      (variantKey !== 'meeting_room_interest' && variantKey !== 'desk_setup_interest')) return;
  const { title, intro, checklist, primaryCta } = object(response.content);
  const { label, href } = object(primaryCta);
  const articlePath = new RegExp(`^/${locale}/resources/[a-z0-9-]+/[a-z0-9-]+$`);
  if (!hasText(title) || !hasText(intro) || !Array.isArray(checklist) || !checklist.length ||
      !checklist.every(hasText) || !hasText(label) || !hasText(href) || !articlePath.test(href)) return;
  return { variantKey, content: { title, intro, checklist, primaryCta: { label, href } } };
}

export function SetupAssistant({ locale, scenario }: {
  locale: Locale;
  scenario?: keyof typeof guidePaths | 'chooser';
}) {
  const id = useId();
  const dialog = useRef<HTMLDialogElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const text = copy[locale];
  const [decision, setDecision] = useState<SetupDecision>();
  const [opening, setOpening] = useState(false);
  const sample = scenario && scenario !== 'chooser' ? text[scenario] : undefined;
  const guide = (key: keyof typeof guidePaths) => `/${locale}/resources/${guidePaths[key]}`;
  const content = decision?.content ?? (sample && scenario && scenario !== 'chooser' ? {
    title: sample.title, intro: sample.summary, checklist: sample.checks,
    primaryCta: { label: sample.link, href: guide(scenario) },
  } : undefined);
  const context = { channel: 'WEB', currency: 'USD', language: locale.toUpperCase(), page: 'business' } as const;

  useEffect(() => {
    const previewDialog = dialog.current;
    if (scenario && previewDialog && !previewDialog.open) previewDialog.showModal();
  }, [scenario]);

  async function report(type: string, variantKey: string) {
    try {
      if (await initializeDemoAnalytics()) {
        await event({ ...context, type: `SIGNAL_DESK.${type}`, extensionData: { variantKey } });
      }
    } catch (error) {
      console.debug('Signal & Desk setup assistant could not send an event', error);
    }
  }

  async function open() {
    if (opening || dialog.current?.open) return;
    if (scenario) {
      dialog.current?.showModal();
      return;
    }
    setOpening(true);
    let match: SetupDecision | undefined;
    try {
      if (friendlyId && contextId && siteName && await initializeDemoAnalytics()) {
        const browserId = getClientId();
        if (browserId) {
          const endpoint = new URL('https://edge-platform.sitecorecloud.io/v1/personalize/v2/callFlows');
          endpoint.searchParams.set('siteId', siteName);
          const response = await fetch(endpoint, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              Accept: 'application/json',
              'x-sitecore-contextid': contextId,
            },
            body: JSON.stringify({
              browserId, friendlyId, clientKey: '', pointOfSale: siteName,
              channel: context.channel, currencyCode: context.currency, language: context.language,
              params: { locale },
            }),
            signal: AbortSignal.timeout(2000),
          });
          if (response.ok) match = readDecision(await response.json(), locale);
        }
      }
    } catch (error) {
      console.debug('Signal & Desk setup assistant could not retrieve a decision', error);
    } finally {
      setDecision(match);
      setOpening(false);
      if (dialog.current) {
        dialog.current.showModal();
        void report('setup_assistant_open', match?.variantKey ?? 'chooser');
      }
    }
  }

  return <>
    <button ref={trigger} type="button" className="button setup-preview-trigger"
      aria-haspopup="dialog" aria-controls={id} aria-busy={opening || undefined} onClick={open}>
      {opening && <Spinner />}
      {opening ? text.loading : text.open}
    </button>
    <dialog id={id} ref={dialog} className="setup-preview-dialog" aria-labelledby={`${id}-title`}
      aria-describedby={`${id}-summary`} onClose={() => trigger.current?.focus()}>
      <div className="setup-preview-heading">
        <button type="button" className="header-icon search-close" aria-label={text.close}
          onClick={() => dialog.current?.close()}>×</button>
        {content && <span className="personalized-content-label">{text.marker}</span>}
        <h2 id={`${id}-title`}>{content?.title ?? text.chooser}</h2>
        <p id={`${id}-summary`}>{content?.intro ?? text.chooserHelp}</p>
      </div>
      <div className="setup-preview-body">
        {!content ? <div className="setup-preview-choices">
          <NavigationLink href={guide('desk')} className="button"
            onClick={() => !scenario && void report('setup_assistant_guide_click', 'chooser')}>{text.desk.name}</NavigationLink>
          <NavigationLink href={guide('meeting-room')} className="button"
            onClick={() => !scenario && void report('setup_assistant_guide_click', 'chooser')}>{text['meeting-room'].name}</NavigationLink>
        </div> : <>
          <ol>{content.checklist.map((check, index) => <li key={index}>{check}</li>)}</ol>
          <NavigationLink href={content.primaryCta.href} className="button"
            onClick={() => decision && void report('setup_assistant_guide_click', decision.variantKey)}>
            {content.primaryCta.label}
          </NavigationLink>
        </>}
      </div>
    </dialog>
  </>;
}
