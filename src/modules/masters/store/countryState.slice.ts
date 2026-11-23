import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import type { PayloadAction } from "@reduxjs/toolkit";

import type {
  Country,
  CreateStateInput,
  State,
  StateDetailsInput,
} from "@/modules/masters/types";

import {
  createCountry as createCountryService,
  createState as createStateService,
  deleteCountry as deleteCountryService,
  deleteState as deleteStateService,
  getCountries,
  getStates,
  updateCountry as updateCountryService,
  updateState as updateStateService,
} from "@/modules/masters/services/countryState.service";

interface CountryStateState {
  countries: Country[];

  // State data cached separately for each country.
  statesByCountry: Record<string, State[]>;
  statesLoadingByCountry: Record<string, boolean>;
  stateErrorsByCountry: Record<string, string | null>;

  countriesLoading: boolean;
  countryError: string | null;

  countryMutationLoading: boolean;
  stateMutationLoading: boolean;
  countryMutationError: string | null;
  stateMutationError: string | null;

  countriesRequestId: string | null;
  statesRequestIdsByCountry: Record<string, string>;
}

const initialState: CountryStateState = {
  countries: [],

  statesByCountry: {},
  statesLoadingByCountry: {},
  stateErrorsByCountry: {},

  countriesLoading: true,
  countryError: null,

  countryMutationLoading: false,
  stateMutationLoading: false,
  countryMutationError: null,
  stateMutationError: null,

  countriesRequestId: null,
  statesRequestIdsByCountry: {},
};

function errorMessage(error: unknown, fallback: string): string {
  return error instanceof Error ? error.message : fallback;
}

// Fetch countries.
export const fetchCountries = createAsyncThunk<
  Country[],
  void,
  { rejectValue: string }
>("countryState/fetchCountries", async (_, { rejectWithValue }) => {
  try {
    return await getCountries();
  } catch (error: unknown) {
    return rejectWithValue(
      errorMessage(error, "Failed to load countries."),
    );
  }
});

// Fetch and cache states for a specific country.
export const fetchStatesByCountry = createAsyncThunk<
  State[],
  string,
  { rejectValue: string }
>(
  "countryState/fetchStatesByCountry",
  async (countryId, { rejectWithValue }) => {
    try {
      const states = await getStates();

      return states.filter(
        (state) => String(state.countryId) === String(countryId),
      );
    } catch (error: unknown) {
      return rejectWithValue(
        errorMessage(error, "Failed to load states."),
      );
    }
  },
);

// Create country.
export const createCountry = createAsyncThunk<
  void,
  Pick<Country, "name" | "code"> & { flag: File },
  { rejectValue: string }
>("countryState/createCountry", async (country, { rejectWithValue }) => {
  try {
    await createCountryService(country);
  } catch (error: unknown) {
    return rejectWithValue(
      errorMessage(error, "Failed to save country."),
    );
  }
});

// Update country.
export const updateCountry = createAsyncThunk<
  void,
  { id: string; name: string; code: string; flag?: File },
  { rejectValue: string }
>(
  "countryState/updateCountry",
  async ({ id, name, code, flag }, { rejectWithValue }) => {
    try {
      await updateCountryService(id, { name, code, flag });
    } catch (error: unknown) {
      return rejectWithValue(
        errorMessage(error, "Failed to update country."),
      );
    }
  },
);

// Delete country.
export const deleteCountry = createAsyncThunk<
  void,
  string,
  { rejectValue: string }
>("countryState/deleteCountry", async (id, { rejectWithValue }) => {
  try {
    await deleteCountryService(id);
  } catch (error: unknown) {
    return rejectWithValue(
      errorMessage(error, "Failed to delete country."),
    );
  }
});

// Create state.
export const createState = createAsyncThunk<
  void,
  CreateStateInput,
  { rejectValue: string }
>("countryState/createState", async (state, { rejectWithValue }) => {
  try {
    await createStateService(state);
  } catch (error: unknown) {
    return rejectWithValue(
      errorMessage(error, "Failed to save state."),
    );
  }
});

// Update state.
export const updateState = createAsyncThunk<
  void,
  { id: string } & StateDetailsInput,
  { rejectValue: string }
>(
  "countryState/updateState",
  async ({ id, ...details }, { rejectWithValue }) => {
    try {
      await updateStateService(id, details);
    } catch (error: unknown) {
      return rejectWithValue(
        errorMessage(error, "Failed to update state."),
      );
    }
  },
);

// Delete state.
export const deleteState = createAsyncThunk<
  void,
  string,
  { rejectValue: string }
>("countryState/deleteState", async (id, { rejectWithValue }) => {
  try {
    await deleteStateService(id);
  } catch (error: unknown) {
    return rejectWithValue(
      errorMessage(error, "Failed to delete state."),
    );
  }
});

const countryStateSlice = createSlice({
  name: "countryState",
  initialState,

  reducers: {
    // Pass a country ID to clear only that country's cache.
    // Pass undefined or call without an argument to clear all caches.
    clearStates(
      state,
      action: PayloadAction<string | undefined>,
    ) {
      const countryId = action.payload;

      if (countryId !== undefined) {
        delete state.statesByCountry[countryId];
        delete state.statesLoadingByCountry[countryId];
        delete state.stateErrorsByCountry[countryId];
        delete state.statesRequestIdsByCountry[countryId];
      } else {
        state.statesByCountry = {};
        state.statesLoadingByCountry = {};
        state.stateErrorsByCountry = {};
        state.statesRequestIdsByCountry = {};
      }
    },

    clearCountryMutationError(state) {
      state.countryMutationError = null;
    },

    clearStateMutationError(state) {
      state.stateMutationError = null;
    },
  },

  extraReducers: (builder) => {
    builder
      // Fetch countries: pending.
      .addCase(fetchCountries.pending, (state, action) => {
        state.countriesLoading = true;
        state.countryError = null;
        state.countriesRequestId = action.meta.requestId;
      })

      // Fetch countries: fulfilled.
      .addCase(fetchCountries.fulfilled, (state, action) => {
        if (state.countriesRequestId !== action.meta.requestId) {
          return;
        }

        state.countries = action.payload;
        state.countriesLoading = false;
        state.countriesRequestId = null;
      })

      // Fetch countries: rejected.
      .addCase(fetchCountries.rejected, (state, action) => {
        if (state.countriesRequestId !== action.meta.requestId) {
          return;
        }

        state.countriesLoading = false;
        state.countryError =
          action.payload ?? "Failed to load countries.";
        state.countriesRequestId = null;
      })

      // Fetch states for a specific country: pending.
      .addCase(fetchStatesByCountry.pending, (state, action) => {
        const countryId = action.meta.arg;

        state.statesLoadingByCountry[countryId] = true;
        state.stateErrorsByCountry[countryId] = null;
        state.statesRequestIdsByCountry[countryId] =
          action.meta.requestId;
      })

      // Fetch states for a specific country: fulfilled.
      .addCase(fetchStatesByCountry.fulfilled, (state, action) => {
        const countryId = action.meta.arg;

        if (
          state.statesRequestIdsByCountry[countryId] !==
          action.meta.requestId
        ) {
          return;
        }

        state.statesByCountry[countryId] = action.payload;
        state.statesLoadingByCountry[countryId] = false;

        delete state.statesRequestIdsByCountry[countryId];
      })

      // Fetch states for a specific country: rejected.
      .addCase(fetchStatesByCountry.rejected, (state, action) => {
        const countryId = action.meta.arg;

        if (
          state.statesRequestIdsByCountry[countryId] !==
          action.meta.requestId
        ) {
          return;
        }

        state.statesLoadingByCountry[countryId] = false;
        state.stateErrorsByCountry[countryId] =
          action.payload ?? "Failed to load states.";

        delete state.statesRequestIdsByCountry[countryId];
      })

      // Create country.
      .addCase(createCountry.pending, (state) => {
        state.countryMutationLoading = true;
        state.countryMutationError = null;
      })
      .addCase(createCountry.fulfilled, (state) => {
        state.countryMutationLoading = false;
      })
      .addCase(createCountry.rejected, (state, action) => {
        state.countryMutationLoading = false;
        state.countryMutationError =
          action.payload ?? "Failed to save country.";
      })

      // Update country.
      .addCase(updateCountry.pending, (state) => {
        state.countryMutationLoading = true;
        state.countryMutationError = null;
      })
      .addCase(updateCountry.fulfilled, (state) => {
        state.countryMutationLoading = false;
      })
      .addCase(updateCountry.rejected, (state, action) => {
        state.countryMutationLoading = false;
        state.countryMutationError =
          action.payload ?? "Failed to update country.";
      })

      // Delete country.
      .addCase(deleteCountry.pending, (state) => {
        state.countryMutationLoading = true;
        state.countryMutationError = null;
      })
      .addCase(deleteCountry.fulfilled, (state) => {
        state.countryMutationLoading = false;
      })
      .addCase(deleteCountry.rejected, (state, action) => {
        state.countryMutationLoading = false;
        state.countryMutationError =
          action.payload ?? "Failed to delete country.";
      })

      // Create state.
      .addCase(createState.pending, (state) => {
        state.stateMutationLoading = true;
        state.stateMutationError = null;
      })
      .addCase(createState.fulfilled, (state) => {
        state.stateMutationLoading = false;
      })
      .addCase(createState.rejected, (state, action) => {
        state.stateMutationLoading = false;
        state.stateMutationError =
          action.payload ?? "Failed to save state.";
      })

      // Update state.
      .addCase(updateState.pending, (state) => {
        state.stateMutationLoading = true;
        state.stateMutationError = null;
      })
      .addCase(updateState.fulfilled, (state) => {
        state.stateMutationLoading = false;
      })
      .addCase(updateState.rejected, (state, action) => {
        state.stateMutationLoading = false;
        state.stateMutationError =
          action.payload ?? "Failed to update state.";
      })

      // Delete state.
      .addCase(deleteState.pending, (state) => {
        state.stateMutationLoading = true;
        state.stateMutationError = null;
      })
      .addCase(deleteState.fulfilled, (state) => {
        state.stateMutationLoading = false;
      })
      .addCase(deleteState.rejected, (state, action) => {
        state.stateMutationLoading = false;
        state.stateMutationError =
          action.payload ?? "Failed to delete state.";
      });
  },
});

export const {
  clearStates,
  clearCountryMutationError,
  clearStateMutationError,
} = countryStateSlice.actions;

export default countryStateSlice.reducer;











// import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
// import type {
//   Country,
//   CreateStateInput,
//   State,
//   StateDetailsInput,
// } from "@/modules/masters/types";

// import {
//   createCountry as createCountryService,
//   createState as createStateService,
//   deleteCountry as deleteCountryService,
//   deleteState as deleteStateService,
//   getCountries,
//   getStates,
//   updateCountry as updateCountryService,
//   updateState as updateStateService,
// } from "@/modules/masters/services/countryState.service";

// interface CountryStateState {
//   countries: Country[];

//   // State data cached separately for each country
//   statesByCountry: Record<string, State[]>;
//   statesLoadingByCountry: Record<string, boolean>;
//   stateErrorsByCountry: Record<string, string | null>;

//   countriesLoading: boolean;
//   countryError: string | null;

//   countryMutationLoading: boolean;
//   stateMutationLoading: boolean;
//   countryMutationError: string | null;
//   stateMutationError: string | null;

//   countriesRequestId: string | null;
//   statesRequestIdsByCountry: Record<string, string>;
// }

// const initialState: CountryStateState = {
//   countries: [],

//   statesByCountry: {},
//   statesLoadingByCountry: {},
//   stateErrorsByCountry: {},

//   countriesLoading: true,
//   countryError: null,

//   countryMutationLoading: false,
//   stateMutationLoading: false,
//   countryMutationError: null,
//   stateMutationError: null,

//   countriesRequestId: null,
//   statesRequestIdsByCountry: {},
// };

// function errorMessage(error: unknown, fallback: string): string {
//   return error instanceof Error ? error.message : fallback;
// }

// // Fetch countries
// export const fetchCountries = createAsyncThunk<
//   Country[],
//   void,
//   { rejectValue: string }
// >("countryState/fetchCountries", async (_, { rejectWithValue }) => {
//   try {
//     return await getCountries();
//   } catch (error) {
//     return rejectWithValue(
//       errorMessage(error, "Failed to load countries."),
//     );
//   }
// });

// // Fetch and cache states for a specific country
// export const fetchStatesByCountry = createAsyncThunk<
//   State[],
//   string,
//   { rejectValue: string }
// >(
//   "countryState/fetchStatesByCountry",
//   async (countryId, { rejectWithValue }) => {
//     try {
//       const states = await getStates();

//       return states.filter(
//         (state) => String(state.countryId) === String(countryId),
//       );
//     } catch (error) {
//       return rejectWithValue(
//         errorMessage(error, "Failed to load states."),
//       );
//     }
//   },
// );

// // Create country
// export const createCountry = createAsyncThunk<
//   void,
//   Pick<Country, "name" | "code"> & { flag: File },
//   { rejectValue: string }
// >("countryState/createCountry", async (country, { rejectWithValue }) => {
//   try {
//     await createCountryService(country);
//   } catch (error) {
//     return rejectWithValue(
//       errorMessage(error, "Failed to save country."),
//     );
//   }
// });

// // Update country
// export const updateCountry = createAsyncThunk<
//   void,
//   { id: string; name: string; code: string; flag?: File },
//   { rejectValue: string }
// >(
//   "countryState/updateCountry",
//   async ({ id, name, code, flag }, { rejectWithValue }) => {
//     try {
//       await updateCountryService(id, { name, code, flag });
//     } catch (error) {
//       return rejectWithValue(
//         errorMessage(error, "Failed to update country."),
//       );
//     }
//   },
// );

// // Delete country
// export const deleteCountry = createAsyncThunk<
//   void,
//   string,
//   { rejectValue: string }
// >("countryState/deleteCountry", async (id, { rejectWithValue }) => {
//   try {
//     await deleteCountryService(id);
//   } catch (error) {
//     return rejectWithValue(
//       errorMessage(error, "Failed to delete country."),
//     );
//   }
// });

// // Create state
// export const createState = createAsyncThunk<
//   void,
//   CreateStateInput,
//   { rejectValue: string }
// >("countryState/createState", async (state, { rejectWithValue }) => {
//   try {
//     await createStateService(state);
//   } catch (error) {
//     return rejectWithValue(
//       errorMessage(error, "Failed to save state."),
//     );
//   }
// });

// // Update state
// export const updateState = createAsyncThunk<
//   void,
//   { id: string } & StateDetailsInput,
//   { rejectValue: string }
// >(
//   "countryState/updateState",
//   async ({ id, ...details }, { rejectWithValue }) => {
//     try {
//       await updateStateService(id, details);
//     } catch (error) {
//       return rejectWithValue(
//         errorMessage(error, "Failed to update state."),
//       );
//     }
//   },
// );

// // Delete state
// export const deleteState = createAsyncThunk<
//   void,
//   string,
//   { rejectValue: string }
// >("countryState/deleteState", async (id, { rejectWithValue }) => {
//   try {
//     await deleteStateService(id);
//   } catch (error) {
//     return rejectWithValue(
//       errorMessage(error, "Failed to delete state."),
//     );
//   }
// });

// const countryStateSlice = createSlice({
//   name: "countryState",
//   initialState,

//   reducers: {
//     // Pass a country ID to clear only that country's cache.
//     // Call without a payload to clear all cached states.
//     clearStates(state, action: { payload?: string } ) {
//       const countryId = action.payload;

//       if (countryId) {
//         delete state.statesByCountry[countryId];
//         delete state.statesLoadingByCountry[countryId];
//         delete state.stateErrorsByCountry[countryId];
//         delete state.statesRequestIdsByCountry[countryId];
//       } else {
//         state.statesByCountry = {};
//         state.statesLoadingByCountry = {};
//         state.stateErrorsByCountry = {};
//         state.statesRequestIdsByCountry = {};
//       }
//     },

//     clearCountryMutationError(state) {
//       state.countryMutationError = null;
//     },

//     clearStateMutationError(state) {
//       state.stateMutationError = null;
//     },
//   },

//   extraReducers: (builder) => {
//     builder
//       // Countries: pending
//       .addCase(fetchCountries.pending, (state, action) => {
//         state.countriesLoading = true;
//         state.countryError = null;
//         state.countriesRequestId = action.meta.requestId;
//       })

//       // Countries: success
//       .addCase(fetchCountries.fulfilled, (state, action) => {
//         if (state.countriesRequestId !== action.meta.requestId) {
//           return;
//         }

//         state.countries = action.payload;
//         state.countriesLoading = false;
//         state.countriesRequestId = null;
//       })

//       // Countries: failure
//       .addCase(fetchCountries.rejected, (state, action) => {
//         if (state.countriesRequestId !== action.meta.requestId) {
//           return;
//         }

//         state.countriesLoading = false;
//         state.countryError =
//           action.payload ?? "Failed to load countries.";
//         state.countriesRequestId = null;
//       })

//       // States for a particular country: pending
//       .addCase(fetchStatesByCountry.pending, (state, action) => {
//         const countryId = action.meta.arg;

//         state.statesLoadingByCountry[countryId] = true;
//         state.stateErrorsByCountry[countryId] = null;
//         state.statesRequestIdsByCountry[countryId] =
//           action.meta.requestId;
//       })

//       // States for a particular country: success
//       .addCase(fetchStatesByCountry.fulfilled, (state, action) => {
//         const countryId = action.meta.arg;

//         if (
//           state.statesRequestIdsByCountry[countryId] !==
//           action.meta.requestId
//         ) {
//           return;
//         }

//         state.statesByCountry[countryId] = action.payload;
//         state.statesLoadingByCountry[countryId] = false;

//         delete state.statesRequestIdsByCountry[countryId];
//       })

//       // States for a particular country: failure
//       .addCase(fetchStatesByCountry.rejected, (state, action) => {
//         const countryId = action.meta.arg;

//         if (
//           state.statesRequestIdsByCountry[countryId] !==
//           action.meta.requestId
//         ) {
//           return;
//         }

//         state.statesLoadingByCountry[countryId] = false;
//         state.stateErrorsByCountry[countryId] =
//           action.payload ?? "Failed to load states.";

//         delete state.statesRequestIdsByCountry[countryId];
//       })

//       // Create country
//       .addCase(createCountry.pending, (state) => {
//         state.countryMutationLoading = true;
//         state.countryMutationError = null;
//       })
//       .addCase(createCountry.fulfilled, (state) => {
//         state.countryMutationLoading = false;
//       })
//       .addCase(createCountry.rejected, (state, action) => {
//         state.countryMutationLoading = false;
//         state.countryMutationError =
//           action.payload ?? "Failed to save country.";
//       })

//       // Update country
//       .addCase(updateCountry.pending, (state) => {
//         state.countryMutationLoading = true;
//         state.countryMutationError = null;
//       })
//       .addCase(updateCountry.fulfilled, (state) => {
//         state.countryMutationLoading = false;
//       })
//       .addCase(updateCountry.rejected, (state, action) => {
//         state.countryMutationLoading = false;
//         state.countryMutationError =
//           action.payload ?? "Failed to update country.";
//       })

//       // Delete country
//       .addCase(deleteCountry.pending, (state) => {
//         state.countryMutationLoading = true;
//         state.countryMutationError = null;
//       })
//       .addCase(deleteCountry.fulfilled, (state) => {
//         state.countryMutationLoading = false;
//       })
//       .addCase(deleteCountry.rejected, (state, action) => {
//         state.countryMutationLoading = false;
//         state.countryMutationError =
//           action.payload ?? "Failed to delete country.";
//       })

//       // Create state
//       .addCase(createState.pending, (state) => {
//         state.stateMutationLoading = true;
//         state.stateMutationError = null;
//       })
//       .addCase(createState.fulfilled, (state) => {
//         state.stateMutationLoading = false;
//       })
//       .addCase(createState.rejected, (state, action) => {
//         state.stateMutationLoading = false;
//         state.stateMutationError =
//           action.payload ?? "Failed to save state.";
//       })

//       // Update state
//       .addCase(updateState.pending, (state) => {
//         state.stateMutationLoading = true;
//         state.stateMutationError = null;
//       })
//       .addCase(updateState.fulfilled, (state) => {
//         state.stateMutationLoading = false;
//       })
//       .addCase(updateState.rejected, (state, action) => {
//         state.stateMutationLoading = false;
//         state.stateMutationError =
//           action.payload ?? "Failed to update state.";
//       })

//       // Delete state
//       .addCase(deleteState.pending, (state) => {
//         state.stateMutationLoading = true;
//         state.stateMutationError = null;
//       })
//       .addCase(deleteState.fulfilled, (state) => {
//         state.stateMutationLoading = false;
//       })
//       .addCase(deleteState.rejected, (state, action) => {
//         state.stateMutationLoading = false;
//         state.stateMutationError =
//           action.payload ?? "Failed to delete state.";
//       });
//   },
// });

// export const {
//   clearStates,
//   clearCountryMutationError,
//   clearStateMutationError,
// } = countryStateSlice.actions;

// export default countryStateSlice.reducer;










// import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
// import type { Country, CreateStateInput, State, StateDetailsInput } from "@/modules/masters/types";
// import {
//   createCountry as createCountryService,
//   createState as createStateService,
//   deleteCountry as deleteCountryService,
//   deleteState as deleteStateService,
//   getCountries,
//   getStates,
//   updateCountry as updateCountryService,
//   updateState as updateStateService,
// } from "@/modules/masters/services/countryState.service";

// interface CountryStateState {
//   countries: Country[];
//   states: State[];
//   countriesLoading: boolean;
//   statesLoading: boolean;
//   countryError: string | null;
//   stateError: string | null;
//   countryMutationLoading: boolean;
//   stateMutationLoading: boolean;
//   countryMutationError: string | null;
//   stateMutationError: string | null;
//   countriesRequestId: string | null;
//   statesRequestId: string | null;
// }

// const initialState: CountryStateState = {
//   countries: [],
//   states: [],
//   countriesLoading: true,
//   statesLoading: false,
//   countryError: null,
//   stateError: null,
//   countryMutationLoading: false,
//   stateMutationLoading: false,
//   countryMutationError: null,
//   stateMutationError: null,
//   countriesRequestId: null,
//   statesRequestId: null,
// };

// function errorMessage(error: unknown, fallback: string): string {
//   return error instanceof Error ? error.message : fallback;
// }

// export const fetchCountries = createAsyncThunk<Country[], void, { rejectValue: string }>(
//   "countryState/fetchCountries",
//   async (_, { rejectWithValue }) => {
//     try {
//       return await getCountries();
//     } catch (error) {
//       return rejectWithValue(errorMessage(error, "Failed to load countries."));
//     }
//   },
// );

// export const fetchStatesByCountry = createAsyncThunk<
//   State[],
//   string,
//   { rejectValue: string }
// >(
//   "countryState/fetchStatesByCountry",
//   async (countryId, { rejectWithValue }) => {
//     try {
//       const states = await getStates();
//       return states.filter((state) => String(state.countryId) === String(countryId));
//     } catch (error) {
//       return rejectWithValue(errorMessage(error, "Failed to load states."));
//     }
//   },
// );

// export const createCountry = createAsyncThunk<
//   void,
//   Pick<Country, "name" | "code"> & { flag: File },
//   { rejectValue: string }
// >(
//   "countryState/createCountry",
//   async (country, { rejectWithValue }) => {
//     try {
//       await createCountryService(country);
//     } catch (error) {
//       return rejectWithValue(errorMessage(error, "Failed to save country."));
//     }
//   },
// );

// export const updateCountry = createAsyncThunk<
//   void,
//   { id: string; name: string; code: string; flag?: File },
//   { rejectValue: string }
// >(
//   "countryState/updateCountry",
//   async ({ id, name, code, flag }, { rejectWithValue }) => {
//     try {
//       await updateCountryService(id, { name, code, flag });
//     } catch (error) {
//       return rejectWithValue(errorMessage(error, "Failed to update country."));
//     }
//   },
// );

// export const deleteCountry = createAsyncThunk<void, string, { rejectValue: string }>(
//   "countryState/deleteCountry",
//   async (id, { rejectWithValue }) => {
//     try {
//       await deleteCountryService(id);
//     } catch (error) {
//       return rejectWithValue(errorMessage(error, "Failed to delete country."));
//     }
//   },
// );

// export const createState = createAsyncThunk<
//   void,
//   CreateStateInput,
//   { rejectValue: string }
// >(
//   "countryState/createState",
//   async (state, { rejectWithValue }) => {
//     try {
//       await createStateService(state);
//     } catch (error) {
//       return rejectWithValue(errorMessage(error, "Failed to save state."));
//     }
//   },
// );

// export const updateState = createAsyncThunk<
//   void,
//   { id: string } & StateDetailsInput,
//   { rejectValue: string }
// >(
//   "countryState/updateState",
//   async ({ id, ...details }, { rejectWithValue }) => {
//     try {
//       await updateStateService(id, details);
//     } catch (error) {
//       return rejectWithValue(errorMessage(error, "Failed to update state."));
//     }
//   },
// );

// export const deleteState = createAsyncThunk<void, string, { rejectValue: string }>(
//   "countryState/deleteState",
//   async (id, { rejectWithValue }) => {
//     try {
//       await deleteStateService(id);
//     } catch (error) {
//       return rejectWithValue(errorMessage(error, "Failed to delete state."));
//     }
//   },
// );

// const countryStateSlice = createSlice({
//   name: "countryState",
//   initialState,
//   reducers: {
//     clearStates(state) {
//       state.states = [];
//       state.statesLoading = false;
//       state.stateError = null;
//       state.statesRequestId = null;
//     },
//     clearCountryMutationError(state) {
//       state.countryMutationError = null;
//     },
//     clearStateMutationError(state) {
//       state.stateMutationError = null;
//     },
//   },
//   extraReducers: (builder) => {
//     builder
//       .addCase(fetchCountries.pending, (state, action) => {
//         state.countriesLoading = true;
//         state.countryError = null;
//         state.countriesRequestId = action.meta.requestId;
//       })
//       .addCase(fetchCountries.fulfilled, (state, action) => {
//         if (state.countriesRequestId !== action.meta.requestId) return;
//         state.countries = action.payload;
//         state.countriesLoading = false;
//         state.countriesRequestId = null;
//       })
//       .addCase(fetchCountries.rejected, (state, action) => {
//         if (state.countriesRequestId !== action.meta.requestId) return;
//         state.countriesLoading = false;
//         state.countryError = action.payload ?? "Failed to load countries.";
//         state.countriesRequestId = null;
//       })
//       .addCase(fetchStatesByCountry.pending, (state, action) => {
//         state.states = [];
//         state.statesLoading = true;
//         state.stateError = null;
//         state.statesRequestId = action.meta.requestId;
//       })
//       .addCase(fetchStatesByCountry.fulfilled, (state, action) => {
//         if (state.statesRequestId !== action.meta.requestId) return;
//         state.states = action.payload;
//         state.statesLoading = false;
//         state.statesRequestId = null;
//       })
//       .addCase(fetchStatesByCountry.rejected, (state, action) => {
//         if (state.statesRequestId !== action.meta.requestId) return;
//         state.statesLoading = false;
//         state.stateError = action.payload ?? "Failed to load states.";
//         state.statesRequestId = null;
//       })
//       .addCase(createCountry.pending, (state) => {
//         state.countryMutationLoading = true;
//         state.countryMutationError = null;
//       })
//       .addCase(createCountry.fulfilled, (state) => {
//         state.countryMutationLoading = false;
//       })
//       .addCase(createCountry.rejected, (state, action) => {
//         state.countryMutationLoading = false;
//         state.countryMutationError = action.payload ?? "Failed to save country.";
//       })
//       .addCase(updateCountry.pending, (state) => {
//         state.countryMutationLoading = true;
//         state.countryMutationError = null;
//       })
//       .addCase(updateCountry.fulfilled, (state) => {
//         state.countryMutationLoading = false;
//       })
//       .addCase(updateCountry.rejected, (state, action) => {
//         state.countryMutationLoading = false;
//         state.countryMutationError = action.payload ?? "Failed to update country.";
//       })
//       .addCase(deleteCountry.pending, (state) => {
//         state.countryMutationLoading = true;
//         state.countryMutationError = null;
//       })
//       .addCase(deleteCountry.fulfilled, (state) => {
//         state.countryMutationLoading = false;
//       })
//       .addCase(deleteCountry.rejected, (state, action) => {
//         state.countryMutationLoading = false;
//         state.countryMutationError = action.payload ?? "Failed to delete country.";
//       })
//       .addCase(createState.pending, (state) => {
//         state.stateMutationLoading = true;
//         state.stateMutationError = null;
//       })
//       .addCase(createState.fulfilled, (state) => {
//         state.stateMutationLoading = false;
//       })
//       .addCase(createState.rejected, (state, action) => {
//         state.stateMutationLoading = false;
//         state.stateMutationError = action.payload ?? "Failed to save state.";
//       })
//       .addCase(updateState.pending, (state) => {
//         state.stateMutationLoading = true;
//         state.stateMutationError = null;
//       })
//       .addCase(updateState.fulfilled, (state) => {
//         state.stateMutationLoading = false;
//       })
//       .addCase(updateState.rejected, (state, action) => {
//         state.stateMutationLoading = false;
//         state.stateMutationError = action.payload ?? "Failed to update state.";
//       })
//       .addCase(deleteState.pending, (state) => {
//         state.stateMutationLoading = true;
//         state.stateMutationError = null;
//       })
//       .addCase(deleteState.fulfilled, (state) => {
//         state.stateMutationLoading = false;
//       })
//       .addCase(deleteState.rejected, (state, action) => {
//         state.stateMutationLoading = false;
//         state.stateMutationError = action.payload ?? "Failed to delete state.";
//       });
//   },
// });

// export const { clearStates, clearCountryMutationError, clearStateMutationError } =
//   countryStateSlice.actions;
// export default countryStateSlice.reducer;