import {
  createCountryApi,
  createStateApi,
  deleteCountryApi,
  deleteStateApi,
  getCountryApi,
  getCountriesApi,
  getStateApi,
  getStatesApi,
  updateCountryApi,
  updateStateApi,
} from "@/modules/masters/api/countryState.api";
import type { Country, CreateStateInput, State, StateDetailsInput } from "@/modules/masters/types";

export async function getCountries(): Promise<Country[]> {
  return getCountriesApi();
}

export async function createCountry(
  country: Pick<Country, "name" | "code"> & { flag: File },
): Promise<void> {
  return createCountryApi(country);
}

export async function getCountry(id: string): Promise<Country> {
  return getCountryApi(id);
}

export async function updateCountry(
  id: string,
  country: Pick<Country, "name" | "code"> & { flag?: File },
): Promise<void> {
  return updateCountryApi(id, country);
}

export async function deleteCountry(id: string): Promise<void> {
  return deleteCountryApi(id);
}

export async function getStates(): Promise<State[]> {
  return getStatesApi();
}

export async function getState(id: string): Promise<State> {
  return getStateApi(id);
}

export async function createState(state: CreateStateInput): Promise<void> {
  return createStateApi(state);
}

export async function updateState(id: string, state: StateDetailsInput): Promise<void> {
  return updateStateApi(id, state);
}

export async function deleteState(id: string): Promise<void> {
  return deleteStateApi(id);
}
