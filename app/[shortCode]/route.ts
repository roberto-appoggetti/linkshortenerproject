import { after, type NextRequest } from 'next/server';
import { getLinkByShortCode, recordLinkClick } from '@/data/links';

function isRedirectableUrl(value: string): boolean {
  try {
    const { protocol } = new URL(value);
    return protocol === 'http:' || protocol === 'https:';
  } catch {
    return false;
  }
}

export async function GET(
  request: NextRequest,
  ctx: RouteContext<'/[shortCode]'>,
) {
  const { shortCode } = await ctx.params;

  const link = await getLinkByShortCode(shortCode);

  if (!link || !isRedirectableUrl(link.originalUrl)) {
    return new Response('Not found', { status: 404 });
  }

  const country = request.headers.get('x-vercel-ip-country');

  // Record the click after the response is sent so it never delays the redirect
  after(async () => {
    try {
      await recordLinkClick(link.id, {
        referrer: request.headers.get('referer'),
        userAgent: request.headers.get('user-agent'),
        country: country?.length === 2 ? country.toUpperCase() : null,
      });
    } catch (error) {
      console.error('Failed to record link click', error);
    }
  });

  // Temporary redirect so browsers don't cache it and skip click tracking
  return Response.redirect(link.originalUrl, 307);
}
