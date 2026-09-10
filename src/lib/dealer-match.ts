type ZipDealer = {
  zip_prefixes: string[] | null;
  region?: string | null;
};

export function dealerZipScore(zip: string, dealer: ZipDealer) {
  const compact = zip.replace(/\D/g, "");
  if (compact.length < 3) return Number.POSITIVE_INFINITY;
  const prefixes = (dealer.zip_prefixes ?? []).filter(Boolean);
  const matched = prefixes.filter((prefix) => compact.startsWith(prefix));
  if (matched.length) {
    return -100 - Math.max(...matched.map((prefix) => prefix.length));
  }
  const region = regionFromZip(compact);
  if (region && dealer.region?.toLowerCase() === region.toLowerCase()) {
    return 0;
  }
  const zip3 = Number(compact.slice(0, 3));
  if (Number.isNaN(zip3) || !prefixes.length) return 50;
  const distance = Math.min(
    ...prefixes.map((prefix) => {
      const n = Number((prefix + "000").slice(0, 3));
      return Number.isNaN(n) ? Number.POSITIVE_INFINITY : Math.abs(zip3 - n);
    }),
  );
  return 10 + distance;
}

function regionFromZip(zip: string) {
  const digit = zip[0];
  if (digit === "0" || digit === "1") return "Northeast";
  if (digit === "2" || digit === "3") return "Southeast";
  if (digit === "4" || digit === "5" || digit === "6") return "Midwest";
  if (digit === "7" || digit === "8" || digit === "9") return "West";
  return null;
}

export function rankDealersByZip<T extends ZipDealer>(dealers: T[], zip: string) {
  return [...dealers].sort(
    (a, b) => dealerZipScore(zip, a) - dealerZipScore(zip, b),
  );
}

export function matchDealer<T extends ZipDealer>(
  dealers: T[],
  zip: string,
): T | null {
  return rankDealersByZip(dealers, zip)[0] ?? null;
}
