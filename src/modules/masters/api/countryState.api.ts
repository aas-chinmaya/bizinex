import axios from "axios";
import api from "@/services/api";
import { MASTERS_ENDPOINTS } from "@/modules/masters/endpoint/master.endpoint";
import type { Country, CreateStateInput, State, StateDetailsInput } from "@/modules/masters/types";

type ApiRecord = Record<string, unknown>;

function asRecord(value: unknown): ApiRecord | null {
  return value !== null && typeof value === "object" && !Array.isArray(value)
    ? (value as ApiRecord)
    : null;
}

function findRecord(payload: unknown, requiredFields: string[]): ApiRecord | null {
  let current: unknown = payload;
  while (current !== null && typeof current === "object" && !Array.isArray(current)) {
    const record = asRecord(current);
    if (!record) return null;
    if (requiredFields.every((key) => record[key] !== undefined)) return record;
    current = record.data ?? record.result ?? record.country ?? record.state;
  }
  return null;
}

function findArray(payload: unknown, collectionName: "countries" | "states"): unknown[] {
  const queue: unknown[] = [payload];
  const visited = new Set<unknown>();

  while (queue.length > 0) {
    const current = queue.shift();
    if (Array.isArray(current)) return current;

    const record = asRecord(current);
    if (!record || visited.has(record)) continue;
    visited.add(record);

    for (const key of [collectionName, "data", "items", "result"]) {
      if (record[key] !== undefined) queue.push(record[key]);
    }
  }

  throw new Error(`The server returned an invalid ${collectionName} response.`);
}

function field(record: ApiRecord, keys: string[]): unknown {
  for (const key of keys) {
    if (record[key] !== undefined && record[key] !== null) return record[key];
  }
  return undefined;
}

function normalizeCountries(payload: unknown): Country[] {
  return findArray(payload, "countries").map((item) => {
    const record = asRecord(item);
    if (!record) throw new Error("The server returned an invalid country record.");

    const id = field(record, ["id", "countryId", "_id"]);
    const name = field(record, ["name"]);
    const code = field(record, ["code"]);
    if (id === undefined || name === undefined || code === undefined) {
      throw new Error("A country record is missing its name or code.");
    }

    return {
      id: String(id),
      name: String(name),
      code: String(code).toUpperCase(),
      flag: typeof record.flag === "string" ? record.flag : null,
      flagType: typeof record.flagType === "string" ? record.flagType : null,
      flagUrl: typeof record.flagUrl === "string" ? record.flagUrl : null,
      isActive: typeof record.isActive === "boolean" ? record.isActive : undefined,
      isDeleted: typeof record.isDeleted === "boolean" ? record.isDeleted : undefined,
    };
  });
}

function normalizeStates(payload: unknown): State[] {
  return findArray(payload, "states").map((item) => {
    const record = asRecord(item);
    if (!record) throw new Error("The server returned an invalid state record.");

    const id = field(record, ["id", "stateId", "_id"]);
    const name = field(record, ["name"]);
    const directCountryId = field(record, ["countryId", "country_id", "countryID", "CountryId", "CountryID"]);
    const countryReference = directCountryId ?? record.country;
    const nestedCountry = asRecord(countryReference);
    const countryId = nestedCountry
      ? field(nestedCountry, ["id", "countryId", "country_id", "countryID", "CountryId", "CountryID", "_id"])
      : countryReference;
    if (id === undefined || name === undefined || countryId === undefined) {
      throw new Error("A state record is missing its id, name, or country.");
    }

    return {
      id: String(id),
      name: String(name),
      countryId: String(countryId),
      stateCode: typeof record.stateCode === "string" ? record.stateCode : null,
      isUnionTerritory: record.isUnionTerritory === true,
      isActive: typeof record.isActive === "boolean" ? record.isActive : undefined,
      isDeleted: typeof record.isDeleted === "boolean" ? record.isDeleted : undefined,
    };
  });
}

function getErrorMessage(error: unknown, fallback: string): string {
  if (axios.isAxiosError(error)) {
    const data = error.response?.data as { message?: unknown } | undefined;
    if (typeof data?.message === "string") return data.message;
    return error.message || fallback;
  }
  return error instanceof Error ? error.message : fallback;
}

export async function getCountriesApi(): Promise<Country[]> {
  try {
    const response = await api.get<unknown>(MASTERS_ENDPOINTS.GET_COUNTRIES);
    return normalizeCountries(response.data);
  } catch (error) {
    throw new Error(getErrorMessage(error, "Failed to load countries."));
  }
}

export async function createCountryApi(
  country: Pick<Country, "name" | "code"> & { flag: File },
): Promise<void> {
  try {
    const formData = new FormData();
    formData.append("name", country.name);
    formData.append("code", country.code);
    formData.append("flag", country.flag, country.flag.name);

    await api.post(MASTERS_ENDPOINTS.CREATE_COUNTRY, formData);
  } catch (error) {
    throw new Error(getErrorMessage(error, "Failed to save country."));
  }
}

export async function getCountryApi(id: string): Promise<Country> {
  try {
    const response = await api.get<unknown>(`${MASTERS_ENDPOINTS.GET_COUNTRY}/${encodeURIComponent(id)}`);
    const record = findRecord(response.data, ["id", "name", "code"]);
    if (!record) throw new Error("The server returned an invalid country record.");
    return normalizeCountries([record])[0];
  } catch (error) {
    throw new Error(getErrorMessage(error, "Failed to load country."));
  }
}

export async function updateCountryApi(
  id: string,
  country: Pick<Country, "name" | "code"> & { flag?: File },
): Promise<void> {
  try {
    const formData = new FormData();
    formData.append("name", country.name);
    formData.append("code", country.code);
    if (country.flag) formData.append("flag", country.flag, country.flag.name);

    await api.put(`${MASTERS_ENDPOINTS.UPDATE_COUNTRY}/${encodeURIComponent(id)}`, formData);
  } catch (error) {
    throw new Error(getErrorMessage(error, "Failed to update country."));
  }
}

export async function deleteCountryApi(id: string): Promise<void> {
  try {
    await api.delete(`${MASTERS_ENDPOINTS.DELETE_COUNTRY}/${encodeURIComponent(id)}`);
  } catch (error) {
    throw new Error(getErrorMessage(error, "Failed to delete country."));
  }
}

export async function getStatesApi(): Promise<State[]> {
  try {
    const response = await api.get<unknown>(MASTERS_ENDPOINTS.GET_STATES);
    return normalizeStates(response.data);
  } catch (error) {
    throw new Error(getErrorMessage(error, "Failed to load states."));
  }
}

export async function getStateApi(id: string): Promise<State> {
  try {
    const response = await api.get<unknown>(`${MASTERS_ENDPOINTS.GET_STATE}/${encodeURIComponent(id)}`);
    const record = findRecord(response.data, ["id", "name"]);
    if (!record) throw new Error("The server returned an invalid state record.");
    return normalizeStates([record])[0];
  } catch (error) {
    throw new Error(getErrorMessage(error, "Failed to load state."));
  }
}

export async function createStateApi(
  state: CreateStateInput,
): Promise<void> {
  try {
    await api.post(MASTERS_ENDPOINTS.CREATE_STATE, state);
  } catch (error) {
    throw new Error(getErrorMessage(error, "Failed to save state."));
  }
}

export async function updateStateApi(id: string, state: StateDetailsInput): Promise<void> {
  try {
    await api.put(`${MASTERS_ENDPOINTS.UPDATE_STATE}/${encodeURIComponent(id)}`, state);
  } catch (error) {
    throw new Error(getErrorMessage(error, "Failed to update state."));
  }
}

export async function deleteStateApi(id: string): Promise<void> {
  try {
    await api.delete(`${MASTERS_ENDPOINTS.DELETE_STATE}/${encodeURIComponent(id)}`);
  } catch (error) {
    throw new Error(getErrorMessage(error, "Failed to delete state."));
  }
}