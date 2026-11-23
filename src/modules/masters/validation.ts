import { z } from "zod";

export const roleSchema = z.object({
  name: z.string().trim().min(2, "Role name is required"),
  description: z.string().trim().min(3, "Description is required"),
});

export const countrySchema = z.object({
  name: z.string().trim().min(1, "Country name is required").max(100, "Country name must be 100 characters or fewer"),
  code: z
    .string()
    .trim()
    .regex(/^[1-9]\d{0,2}$/, "Enter a numeric country calling code (1–3 digits)"),
});

export const stateSchema = z.object({
  name: z.string().trim().min(1, "State name is required").max(100, "State name must be 100 characters or fewer"),
  countryId: z.string().min(1, "Country is required"),
  stateCode: z
    .string()
    .trim()
    .max(10, "State code must be 10 characters or fewer")
    .transform((value) => value || null)
    .default(""),
  isUnionTerritory: z.boolean().default(false),
});

export const featureSchema = z.object({
  name: z.string().trim().min(2, "Feature name is required"),
  route: z.string().trim().min(2, "Route is required"),
  description: z.string().trim().min(3, "Description is required"),
  priority: z.coerce.number().min(1, "Priority must be at least 1"),
  moduleId: z.union([z.string(), z.number()]).refine((value) => String(value).trim() !== "", {
    message: "Module is required",
  }),
  subModuleId: z.union([z.string(), z.number()]).optional()
});

export const apiSchema = z.object({
  name: z.string().trim().min(2, "API name is required"),
  method: z.enum(["GET", "POST", "PUT", "PATCH", "DELETE"], {
    error: "Select a valid method",
  }),
  route: z.string().trim().min(2, "Route is required"),
  description: z.string().trim().min(3, "Description is required"),
  priority: z.coerce.number().min(1, "Priority must be at least 1"),
  moduleId: z.union([z.string(), z.number()]).refine((value) => String(value).trim() !== "", {
    message: "Module is required",
  }),

  subModuleId: z.union([z.string(), z.number()]).optional(),
  featureId: z.union([z.string(), z.number()]).optional(),
});

export type RoleFormValues = z.infer<typeof roleSchema>;
export type CountryFormValues = z.infer<typeof countrySchema>;
export type StateFormValues = z.infer<typeof stateSchema>;
export type FeatureFormValues = z.infer<typeof featureSchema>;
export type ApiFormValues = z.input<typeof apiSchema>;
export type ApiFormOutput = z.output<typeof apiSchema>;
