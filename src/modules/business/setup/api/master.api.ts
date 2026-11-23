import api from "@/services/api";
import {
  getCountries as getManagedCountries,
  getStates as getManagedStates,
} from "@/modules/masters/services/countryState.service";
import type { Country } from "@/modules/masters/types";

import { MasterOption } from "../types";
import {
  businessTypes,
  timezones,
  financialYears,
  documentTypes,
  countries,
  states,
  cities,
} from "../data/masterData";

// ============================================================
// Master data API.
//
// The setup wizard uses backend master tables for business categories,
// industries, registration types, currencies, countries, and states.
// Static fallback data remains available for explicitly enabled mock mode.
// ============================================================

const USE_MOCK = process.env.NEXT_PUBLIC_USE_MASTER_MOCK === "true";

type MasterApiEnvelope = {
  status?: number;
  message?: string;
  data?: unknown;
};

function mock<T>(data: T, delay = 250): Promise<{ data: T }> {
  return new Promise((resolve) =>
    setTimeout(() => resolve({ data }), delay)
  );
}

function toMasterOption(item: unknown): MasterOption {
  if (typeof item === "string" || typeof item === "number") {
    return { id: String(item), name: String(item) };
  }

  if (!item || typeof item !== "object") {
    return { id: "", name: "" };
  }

  const record = item as Record<string, unknown>;

  const id =
    record.id ??
    record.categoryId ??
    record.currencyId ??
    record.industryId ??
    record.registrationTypeId ??
    record.value ??
    "";

  const name =
    record.name ??
    record.categoryName ??
    record.currencyName ??
    record.industryName ??
    record.registrationName ??
    record.subCategoryName ??
    record.licenseTypeName ??
    record.label ??
    "";

  const meta =
    record.meta ??
    record.currencySymbol ??
    record.symbol ??
    record.code ??
    undefined;

  const icon = record.icon ? String(record.icon) : undefined;

  const parentId =
    record.parentId ??
    record.categoryId ??
    record.countryId ??
    record.stateId ??
    undefined;

  return {
    id: String(id),
    name: String(name),
    meta: meta ? String(meta) : undefined,
    icon,
    parentId: parentId ? String(parentId) : undefined,
  };
}

function normalizeOptions(payload: unknown, fallback: MasterOption[]) {
  if (Array.isArray(payload)) {
    return payload.map(toMasterOption);
  }

  if (payload && typeof payload === "object") {
    const record = payload as Record<string, unknown>;
    const nested =
      Array.isArray(record.data) ? record.data :
      Array.isArray(record.items) ? record.items :
      Array.isArray(record.result) ? record.result : undefined;

    if (nested) {
      return nested.map(toMasterOption);
    }
  }

  return fallback;
}

function toCountryOption(country: Country): MasterOption {
  return {
    id: country.id,
    name: country.name,
    meta: country.code,
    flag: country.flag,
    flagUrl: country.flagUrl,
  };
}

async function requestOptions(endpoint: string, fallback: MasterOption[]) {
  if (USE_MOCK) {
    return mock(fallback);
  }

  try {
    const { data } = await api.get<MasterApiEnvelope>(endpoint);
    return { data: normalizeOptions(data, fallback) };
  } catch {
    return mock(fallback);
  }
}

export const masterApi = {
  getBusinessTypes() {
    return USE_MOCK ? mock(businessTypes) : mock(businessTypes);
  },

  getBusinessCategories() {
    return requestOptions("/categories/getAllCategories", []);
  },

  getBusinessSubCategories() {
    return requestOptions("/subcategories/getAllSubCategories", []);
  },

  getIndustries() {
    return requestOptions("/industries/getAllIndustries", []);
  },

  getRegistrationTypes() {
    return requestOptions("/registration-types/getAllRegistrationTypes", []);
  },

  getLicenseTypes() {
    return requestOptions("/license-types/listLicenseTypes", []);
  },

  getCurrencies() {
    return requestOptions("/currencies/getAllCurrencies", []);
  },

  getTimezones() {
    return USE_MOCK ? mock(timezones) : mock(timezones);
  },

  getFinancialYears() {
    return USE_MOCK ? mock(financialYears) : mock(financialYears);
  },

  getDocumentTypes() {
    return USE_MOCK ? mock(documentTypes) : mock(documentTypes);
  },

  getCountries() {
    return USE_MOCK
      ? mock(countries)
      : getManagedCountries().then((items) => ({
          data: items.map(toCountryOption),
        }));
  },

  async getStates(countryId: string) {
    if (USE_MOCK) {
      return mock(states.filter((state) => state.parentId === countryId));
    }

    const items = await getManagedStates();
    return {
      data: items
        .filter((state) => state.countryId === countryId)
        .map((state) => ({
          id: state.id,
          name: state.name,
          parentId: state.countryId,
        })),
    };
  },

  getCities(stateId: string) {
    return USE_MOCK
      ? mock(cities.filter((c) => c.parentId === stateId))
      : mock(cities.filter((c) => c.parentId === stateId));
  },
};
