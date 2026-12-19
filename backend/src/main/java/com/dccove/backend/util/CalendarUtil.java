package com.dccove.backend.util;

import java.time.*;
import java.time.format.DateTimeFormatter;
import java.time.temporal.TemporalAccessor;

public class CalendarUtil {

    public static LocalDateTime convertToUtc(LocalDateTime date, String timeZone) {
        if (date == null || timeZone == null) {
            return null;
        }
        return date.atZone(ZoneId.of(timeZone)).withZoneSameInstant(ZoneOffset.UTC).toLocalDateTime();
    }

    public static LocalDateTime convertFromUtc(LocalDateTime utcDate, String timeZone) {
        if (utcDate == null || timeZone == null) {
            return null;
        }
        return utcDate.atZone(ZoneOffset.UTC).withZoneSameInstant(ZoneId.of(timeZone)).toLocalDateTime();
    }

    public static String toRFC3339Timestamp(LocalDateTime date, String timeZone) {
        if (date == null || timeZone == null) {
            return null;
        }
        return date.atZone(ZoneId.of(timeZone)).format(DateTimeFormatter.ISO_OFFSET_DATE_TIME);
    }

    public static String convertUtcDateToRFC3339Timestamp(LocalDateTime utcDate, String timeZone) {
        if (utcDate == null || timeZone == null) {
            return null;
        }
        ZonedDateTime utcZdt = utcDate.atZone(ZoneId.of("UTC"));
        ZonedDateTime targetZdt = utcZdt.withZoneSameInstant(ZoneId.of(timeZone));
        return targetZdt.format(DateTimeFormatter.ISO_OFFSET_DATE_TIME);
    }

    public static LocalDateTime convertRFC3339TimestampOrISO8601FormatToUtc(String date) {
        if (date == null || date.isBlank()) {
            return null;
        }
        TemporalAccessor parsed = DateTimeFormatter.ISO_DATE_TIME.parseBest(date, OffsetDateTime::from,
                LocalDateTime::from
        );
        if (parsed instanceof OffsetDateTime odt) {
            return odt.withOffsetSameInstant(ZoneOffset.UTC).toLocalDateTime();
        } else {
            return ((LocalDateTime) parsed)
                    .atZone(ZoneId.systemDefault())
                    .withZoneSameInstant(ZoneOffset.UTC)
                    .toLocalDateTime();
        }
    }

}
