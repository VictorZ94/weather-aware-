// @scripts
import { endpoints } from "../configuration/endpoints";
import {
  tripPlanSchema,
  type TripPlan,
  type TripPlanRequest,
} from "../utils/schemas";
import { apiRequest } from "./client";

export function planTrip(
  request: TripPlanRequest,
  signal?: AbortSignal,
): Promise<TripPlan> {
  return apiRequest(endpoints.trips.plan, tripPlanSchema, {
    method: "POST",
    data: request,
    signal,
  });
}
