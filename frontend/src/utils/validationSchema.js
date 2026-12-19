import { z } from 'zod';
import phoneUtil from '@/utils/phoneUtil';
import { COUNTRIES_DATA } from "@/resources/countriesData";

function getAmountSchema(t) {
  return z.preprocess(
    (val) => {
      if (val === "" || val == null) return undefined;
      const num = typeof val === "string" ? Number(val) : val;
      return Number.isNaN(num) ? val : num;
    },
    z
      .any()
      .refine((v) => v !== undefined, {
        message: t("dccove.amount.schema.required.validation.message"),
      })
      .pipe(
        z
          .number({
            error: t("dccove.amount.schema.invalid.validation.message"),
          })
          .gt(0, t("dccove.amount.schema.min.value.validation.message"))
          .max(1_000_000_000, t("dccove.amount.schema.max.value.validation.message"))
          .refine((val) => Number(val.toFixed(2)) === val, {
            message: t("dccove.amount.schema.two.decimal.places.validation.message")
          })
      )
  );
}

function getPhoneSchemaOptional(t) {
  return z
    .string()
    .optional()
    .transform((val) => (val ? val.trim() : ""))
    .refine((val) => {
      if (!val) return true; // optional field
      return phoneUtil.isPhoneValid(val);
    }, t("dccove.phone.schema.invalid.phone.validation.message"));
}

function getPhoneSchemaRequired(t) {
  return z
    .string()
    .trim()
    .min(1, t("dccove.phone.schema.required.validation.message"))
    .refine((val) => phoneUtil.isPhoneValid(val), {
      message: t("dccove.phone.schema.invalid.phone.validation.message"),
    });
}

function getAddressSchema(t) {
  return z.object({
    streetAddress: z.string().trim().min(1, t("dccove.address.schema.street.address.required.validation.message")).max(255, t("dccove.max.length.generic.error")),
    unit: z.string().optional(),
    buzzer: z.string().optional(),
    city: z.string().trim().min(1, t("dccove.address.schema.city.required.validation.message")).max(255, t("dccove.max.length.generic.error")),
    state: z.string().trim().min(1, t("dccove.address.schema.state.required.validation.message")).max(255, t("dccove.max.length.generic.error")),
    country: z.string().trim().min(1, t("dccove.address.schema.country.required.validation.message")).max(255, t("dccove.max.length.generic.error")),
    postalCode: z.string().trim().min(1, t("dccove.address.schema.postal.code.required.validation.message")).max(255, t("dccove.max.length.generic.error"))
  })
  .superRefine((data, ctx) => {
    const regex = COUNTRIES_DATA[data.country]?.postalCodeRegex;
    if (regex && !regex.test(data.postalCode)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["postalCode"],
        message: t("dccove.address.schema.invalid.postal.code.validation.message"),
      });
    }
  })
};

function getUserSchema(t) {
  return z.object({
    firstName: z.string().trim().min(1, t("dccove.user.schema.first.name.required.validation.message")).max(255, t("dccove.max.length.generic.error")),
    lastName: z.string().trim().min(1, t("dccove.user.schema.last.name.required.validation.message")).max(255, t("dccove.max.length.generic.error")),
    email: z.email(t("dccove.generic.invalid.email.message")).min(1, t("dccove.generic.email.required.message")).max(255, t("dccove.max.length.generic.error")),
    phone: getPhoneSchemaRequired(t),
    address: getAddressSchema(t)
  });
}

export default {getAmountSchema, getPhoneSchemaOptional, getPhoneSchemaRequired, getAddressSchema, getUserSchema};