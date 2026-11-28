export type DateInput = Date | string | number

const DEFAULT_TIME_ZONE = "Asia/Bangkok"

const MONTHS_SHORT = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
]

const DATE_ONLY = /^\d{4}-\d{2}-\d{2}$/

const partsFormat = new Intl.DateTimeFormat("en-US", {
  timeZone: DEFAULT_TIME_ZONE,
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
})

function fieldsOf(value: DateInput) {
  let dayStr: string
  if (typeof value === "string" && DATE_ONLY.test(value)) {
    dayStr = value
  } else {
    const date = value instanceof Date ? value : new Date(value)
    if (isNaN(date.getTime())) return null
    const map: Record<string, number> = {}
    for (const part of partsFormat.formatToParts(date)) {
      if (part.type !== "literal") map[part.type] = Number(part.value)
    }
    dayStr = `${map.year}-${String(map.month).padStart(2, "0")}-${String(map.day).padStart(2, "0")}`
  }

  const [year, month, day] = dayStr.split("-").map(Number)
  return {
    year,
    month,
    day,
    monthName: MONTHS_SHORT[month - 1] ?? "",
  }
}

/** Format as "02 Sep 2026". */
export function formatDate(value: DateInput): string {
  const fields = fieldsOf(value)
  if (!fields) return ""
  return `${String(fields.day).padStart(2, "0")} ${fields.monthName} ${fields.year}`
}
