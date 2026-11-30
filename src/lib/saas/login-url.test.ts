import { describe, expect, it } from 'vitest';
import { buildSaasLoginUrl, extractClinicSlug } from './login-url';

describe('extractClinicSlug', () => {
  it('aceita o slug ou o link completo da clínica', () => {
    expect(extractClinicSlug('clinica-girassol')).toBe('clinica-girassol');
    expect(extractClinicSlug(' https://lumeclinicas.vercel.app/c/Clinica-Girassol ')).toBe('clinica-girassol');
  });

  it('recusa entradas que não são slug', () => {
    expect(extractClinicSlug('')).toBeNull();
    expect(extractClinicSlug('../admin')).toBeNull();
    expect(extractClinicSlug('clinica girassol')).toBeNull();
    expect(extractClinicSlug('javascript:alert(1)')).toBeNull();
    expect(extractClinicSlug('a'.repeat(61))).toBeNull();
  });
});

describe('buildSaasLoginUrl', () => {
  it('usa sempre a origem configurada, nunca um host vindo do usuário', () => {
    const slug = extractClinicSlug('https://site-malicioso.example/c/clinica-x');
    expect(buildSaasLoginUrl('https://lumeclinicas.vercel.app/qualquer', slug)).toBe('https://lumeclinicas.vercel.app/c/clinica-x');
    expect(buildSaasLoginUrl('https://lumeclinicas.vercel.app')).toBe('https://lumeclinicas.vercel.app/');
  });
});
