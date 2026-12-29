import { z } from "zod";

import { venueSettingsSchema } from "@repo/contracts/venue/response";

export const updateVenueSettingsSchema = venueSettingsSchema;

export type UpdateVenueSettingsInput = z.infer<
  typeof updateVenueSettingsSchema
>;

// Form-facing values (schema input before the NaN-to-0 transform). Use this
// as the react-hook-form generic so it matches zodResolver's expected input.
export type UpdateVenueSettingsFormValues = z.input<
  typeof updateVenueSettingsSchema
>;
