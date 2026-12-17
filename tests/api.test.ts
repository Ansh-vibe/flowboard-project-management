import { describe,expect,it } from "vitest";
import { STATUSES,STATUS_LABEL,progressLabel } from "@/lib/api";
describe("board columns",()=>{it("has four columns in order",()=>expect(STATUSES).toEqual(["TODO","IN_PROGRESS","REVIEW","DONE"]));
it("labels every status",()=>STATUSES.forEach(s=>expect(STATUS_LABEL[s]).toBeTruthy()));});
describe("progressLabel",()=>{it("handles empty",()=>expect(progressLabel(0,0)).toBe("No tasks yet"));
it("formats counts",()=>expect(progressLabel(2,5)).toBe("2/5 done"));});
