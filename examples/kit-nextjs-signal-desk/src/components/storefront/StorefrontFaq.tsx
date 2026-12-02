import { AppPlaceholder, RichText, Text } from '@sitecore-content-sdk/nextjs';
import { readEditableText } from '../../lib/sitecore';
import type { ContainerRenderingProps, DemoContentProps } from './DemoContent.props';

export function StorefrontFaq({ page, fields, params, rendering, componentMap }:
  ContainerRenderingProps & Pick<DemoContentProps, 'fields'>) {
  const editing = page.mode.isEditing;
  const heading = readEditableText(fields, 'Heading');
  const key = 'signal-desk-faq-questions';
  const dynamicName = `${key}-${params?.DynamicPlaceholderId ?? '0'}`;
  const name = rendering.placeholders?.[`${key}-{*}`] && !rendering.placeholders[dynamicName]
    ? `${key}-{*}` : dynamicName;
  if (!editing && !rendering.placeholders?.[name]?.length) return null;

  return <section className="storefront-faq">
    {heading && (editing || heading.value) && <Text tag="h2" field={heading} />}
    <AppPlaceholder name={name} rendering={rendering} page={page} componentMap={componentMap} />
  </section>;
}

export function StorefrontFaqQuestion({ page, fields }: DemoContentProps) {
  const question = readEditableText(fields, 'Question');
  const answer = readEditableText(fields, 'Answer');
  if (page.mode.isEditing) {
    return <div className="storefront-faq-edit">
      {fields ? <>
        <Text tag="h3" field={question} />
        <RichText field={answer} />
      </> : <p>{page.locale === 'es-ES'
        ? 'Selecciona o crea una pregunta frecuente.'
        : 'Select or create an FAQ question.'}</p>}
    </div>;
  }
  if (!question?.value.trim() || !answer?.value.trim()) return null;

  return <details>
    <summary>{question.value}</summary>
    <RichText field={answer} />
  </details>;
}
