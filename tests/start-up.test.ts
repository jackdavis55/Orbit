import { expect,it } from "vitest";
import { addPlanningMonths,startUpMeasures } from "../lib/start-up";

it("calculates the demonstrated estimate and positive forecast variance",()=>{
  expect(startUpMeasures("2026-11-27",{forecastDate:"2031-02-27",baselineDate:"2031-10-27",actualDate:null})).toEqual({
    estimate:"4 years 3 months",pace:"+8 months",position:"Ahead of baseline",
  });
});
it("shows negative pace and handles due, actual and missing milestones",()=>{
  const milestone={forecastDate:"2031-02-27",baselineDate:"2031-02-10",actualDate:null};
  expect(startUpMeasures("2031-02-27",milestone)).toMatchObject({estimate:"Due on reporting date",pace:"−17 days"});
  expect(startUpMeasures("2031-02-28",milestone).estimate).toBe("Forecast overdue");
  expect(startUpMeasures("2031-03-01",{...milestone,actualDate:"2031-02-10"})).toMatchObject({estimate:"Actual recorded",pace:"0 months"});
  expect(startUpMeasures("2026-11-27",null).estimate).toBe("Unknown");
});
it("clamps a month-end estimate to the end of the target month",()=>{
  const forecastDate=addPlanningMonths("2027-01-31",1);
  expect(forecastDate).toBe("2027-02-28");
  expect(startUpMeasures("2027-01-31",{forecastDate,baselineDate:forecastDate,actualDate:null}).estimate).toBe("1 month");
});
