export function getClientIp(request) {
  const edgeIp =
    request.headers.get("x-vercel-forwarded-for") ||
    request.headers.get("cf-connecting-ip") ||
    request.headers.get("x-real-ip");

  if (edgeIp) {
    return edgeIp.split(",")[0].trim();
  }

  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    return forwarded.split(",")[0].trim();
  }

  return "unknown";
}

export function createRateLimiter({ maxAttempts, windowMs }) {
  const map = new Map();

  return function isLimited(key) {
    const now = Date.now();
    if (map.size > 5000) {
      for (const [k, v] of map.entries()) {
        if (now - v.windowStart > windowMs) map.delete(k);
      }
    }

    const entry = map.get(key);
    if (!entry || now - entry.windowStart > windowMs) {
      map.set(key, { windowStart: now, count: 1 });
      return false;
    }

    if (entry.count >= maxAttempts) {
      return true;
    }

    entry.count += 1;
    return false;
  };
}

export function verifySameOrigin(request) {
  const fetchSite = request.headers.get("sec-fetch-site");
  if (fetchSite && fetchSite !== "same-origin" && fetchSite !== "none") {
    return false;
  }

  const origin = request.headers.get("origin");
  if (!origin) return true;

  const host =
    request.headers.get("x-forwarded-host") || request.headers.get("host");
  if (!host) return false;

  try {
    const parsed = new URL(origin);
    return parsed.host === host;
  } catch {
    return false;
  }
}
