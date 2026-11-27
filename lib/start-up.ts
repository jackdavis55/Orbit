import { addMonths, differenceInCalendarMonths } from "date-fns";
import { daysBetween } from "./domain";

export const startUpMilestoneCode = "MS-START-UP";

export function addPlanningMonths(date: string, months: number) {
  const localNoon = new Date(date + "T12:00:00");
  const result = addMonths(localNoon, months);
  const month = String(result.getMonth() + 1).padStart(2, "0");
  const day = String(result.getDate()).padStart(2, "0");
  return `${result.getFullYear()}-${month}-${day}`;
}

function duration(start: string, finish: string) {
  let months = differenceInCalendarMonths(new Date(finish + "T12:00:00"), new Date(start + "T12:00:00"));
  if (addPlanningMonths(start, months) > finish) months--;
  const years = Math.floor(months / 12);
  const remainder = months % 12;
  const label = (count: number, unit: string) => `${count} ${unit}${count === 1 ? "" : "s"}`;
  return [years && label(years, "year"), remainder && label(remainder, "month")].filter(Boolean).join(" ")
    || label(daysBetween(start, finish), "day");
}

export function startUpMeasures(reportingDate: string, milestone?: { baselineDate: string; forecastDate: string; actualDate: string | null } | null) {
  if (!milestone) return { estimate: "Unknown", pace: "Unknown", position: "No start-up milestone" };
  const { baselineDate, forecastDate, actualDate } = milestone;
  const reached = actualDate && actualDate <= reportingDate;
  const comparisonDate = reached ? actualDate : forecastDate;
  const estimate = reached ? "Actual recorded" : forecastDate < reportingDate ? "Forecast overdue"
    : forecastDate === reportingDate ? "Due on reporting date" : duration(reportingDate, forecastDate);
  const ahead = comparisonDate < baselineDate;
  const position = comparisonDate === baselineDate ? "On baseline" : ahead ? "Ahead of baseline" : "Behind baseline";
  const pace = comparisonDate === baselineDate ? "0 months" : ahead
    ? "+" + duration(comparisonDate, baselineDate) : "−" + duration(baselineDate, comparisonDate);
  return { estimate, pace, position };
}
