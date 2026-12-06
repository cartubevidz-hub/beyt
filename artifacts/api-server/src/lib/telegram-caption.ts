function normalizeDigits(text: string): string {
  return text.replace(/[٠-٩]/g, (digit) => String("٠١٢٣٤٥٦٧٨٩".indexOf(digit)));
}

function numberFrom(text: string, patterns: RegExp[]): number | undefined {
  for (const pattern of patterns) {
    const match = pattern.exec(text);
    if (!match) continue;
    const value = Number((match[1] ?? "").replaceAll(",", ""));
    if (Number.isFinite(value)) return value;
  }
  return undefined;
}

function parseFormattedAmount(raw: string): number | undefined {
  const amount = raw
    .trim()
    .replace(/[\s\u00a0\u202f]/g, "")
    .replace(/\u066c/g, ",")
    .replace(/\u066b/g, ".");
  const lastComma = amount.lastIndexOf(",");
  const lastDot = amount.lastIndexOf(".");
  const hasComma = lastComma >= 0;
  const hasDot = lastDot >= 0;
  let normalized = amount;

  if (hasComma && hasDot) {
    const decimalIndex = Math.max(lastComma, lastDot);
    const decimalPlaces = amount.length - decimalIndex - 1;
    if (decimalPlaces === 1 || decimalPlaces === 2) {
      const whole = amount.slice(0, decimalIndex).replace(/[,.]/g, "");
      const fraction = amount.slice(decimalIndex + 1);
      normalized = `${whole}.${fraction}`;
    } else {
      normalized = amount.replace(/[,.]/g, "");
    }
  } else if (hasComma || hasDot) {
    const separator = hasComma ? "," : ".";
    const pieces = amount.split(separator);
    const fraction = pieces.at(-1) ?? "";
    const isGroupedThousands = pieces.length > 2 || fraction.length === 3;
    normalized = isGroupedThousands
      ? pieces.join("")
      : `${pieces.slice(0, -1).join("")}.${fraction}`;
  }

  const value = Number(normalized);
  return Number.isFinite(value) ? value : undefined;
}

function rentFrom(text: string): number | undefined {
  const amount = "([0-9][0-9\\s,.\\u066c\\u066b]*)";
  const currencyBeforeAmount = "(?:\\bEGP(?:\\b|(?=[0-9]))|\\bE\\.G\\.P\\.?|\\bL\\.E\\.?|\\bLE\\b|\\bEgyptian\\s+pounds?\\b|جنيه)";
  const currencyAfterAmount = "(?:EGP\\b|E\\.G\\.P\\.?|L\\.E\\.?|LE\\b|Egyptian\\s+pounds?\\b|جنيه)";
  const patterns = [
    new RegExp(`${currencyBeforeAmount}\\s*[:=-]?\\s*${amount}`, "i"),
    new RegExp(`${amount}\\s*${currencyAfterAmount}`, "i"),
  ];

  for (const pattern of patterns) {
    const match = pattern.exec(text);
    if (!match?.[1]) continue;
    const value = parseFormattedAmount(match[1]);
    if (value !== undefined) return value;
  }
  return undefined;
}

function cleanLocation(value: string): string {
  return value
    .trim()
    .replace(/\bhay\s*[- ]?\s*(\d+)\b/gi, "Hay $1")
    .replace(/\s+/g, " ")
    .split(" ")
    .map((word) => word ? `${word[0].toUpperCase()}${word.slice(1).toLowerCase()}` : word)
    .join(" ");
}

function getLocation(text: string, firstLine: string): { area: string; nearby: string } {
  const labeledLocation = text.match(/\b(?:area|location|district)\s*[:=-]\s*([^,\n|;]+)/i)?.[1];
  const locationText = labeledLocation
    ?? firstLine.match(/\b(?:in|at)\s+([^,\n|;]+)/i)?.[1]
    ?? "";
  const proximity = locationText.match(/^(.*?)(?:\s+(?:close to|near|beside|next to)\s+(.+))$/i);
  const area = cleanLocation(proximity?.[1] ?? locationText);
  const nearby = proximity?.[2] ? cleanLocation(proximity[2]) : "";
  return { area, nearby };
}

function getPropertyType(text: string): string {
  if (/\b(?:apartment|flat)\b/i.test(text) || /شقة/.test(text)) return "apartment";
  if (/\bvilla\b/i.test(text) || /فيلا/.test(text)) return "villa";
  if (/\bhouse\b/i.test(text) || /منزل/.test(text)) return "house";
  if (/\bstudio\b/i.test(text) || /استوديو/.test(text)) return "studio";
  return "rental";
}

function getFloor(text: string): number | undefined {
  const numericFloor = numberFrom(text, [
    /(?:floor|fl\.?|level)\s*(?:no\.?\s*)?(\d+)/i,
    /(\d+)(?:st|nd|rd|th)?\s+(?:floor|fl\.?)\b/i,
    /(?:الدور|طابق)\s*(\d+)/i,
  ]);
  if (numericFloor !== undefined) return numericFloor;

  const ordinal = text.match(/\b(first|second|third|fourth|fifth|sixth|seventh|eighth|ninth|tenth)\s+floor\b/i)?.[1]?.toLowerCase();
  const ordinals: Record<string, number> = {
    first: 1, second: 2, third: 3, fourth: 4, fifth: 5,
    sixth: 6, seventh: 7, eighth: 8, ninth: 9, tenth: 10,
  };
  return ordinal ? ordinals[ordinal] : undefined;
}

function getExtraDetails(lines: string[]): string[] {
  const knownDetails = [
    /\b\d+\s*(?:bedrooms?|beds?|br|غرف(?:ة)?(?:\s*نوم)?)\b/gi,
    /\b(?:bedrooms?|beds?|br)\s*[:=-]?\s*\d+\b/gi,
    /\b\d+\s*(?:bathrooms?|baths?|حمام)\b/gi,
    /\b(?:bathrooms?|baths?|حمام)\s*[:=-]?\s*\d+\b/gi,
    /\b\d+(?:[.,]\d+)?\s*(?:m²|m2|sqm|sq\.?\s*m|meters?\s*square)\b/gi,
    /\b\d+\s*(?:st|nd|rd|th)?\s*(?:floor|fl\.?|level)\b/gi,
    /\b(?:floor|fl\.?|level)\s*(?:no\.?\s*)?\d+\b/gi,
    /\b(?:furnished|unfurnished|short[\s-]?term|wifi|wi[\s-]?fi|internet|ac|air[\s-]?conditioning|air[\s-]?conditioned|elevator|lift)\b/gi,
    /\b(?:available\s*(?:now|immediately)?|ready\s*(?:now)?|immediately)\b/gi,
    /(?:EGP|E\.G\.P\.?|LE|L\.E\.?|Egyptian pounds?|جنيه)\s*[\d,]+(?:\.\d+)?/gi,
    /[\d,]+(?:\.\d+)?\s*(?:EGP|E\.G\.P\.?|LE|L\.E\.?|Egyptian pounds?|جنيه)/gi,
    /\b(?:area|location|district)\s*[:=-]\s*[^,\n|;]+/gi,
  ];
  const filler = /\b(?:and|with|of|on|the|from|per|month|monthly|rent|available|now|floor|bedroom|bedrooms|bathroom|bathrooms|bed|beds|bath|baths|br|sqm|wifi|internet|air|conditioning|ac|elevator|lift|furnished|unfurnished|apartment|flat|villa|house|studio|rental|in|at|near|close|to|beside|next|located|area|location|district|egp|le|egyptian|pounds)\b/gi;

  return lines.flatMap((line) => {
    let remainder = line;
    for (const pattern of knownDetails) remainder = remainder.replace(pattern, " ");
    remainder = remainder.replace(/\b\d+(?:st|nd|rd|th)?\b/g, " ").replace(filler, " ");
    remainder = remainder.replace(/[^\p{L}\p{N}]+/gu, " ").trim();
    return remainder ? [line.replace(/\s+/g, " ").trim().replace(/[.!]+$/, "")] : [];
  });
}

function formatMoney(value: number): string {
  return new Intl.NumberFormat("en-GB", { maximumFractionDigits: 2 }).format(value);
}

function formatOrdinal(value: number): string {
  const remainder = value % 100;
  const suffix = remainder >= 11 && remainder <= 13
    ? "th"
    : value % 10 === 1
      ? "st"
      : value % 10 === 2
        ? "nd"
        : value % 10 === 3
          ? "rd"
          : "th";
  return `${value}${suffix}`;
}

export function parseTelegramListingCaption(
  text: string,
  listingId: string,
  sourceUrl?: string,
): Record<string, unknown> {
  const normalized = normalizeDigits(text).trim();
  const lines = normalized.split(/\r?\n/).map((line) => line.trim()).filter(Boolean);
  const firstLine = lines[0] ?? "";
  const { area, nearby } = getLocation(normalized, firstLine);
  const bedrooms = numberFrom(normalized, [
    /(\d+)\s*(?:bedrooms?|beds?|br)\b/i,
    /(?:bedrooms?|beds?|br)\s*[:=-]?\s*(\d+)/i,
    /(\d+)\s*غرف(?:ة)?(?:\s*نوم)?/i,
  ]);
  const bathrooms = numberFrom(normalized, [
    /(\d+)\s*(?:bathrooms?|baths?)\b/i,
    /(?:bathrooms?|baths?)\s*[:=-]?\s*(\d+)/i,
    /(\d+)\s*حمام/i,
  ]);
  const rent = rentFrom(normalized);
  const sqm = numberFrom(normalized, [
    /(\d+(?:\.\d+)?)\s*(?:m²|m2|sqm|sq\.?\s*m|meters?\s*square|متر(?:\s*مربع)?)/i,
  ]);
  const floor = getFloor(normalized);
  const furnished = /\bfurnished\b|مفروش/i.test(normalized);
  const shortTerm = /\bshort[\s-]?term\b|إيجار\s*قصير/i.test(normalized);
  const internetIncluded = /\bwi[\s-]?fi\b|\binternet\b|إنترنت/i.test(normalized);
  const airConditioning = /\b(?:ac|air[\s-]?condition(?:ed|ing)?)\b|تكييف/i.test(normalized);
  const elevator = /\belevator\b|\blift\b|مصعد|أسانسير/i.test(normalized);
  const availableNow = /\bavailable\s*(?:now|immediately)\b|\bready\s*now\b|\bimmediately\b/i.test(normalized);
  const propertyType = getPropertyType(normalized);
  const propertyLabel = propertyType === "rental" ? "rental" : propertyType;
  const bedroomLabel = bedrooms === 0
    ? "studio"
    : bedrooms !== undefined
      ? `${bedrooms}-bedroom`
      : "";
  const furnishedLabel = furnished ? "Furnished " : "";
  const titleParts = [furnishedLabel.trim(), bedroomLabel, propertyLabel].filter(Boolean);
  const titleCore = titleParts.join(" ");
  const title = `${titleCore || "Rental listing"}${area ? ` in ${area}` : ""}`.slice(0, 120);

  const summaryParts: string[] = [];
  const lead = [
    furnished ? "A furnished" : "A",
    bedroomLabel,
    propertyType === "rental" ? "rental property" : propertyType,
  ].filter(Boolean).join(" ");
  summaryParts.push(`${lead}${area ? ` in ${area}` : ""}${nearby ? `, near ${nearby}` : ""}.`);

  const includedDetails: string[] = [];
  if (bathrooms !== undefined) includedDetails.push(`${bathrooms} ${bathrooms === 1 ? "bathroom" : "bathrooms"}`);
  if (sqm) includedDetails.push(`${formatMoney(sqm)} m²`);
  if (internetIncluded) includedDetails.push("Wi-Fi");
  if (airConditioning) includedDetails.push("air conditioning");
  if (includedDetails.length) summaryParts.push(`It includes ${includedDetails.join(", ").replace(/, ([^,]*)$/, " and $1")}.`);

  if (floor !== undefined || elevator) {
    const floorPhrase = floor !== undefined ? `on the ${formatOrdinal(floor)} floor` : "";
    const elevatorPhrase = elevator ? "with elevator access" : "";
    const locationDetails = [floorPhrase, elevatorPhrase].filter(Boolean).join(" ");
    summaryParts.push(`Located ${locationDetails}.`);
  }
  if (availableNow && rent !== undefined) {
    summaryParts.push(`Available now for EGP ${formatMoney(rent)} per month.`);
  } else if (rent !== undefined) {
    summaryParts.push(`Monthly rent is EGP ${formatMoney(rent)}.`);
  } else if (availableNow) {
    summaryParts.push("Available now.");
  }

  const extraDetails = getExtraDetails(lines.slice(1));
  if (extraDetails.length) summaryParts.push(`Additional details: ${extraDetails.join("; ")}.`);

  return {
    id: listingId,
    title: title || `Rental listing ${listingId.slice(-6)}`,
    area,
    neighborhood: area || "Other",
    monthlyRent: rent ?? 0,
    monthlyFees: 0,
    utilitiesEstimate: 0,
    brokerFee: "",
    bedrooms: bedrooms ?? 0,
    bathrooms: bathrooms ?? 0,
    sqm: sqm ?? 0,
    floor,
    furnished,
    shortTerm,
    internetIncluded,
    airConditioning,
    elevator,
    sampleOnly: false,
    images: [],
    summary: summaryParts.join(" ") || "Imported from Telegram. Review the listing details before publishing.",
    rules: [],
    ...(sourceUrl ? { sourceUrl } : {}),
    telegramSourceMessageIds: [],
    telegramMediaUniqueIds: [],
  };
}
