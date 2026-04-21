import { z } from "zod";

const notificationPreferencesSchema = z.object({
  enabled: z.boolean().optional(),
  budgetAlerts: z.boolean().optional(),
  weeklySummary: z.boolean().optional(),
  reminders: z.boolean().optional(),
  pushEnabled: z.boolean().optional(),
});

const securityPreferencesSchema = z.object({
  biometricLock: z.boolean().optional(),
});

export const updateUserSettingSchema = z
  .object({
    currency: z
      .string()
      .trim()
      .length(3, "Currency must be a 3-letter code")
      .transform((value) => value.toUpperCase())
      .optional(),
    theme: z.enum(["system", "light", "dark"]).nullable().optional(),
    notifications: notificationPreferencesSchema.optional(),
    security: securityPreferencesSchema.optional(),
  })
  .refine(
    (value) => {
      if (value.currency !== undefined || value.theme !== undefined) {
        return true;
      }

      if (value.notifications && Object.keys(value.notifications).length > 0) {
        return true;
      }

      if (value.security && Object.keys(value.security).length > 0) {
        return true;
      }

      return false;
    },
    {
      message: "At least one setting field is required",
    },
  );

export type UpdateUserSettingInput = z.infer<typeof updateUserSettingSchema>;