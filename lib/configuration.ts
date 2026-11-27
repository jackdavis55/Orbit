import { z } from "zod";
export const routingSchema=z.object({
  delivery:z.string().max(100),assurance:z.string().max(100),escalation:z.string().max(100),
  escalateAfter:z.coerce.number().int().min(1).max(365),
});
export const matrixSchema=z.object({
  medium:z.coerce.number().int().min(2).max(24),
  high:z.coerce.number().int().min(3).max(25),
}).refine(values=>values.high>values.medium,"The high threshold must exceed the medium threshold.");
export const defaultRouting={delivery:"",assurance:"",escalation:"",escalateAfter:14};
export const defaultMatrix={medium:8,high:15};
export const riskBand=(score:number,matrix:typeof defaultMatrix)=>score>=matrix.high?"High":score>=matrix.medium?"Medium":"Low";
