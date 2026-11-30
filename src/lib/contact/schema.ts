import { z } from 'zod';

// Sem JIT: o Zod testa `new Function` para compilar validadores, o que dispara
// uma violação de CSP (script-src sem 'unsafe-eval') no navegador.
z.config({ jitless: true });
import { interestOptions, stateCodes, teamSizeOptions } from './options';
import { formatBrazilianPhone, normalizeBrazilianPhone, sanitizeMultiline, sanitizeSingleLine } from './sanitize';

const singleLine = (label: string, min: number, max: number) =>
  z
    .string({ error: `Informe ${label}.` })
    .transform(sanitizeSingleLine)
    .pipe(
      z
        .string()
        .min(1, { error: `Informe ${label}.` })
        .min(min, { error: `Informe ${label} com pelo menos ${min} caracteres.` })
        .max(max, { error: `Use no máximo ${max} caracteres.` }),
    );

export const contactFormSchema = z.object({
  name: singleLine('seu nome', 2, 120),
  email: z
    .string({ error: 'Informe seu e-mail.' })
    .transform(value => sanitizeSingleLine(value).toLowerCase())
    .pipe(z.email({ error: 'Informe um e-mail válido.' }).max(254, { error: 'E-mail muito longo.' })),
  phone: z
    .string({ error: 'Informe um telefone.' })
    .transform(normalizeBrazilianPhone)
    .refine(digits => digits.length === 10 || digits.length === 11, { error: 'Informe o telefone com DDD.' })
    .transform(formatBrazilianPhone),
  clinicName: singleLine('o nome da clínica', 2, 160),
  city: singleLine('a cidade', 2, 100),
  state: z.enum(stateCodes, { error: 'Selecione o estado.' }),
  teamSize: z.enum(teamSizeOptions, { error: 'Selecione a quantidade de profissionais.' }),
  interest: z.enum(interestOptions, { error: 'Selecione o assunto.' }),
  message: z
    .string({ error: 'Escreva uma mensagem.' })
    .transform(sanitizeMultiline)
    .pipe(
      z
        .string()
        .min(1, { error: 'Escreva uma mensagem.' })
        .min(10, { error: 'Escreva uma mensagem com pelo menos 10 caracteres.' })
        .max(2000, { error: 'Use no máximo 2000 caracteres.' }),
    ),
  consent: z.literal(true, { error: 'É preciso autorizar o uso dos dados para retornarmos o contato.' }),
});

export type ContactFormInput = z.input<typeof contactFormSchema>;
export type ContactFormData = z.output<typeof contactFormSchema>;
export type ContactField = keyof ContactFormInput;

// Campos de proteção contra spam, enviados junto com o formulário.
export const contactSubmissionSchema = contactFormSchema.extend({
  website: z.string().max(200).optional().default(''),
  startedAt: z.number().int().nonnegative(),
});

export type FieldErrors = Partial<Record<ContactField, string>>;

export function collectFieldErrors(error: z.ZodError): FieldErrors {
  const result: FieldErrors = {};
  for (const issue of error.issues) {
    const field = issue.path[0];
    if (typeof field === 'string' && field in contactFormSchema.shape && !(field in result)) {
      result[field as ContactField] = issue.message;
    }
  }
  return result;
}
