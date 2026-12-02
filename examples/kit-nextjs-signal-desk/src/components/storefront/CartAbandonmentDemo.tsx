'use client';

import { useActionState, useId } from 'react';
import { simulateCartAbandonment } from '../../app/[locale]/actions';
import type { Locale } from '../../lib/content';
import { PendingButton } from './PendingButton';

const copy = {
  es: {
    label: 'Solo para la demo',
    action: 'Simular carrito abandonado',
    help: 'Simula el aviso que enviaría el sistema de comercio al detectar un carrito abandonado. Sitecore ejecuta la acción configurada, como llamar a un webhook o enviar un correo. Tu carrito se conserva.',
    sent: 'Sitecore ha recibido el evento de prueba.',
    unavailable: 'La analítica de Sitecore aún no está disponible en este navegador.',
    empty: 'Añade un producto al carrito para ejecutar la simulación.',
    failed: 'No se ha podido enviar el evento. Vuelve a intentarlo.',
  },
  en: {
    label: 'Demo only',
    action: 'Simulate abandoned cart',
    help: 'Simulates the signal a commerce system sends when it detects an abandoned cart. Sitecore runs the configured action, such as calling a webhook or sending an email. Your cart stays intact.',
    sent: 'Sitecore received the test event.',
    unavailable: 'Sitecore analytics is not available in this browser yet.',
    empty: 'Add a product to your cart to run the simulation.',
    failed: 'The event could not be sent. Try again.',
  },
};

export function CartAbandonmentDemo({ locale }: { locale: Locale }) {
  const t = copy[locale];
  const helpId = useId();
  const [status, submit] = useActionState(async () => simulateCartAbandonment(locale), null);

  return <form className="cart-abandonment-demo" action={submit}>
    <p className="cart-abandonment-demo-label"><span aria-hidden="true">ⓘ</span> {t.label}</p>
    <p id={helpId}>{t.help}</p>
    <PendingButton className="cart-abandonment-demo-button" aria-describedby={helpId}>{t.action}</PendingButton>
    <div role="status">{status && <p>{t[status]}</p>}</div>
  </form>;
}
