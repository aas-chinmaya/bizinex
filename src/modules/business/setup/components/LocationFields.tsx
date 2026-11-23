"use client";

import { useCallback, useEffect } from "react";
import { useFormContext } from "react-hook-form";

import {
  Input,
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@/components/ui";
import { FormField } from "@/components/form";

import { MasterOption } from "../types";
import { useLocationOptions } from "../hooks/useMasterData";

interface Props {
  /** e.g. "address" or `branches.0` */
  namePrefix: string;
  countries: MasterOption[];
}

export default function LocationFields({ namePrefix, countries }: Props) {
  const {
    register,
    watch,
    setValue,
    formState: { errors },
  } = useFormContext();

  const countryId = watch(`${namePrefix}.countryId`);
  const stateId = watch(`${namePrefix}.stateId`);

  const { states, loadingStates } = useLocationOptions(countryId);

  const path = useCallback(
    (name: string) => `${namePrefix}.${name}`,
    [namePrefix]
  );

  const country = countries.find(
    (option) =>
      option.id === countryId ||
      option.name.toLowerCase() === String(countryId ?? "").toLowerCase() ||
      (countryId === "in" && option.name.toLowerCase() === "india")
  );
  const state = states.find(
    (option) =>
      option.id === stateId ||
      option.name.toLowerCase() === String(stateId ?? "").toLowerCase()
  );

  useEffect(() => {
    if (!country) return;
    if (countryId !== country.id) {
      setValue(path("countryId"), country.id, { shouldValidate: true });
    }
    setValue(path("countryName"), country.name);
  }, [country, countryId, path, setValue]);

  useEffect(() => {
    if (!state) return;
    if (stateId !== state.id) {
      setValue(path("stateId"), state.id, { shouldValidate: true });
    }
    setValue(path("stateName"), state.name);
  }, [state, stateId, path, setValue]);

  const errorAt = (name: string): string | undefined => {
    const parts = path(name).split(".");
    let value: unknown = errors;

    for (const part of parts) {
      if (typeof value !== "object" || value === null) {
        return undefined;
      }

      const record = value as Record<string, unknown>;
      if (!(part in record)) {
        return undefined;
      }

      value = record[part];
    }

    if (typeof value === "object" && value !== null && "message" in value) {
      const message = (value as { message?: unknown }).message;
      return typeof message === "string" ? message : undefined;
    }

    return undefined;
  };

  return (
    <>
      <FormField label="Country" required error={errorAt("countryId")}>
        <Select
          value={country?.id ?? ""}
          onValueChange={(value) => {
            setValue(path("countryId"), value, { shouldValidate: true });
            setValue(path("stateId"), "");
            setValue(path("cityId"), "");
            setValue(
              path("countryName"),
              countries.find((country) => country.id === value)?.name ?? ""
            );
            setValue(path("stateName"), "");
            setValue(path("cityName"), "");
          }}
        >
          <SelectTrigger>
            <SelectValue placeholder="Select country" />
          </SelectTrigger>
          <SelectContent>
            {countries.map((c) => (
              <SelectItem key={c.id} value={c.id}>
                <span className="flex items-center gap-2">
                  {(c.flagUrl || c.flag) && (
                    <img
                      src={c.flagUrl || c.flag || ""}
                      alt=""
                      className="h-4 w-6 rounded-sm border border-slate-200 object-cover"
                    />
                  )}
                  {c.name}
                </span>
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </FormField>

      <FormField label="State" required error={errorAt("stateId")}>
        <Select
          value={state?.id ?? ""}
          disabled={!countryId || loadingStates}
          onValueChange={(value) => {
            setValue(path("stateId"), value, { shouldValidate: true });
            setValue(path("cityId"), "");
            setValue(
              path("stateName"),
              states.find((state) => state.id === value)?.name ?? ""
            );
            setValue(path("cityName"), "");
          }}
        >
          <SelectTrigger>
            <SelectValue
              placeholder={loadingStates ? "Loading..." : "Select state"}
            />
          </SelectTrigger>
          <SelectContent>
            {states.map((s) => (
              <SelectItem key={s.id} value={s.id}>
                {s.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </FormField>

      <FormField label="City" required error={errorAt("cityId")}>
        <Input
          placeholder="Enter city"
          {...register(path("cityId"), {
            onChange: (event) =>
              setValue(path("cityName"), event.currentTarget.value),
          })}
        />
      </FormField>
    </>
  );
}
