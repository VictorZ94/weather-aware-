// @scripts
import { endpoints } from "../configuration/endpoints";
import { suggestResponseSchema, type Place } from "../utils/schemas";
import { apiRequest } from "./client";

export async function suggestPlaces(
  text: string,
  signal?: AbortSignal,
): Promise<Place[]> {
  const data = await apiRequest(
    endpoints.places.suggest,
    suggestResponseSchema,
    {
      params: { q: text },
      signal,
    },
  );
  return data.suggestions;
}
