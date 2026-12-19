import dayjs from "dayjs";
import "@/resources/dayjsAllLocales";
import relativeTime from "dayjs/plugin/relativeTime";
import browserUtil from "@/utils/browserUtil";

dayjs.extend(relativeTime);

function normalizeUtcDate(date) {
    if (typeof date === "string" && !date.endsWith("Z")) {
        return `${date}Z`;
    }
    return date;
}

// e.g. Thursday, July 9, 2026 at 2:47 PM
function fullDateFormatterWithoutTimeZone(date, locale) {
    if (!date || !locale) return "";

    return new Intl.DateTimeFormat(locale, {
        dateStyle: "full",
        timeStyle: "short"
    }).format(new Date(date));
}

// e.g. July 9, 2026 at 2:47 PM
function longDateFormatterWithoutTimeZone(date, locale) {
    if (!date || !locale) return "";

    return new Intl.DateTimeFormat(locale, {
        dateStyle: "long",
        timeStyle: "short"
    }).format(new Date(date));
}

// e.g. Thursday, July 9, 2026 at 2:47 PM
function fullDateFormatterWithBrowserTimeZone(date, locale) {
    if (!date || !locale) return "";
    // User's browser time zone
    const timeZone = browserUtil.getUserBrowserTimeZone();
    return new Intl.DateTimeFormat(locale, {
        dateStyle: "full",
        timeStyle: "short",
        timeZone
    }).format(new Date(normalizeUtcDate(date)));
}

// e.g. July 9, 2026 at 2:47 PM
function longDateFormatterWithBrowserTimeZone(date, locale) {
    if (!date || !locale) return "";
    // User's browser time zone
    const timeZone = browserUtil.getUserBrowserTimeZone();
    return new Intl.DateTimeFormat(locale, {
        dateStyle: "long",
        timeStyle: "short",
        timeZone
    }).format(new Date(normalizeUtcDate(date)));
}

// e.g. 3 hours ago
function relativeDateFormatter(date, locale, firstLetterUpperCase) {
    if (!date || !locale) return "";
    let result = dayjs(normalizeUtcDate(date)).locale(locale).fromNow();
    if (firstLetterUpperCase) return result.replace(/^\p{L}/u, (c) => c.toLocaleUpperCase(locale));
    return result;
}

function buildPickupOrDeliveryScheduledDateTime(data) {
  if (data.pickupOrDeliveryOption !== "SCHEDULED") return null;
  if (!data.scheduledDate || !data.scheduledTime) return null;
  const [hours, minutes] = data.scheduledTime.split(":").map(Number);
  if (isNaN(hours) || isNaN(minutes)) return null; // safety check
  return data.scheduledDate
    .set({
      hour: hours,
      minute: minutes,
      second: 0,
      millisecond: 0,
    })
    .toFormat("yyyy-MM-dd'T'HH:mm:ss.SSS");
}


export default { fullDateFormatterWithoutTimeZone, longDateFormatterWithoutTimeZone, fullDateFormatterWithBrowserTimeZone, longDateFormatterWithBrowserTimeZone, relativeDateFormatter, buildPickupOrDeliveryScheduledDateTime };