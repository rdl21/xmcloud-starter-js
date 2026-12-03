'use client';

import { useId } from 'react';
import { useFormStatus } from 'react-dom';
import { simulateCartAbandonment } from '../../app/[locale]/actions';
import type { Locale } from '../../lib/content';
import { PendingButton } from './PendingButton';

const copy = {
  es: {
    label: 'Solo para la demo',
    action: 'Simular carrito abandonado',
    help: 'Envía un evento de carrito abandonado a Sitecore para ejecutar la acción configurada. Si Sitecore acepta el evento, se vaciará tu carrito.',
    sending: 'Enviando el evento de prueba…',
    sent: 'Sitecore ha aceptado el evento de prueba y tu carrito se ha vaciado.',
    reference: 'Carrito de prueba',
    unavailable: 'La analítica de Sitecore aún no está disponible en este navegador. Recarga la página y vuelve a intentarlo.',
    empty: 'Añade un producto al carrito para ejecutar la simulación.',
    failed: 'No se ha podido enviar el evento. Vuelve a intentarlo.',
  },
  en: {
    label: 'Demo only',
    action: 'Simulate abandoned cart',
    help: 'Sends an abandoned-cart event to Sitecore so it can run the configured action. If Sitecore accepts the event, your cart will be cleared.',
    sending: 'Sending the test event…',
    sent: 'Sitecore accepted the test event and your cart has been cleared.',
    reference: 'Demo cart',
    unavailable: 'Sitecore analytics is not available in this browser yet. Reload the page and try again.',
    empty: 'Add a product to your cart to run the simulation.',
    failed: 'The event could not be sent. Try again.',
  },
};

export function CartAbandonmentDemo({ locale, status }: { locale: Locale; status?: string | string[] }) {
  const t = copy[locale];
  const helpId = useId();

  return <form className="cart-abandonment-demo" action={simulateCartAbandonment.bind(null, locale)}>
    <p className="cart-abandonment-demo-label"><span aria-hidden="true">ⓘ</span> {t.label}</p>
    <p id={helpId}>{t.help}</p>
    <PendingButton className="cart-abandonment-demo-button" aria-describedby={helpId}>{t.action}</PendingButton>
    <CartAbandonmentFeedback locale={locale} status={status} />
  </form>;
}

export function CartAbandonmentFeedback({ locale, status, cartId }: {
  locale: Locale; status?: string | string[]; cartId?: string | string[];
}) {
  const { pending } = useFormStatus();
  const t = copy[locale];
  const result = (['sent', 'unavailable', 'empty', 'failed'] as const).find((value) => value === status);
  const showReference = result === 'sent' && typeof cartId === 'string' && /^demo-cart-\d{9}$/.test(cartId);

  return (
    <div role="status" aria-atomic="true">
      {pending ? <p>{t.sending}</p> : result && <p className="cart-abandonment-result" data-status={result}>
        {t[result]} {showReference && <strong>{t.reference} {cartId}.</strong>}
      </p>}
    </div>
  );
}
