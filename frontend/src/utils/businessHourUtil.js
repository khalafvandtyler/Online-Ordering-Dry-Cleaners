const days = [
  "MONDAY",
  "TUESDAY",
  "WEDNESDAY",
  "THURSDAY",
  "FRIDAY",
  "SATURDAY",
  "SUNDAY"
];

const formatTime24or12HourBased = (time, locale = "en-US", is24HoursFormat = false) => {
  if (!time) return "";
  const [hour, minute] = time.split(":").map(Number);
  const date = new Date();
  date.setHours(hour, minute, 0, 0);
  return new Intl.DateTimeFormat(locale, {
    hour: "numeric",
    minute: "2-digit",
    hour12: !is24HoursFormat,
  }).format(date);
};

const formatBusinessHours = (businessHours = [], locale = "en-US", is24HoursFormat = false, t) => {
  const grouped = days.reduce((acc, day) => {
    acc[day] = [];
    return acc;
  }, {});

  businessHours.forEach(({ dayOfWeek, openTime, closeTime }) => {
    grouped[dayOfWeek]?.push(t("dccove.business.hours.label", 
      { openTime: formatTime24or12HourBased(openTime, locale, is24HoursFormat), closeTime: formatTime24or12HourBased(closeTime, locale, is24HoursFormat) })
    );
  });

  return days.map(day => ({
    day,
    hours: grouped[day].length
      ? grouped[day].join("\n")
      : t("dccove.business.hours.closed.label")
  }));
};

export default {
  days,
  formatTime24or12HourBased,
  formatBusinessHours
};