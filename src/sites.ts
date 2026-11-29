export const SITE_SOURCES = {
  "sharifsells.com": {
    source: "Sharifsells.com AI Chat",
    sourceRecruiting: "Sharifsells.com AI Chat Recruiting",
  },
  "theunifyteam.com": {
    source: "TheUnifyTeam.com AI Chat",
    sourceRecruiting: "TheUnifyTeam.com AI Chat Recruiting",
  },
  "stunningnjhomes.com": {
    source: "StunningNJHomes.com AI Chat",
    sourceRecruiting: "StunningNJHomes.com AI Chat Recruiting",
  },
} as const;

export type SiteHost = keyof typeof SITE_SOURCES;

export function canonicalSiteHost(hostname: string | undefined): SiteHost | undefined {
  if (!hostname) return undefined;
  const host = hostname.toLowerCase().replace(/^www\./, "");
  if (host in SITE_SOURCES) return host as SiteHost;
  return undefined;
}

export function hostnameFrom(value: string | null | undefined): string | undefined {
  if (!value) return undefined;
  try {
    return new URL(value).hostname.toLowerCase();
  } catch {
    return undefined;
  }
}

export type SiteAttribution = {
  /** Brand host used for the Follow Up Boss source. Absent for localhost and other non-sites. */
  site?: SiteHost;
  /** Host written into the lead note. */
  host?: string;
};

/**
 * Origin wins. Referer is the fallback when Origin is missing or is not one of the three sites
 * (local preview). The page URL is the last fallback.
 */
export function attributionFromRequest(request: Request, pageUrl?: string): SiteAttribution {
  const originHost = hostnameFrom(request.headers.get("Origin"));
  const originSite = canonicalSiteHost(originHost);
  if (originSite) return { site: originSite, host: originSite };

  const refererHost = hostnameFrom(request.headers.get("Referer"));
  const refererSite = canonicalSiteHost(refererHost);
  if (refererSite) return { site: refererSite, host: refererSite };

  const pageHost = hostnameFrom(pageUrl);
  const pageSite = canonicalSiteHost(pageHost);
  if (pageSite) return { site: pageSite, host: pageSite };

  return { host: originHost || refererHost || pageHost };
}
