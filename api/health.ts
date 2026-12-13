import crypto from 'node:crypto';
import type { IncomingMessage, ServerResponse } from 'node:http';

const COUNTRY_TO_SPEECH_LOCALE: Record<string, string> = {
  ID: 'id-ID',
  MY: 'ms-MY',
  SG: 'en-SG',
  BN: 'ms-BN',
  SA: 'ar-SA',
  AE: 'ar-AE',
  EG: 'ar-EG',
  QA: 'ar-QA',
  KW: 'ar-KW',
  BH: 'ar-BH',
  OM: 'ar-OM',
  JO: 'ar-JO',
  LB: 'ar-LB',
  IQ: 'ar-IQ',
  MA: 'ar-MA',
  DZ: 'ar-DZ',
  TN: 'ar-TN',
  US: 'en-US',
  GB: 'en-GB',
  AU: 'en-AU',
  CA: 'en-CA',
  NZ: 'en-NZ',
  IE: 'en-IE',
  NL: 'nl-NL',
  BE: 'nl-BE',
  DE: 'de-DE',
  AT: 'de-AT',
  CH: 'de-CH',
  FR: 'fr-FR',
  ES: 'es-ES',
  MX: 'es-MX',
  AR: 'es-AR',
  IT: 'it-IT',
  TR: 'tr-TR',
  RU: 'ru-RU',
  JP: 'ja-JP',
  KR: 'ko-KR',
  CN: 'zh-CN',
  TW: 'zh-TW',
  HK: 'zh-HK',
  IN: 'hi-IN',
  PK: 'ur-PK',
  TH: 'th-TH',
  VN: 'vi-VN',
  PH: 'fil-PH',
  IR: 'fa-IR',
  PT: 'pt-PT',
  BR: 'pt-BR',
  PL: 'pl-PL',
  SE: 'sv-SE',
  UZ: 'uz-UZ',
};

function sendJson(res: ServerResponse, statusCode: number, data: Record<string, unknown>): void {
  res.statusCode = statusCode;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.end(JSON.stringify(data));
}

export default async function handler(req: IncomingMessage, res: ServerResponse): Promise<void> {
  const url = new URL(req.url || '/api/health', 'http://localhost');
  const routeParam = url.searchParams.get('route');

  if (url.pathname === '/api/client-ip' || routeParam === 'client-ip') {
    const rawForwarded = String(req.headers['x-forwarded-for'] || '');
    const candidateIp = (
      rawForwarded.split(',')[0] ||
      req.socket?.remoteAddress ||
      '127.0.0.1'
    )
      .trim()
      .replace(/^::ffff:/, '');
    const ipSeed = crypto.createHash('sha256').update(candidateIp).digest('hex').slice(0, 16);
    sendJson(res, 200, { ipSeed });
    return;
  }

  if (url.pathname === '/api/device-locale' || routeParam === 'device-locale') {
    const headerCountry = String(
      req.headers['cf-ipcountry'] ||
        req.headers['x-vercel-ip-country'] ||
        req.headers['x-appengine-country'] ||
        req.headers['x-country-code'] ||
        ''
    )
      .trim()
      .toUpperCase();

    let countryCode =
      /^[A-Z]{2}$/.test(headerCountry) && headerCountry !== 'XX' && headerCountry !== 'T1'
        ? headerCountry
        : '';

    const rawForwarded = String(req.headers['x-forwarded-for'] || '');
    const candidateIp = (rawForwarded.split(',')[0] || req.socket?.remoteAddress || '')
      .trim()
      .replace(/^::ffff:/, '');
    const isPrivateIp =
      !candidateIp ||
      candidateIp === '127.0.0.1' ||
      candidateIp === '::1' ||
      candidateIp.startsWith('10.') ||
      candidateIp.startsWith('192.168.') ||
      /^172\.(1[6-9]|2\d|3[01])\./.test(candidateIp);

    if (!countryCode && !isPrivateIp) {
      try {
        const geoRes = await fetch(
          `https://ipwho.is/${encodeURIComponent(candidateIp)}?fields=success,country_code`,
          { signal: AbortSignal.timeout(1500) }
        );
        if (geoRes.ok) {
          const geoData = (await geoRes.json().catch(() => null)) as {
            success?: boolean;
            country_code?: string;
          } | null;
          if (
            geoData?.success &&
            typeof geoData.country_code === 'string' &&
            /^[A-Z]{2}$/i.test(geoData.country_code)
          ) {
            countryCode = geoData.country_code.toUpperCase();
          }
        }
      } catch {
        // Fall back to Accept-Language
      }
    }

    const acceptLangHeader = String(req.headers['accept-language'] || '');
    const primaryAcceptLang = acceptLangHeader.split(',')[0]?.split(';')[0]?.trim() || '';
    const resolvedLocale =
      (countryCode && COUNTRY_TO_SPEECH_LOCALE[countryCode]) ||
      (/^[a-z]{2,3}(-[a-zA-Z0-9]{2,4})?$/.test(primaryAcceptLang) ? primaryAcceptLang : '') ||
      'en-US';

    sendJson(res, 200, {
      countryCode: countryCode || null,
      locale: resolvedLocale,
    });
    return;
  }

  sendJson(res, 200, {
    status: 'ok',
    geminiConfigured: Boolean(process.env.GEMINI_API_KEY?.trim() || process.env.API_KEY?.trim()),
    piPaymentsConfigured: Boolean(process.env.PI_NETWORK_API_KEY?.trim()),
  });
}
