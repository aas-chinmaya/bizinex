"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { Pencil, Plus, RefreshCw, Search, Trash2 } from "lucide-react";

import { Button } from "@/components/ui";
import { notify } from "@/lib/toast";
import type {
  Country,
  CreateStateInput,
  State,
  StateDetailsInput,
} from "@/modules/masters/types";
import { useAppDispatch, useAppSelector } from "@/store/hooks";

import {
  clearStates,
  createCountry,
  createState,
  deleteCountry,
  deleteState,
  fetchCountries,
  fetchStatesByCountry,
  updateCountry,
  updateState,
} from "@/modules/masters/store/countryState.slice";

import AddCountry from "./addCountry";
import EditCountry from "./editCountry";
import DeleteCountry from "./deleteCountry";
import AllState from "../state/allState";

export default function AllCountry() {
  const dispatch = useAppDispatch();

  const {
    countries,
    statesByCountry,
    statesLoadingByCountry,
    stateErrorsByCountry,
    countriesLoading: isLoadingCountries,
    countryError,
    countryMutationLoading,
  } = useAppSelector((state) => state.countryState);

  const [countrySearch, setCountrySearch] = useState("");
  const [selectedCountryId, setSelectedCountryId] = useState<
    string | number | null
  >(null);
  const [showCountryModal, setShowCountryModal] = useState(false);
  const [editCountryTarget, setEditCountryTarget] = useState<Country | null>(
    null,
  );
  const [deleteCountryTarget, setDeleteCountryTarget] =
    useState<Country | null>(null);

  const loadCountries = useCallback(async () => {
    try {
      await dispatch(fetchCountries()).unwrap();
    } catch {
      // The Redux slice stores the error in countryError.
    }
  }, [dispatch]);

  useEffect(() => {
    void loadCountries();
  }, [loadCountries]);

  const selectedCountry = useMemo(
    () =>
      countries.find(
        (country: Country) =>
          String(country.id) === String(selectedCountryId),
      ) ?? null,
    [countries, selectedCountryId],
  );

  const filteredCountries = useMemo(() => {
    const search = countrySearch.trim().toLowerCase();

    if (!search) return countries;

    return countries.filter((country: Country) =>
      `${country.name} ${country.code}`.toLowerCase().includes(search),
    );
  }, [countries, countrySearch]);

  // Derive state data from the cache for the selected country.
  const selectedCountryKey =
    selectedCountryId === null ? null : String(selectedCountryId);

  const states: State[] =
    selectedCountryKey !== null
      ? (statesByCountry[selectedCountryKey] ?? [])
      : [];

  const isLoadingStates =
    selectedCountryKey !== null
      ? (statesLoadingByCountry[selectedCountryKey] ?? false)
      : false;

  const stateError =
    selectedCountryKey !== null
      ? (stateErrorsByCountry[selectedCountryKey] ?? null)
      : null;

  // Fetch states only when the selected country's cache has not been loaded.
  useEffect(() => {
    if (selectedCountryKey === null) {
      return;
    }

    if (statesByCountry[selectedCountryKey] !== undefined) {
      return;
    }

    void dispatch(fetchStatesByCountry(selectedCountryKey));
  }, [dispatch, selectedCountryKey, statesByCountry]);

  const handleAddCountry = async (
    country: Pick<Country, "name" | "code"> & { flag: File },
  ) => {
    try {
      await dispatch(createCountry(country)).unwrap();

      notify.success("Country saved successfully.");
      setShowCountryModal(false);

      const refreshedCountries = await dispatch(fetchCountries()).unwrap();

      const createdCountry = refreshedCountries.find(
        (item: Country) =>
          item.code === country.code && item.name === country.name,
      );

      if (createdCountry) {
        setSelectedCountryId(createdCountry.id);
      }
    } catch (error: unknown) {
      notify.error(
        typeof error === "string"
          ? error
          : error instanceof Error
            ? error.message
            : "Failed to save country.",
      );
      throw error;
    }
  };

  const handleAddState = async (state: CreateStateInput) => {
    try {
      await dispatch(createState(state)).unwrap();

      notify.success("State saved successfully.");

      // Refresh the country associated with the newly created state.
      await dispatch(fetchStatesByCountry(String(state.countryId))).unwrap();
    } catch (error: unknown) {
      notify.error(
        typeof error === "string"
          ? error
          : error instanceof Error
            ? error.message
            : "Failed to save state.",
      );
      throw error;
    }
  };

  const saveCountry = async (
    country: Country,
    values: { name: string; code: string; flag?: File },
  ) => {
    try {
      await dispatch(
        updateCountry({
          id: country.id,
          name: values.name,
          code: values.code,
          flag: values.flag,
        }),
      ).unwrap();

      notify.success("Country updated successfully.");
      setEditCountryTarget(null);

      await dispatch(fetchCountries()).unwrap();
    } catch (error: unknown) {
      notify.error(
        typeof error === "string"
          ? error
          : error instanceof Error
            ? error.message
            : "Failed to update country.",
      );
      throw error;
    }
  };

  const confirmDeleteCountry = async () => {
    if (!deleteCountryTarget) return;

    const deletedCountryId = deleteCountryTarget.id;

    try {
      await dispatch(deleteCountry(deletedCountryId)).unwrap();

      notify.success("Country deleted successfully.");

      if (String(selectedCountryId) === String(deletedCountryId)) {
        dispatch(clearStates(String(deletedCountryId)));
        setSelectedCountryId(null);
      }

      setDeleteCountryTarget(null);

      await dispatch(fetchCountries()).unwrap();
    } catch (error: unknown) {
      notify.error(
        typeof error === "string"
          ? error
          : error instanceof Error
            ? error.message
            : "Failed to delete country.",
      );
    }
  };

  const handleUpdateState = async (
    id: string,
    details: StateDetailsInput,
  ) => {
    try {
      await dispatch(updateState({ id, ...details })).unwrap();

      notify.success("State updated successfully.");

      if (selectedCountryKey !== null) {
        await dispatch(fetchStatesByCountry(selectedCountryKey)).unwrap();
      }
    } catch (error: unknown) {
      notify.error(
        typeof error === "string"
          ? error
          : error instanceof Error
            ? error.message
            : "Failed to update state.",
      );
      throw error;
    }
  };

  const handleDeleteState = async (id: string) => {
    try {
      await dispatch(deleteState(id)).unwrap();

      notify.success("State deleted successfully.");

      if (selectedCountryKey !== null) {
        await dispatch(fetchStatesByCountry(selectedCountryKey)).unwrap();
      }
    } catch (error: unknown) {
      notify.error(
        typeof error === "string"
          ? error
          : error instanceof Error
            ? error.message
            : "Failed to delete state.",
      );
      throw error;
    }
  };

  const handleRefreshStates = () => {
    if (selectedCountryKey !== null) {
      void dispatch(fetchStatesByCountry(selectedCountryKey));
    }
  };

  return (
    <main className="min-h-screen bg-gray-50">
      <div className="mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">
            Country &amp; State Management
          </h1>
        </div>

        <div className="grid grid-cols-1 items-stretch gap-8 xl:grid-cols-2">
          {/* Countries */}
          <section className="overflow-hidden rounded-xl border border-gray-100 bg-white shadow-lg">
            <div className="border-b border-gray-200 p-6">
              <h2 className="mb-4 text-2xl font-bold text-gray-900">
                Countries
              </h2>

              <div className="flex gap-3">
                <div className="relative min-w-0 flex-1">
                  <Search
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                    size={20}
                  />

                  <label htmlFor="country-search" className="sr-only">
                    Search countries
                  </label>

                  <input
                    id="country-search"
                    type="search"
                    value={countrySearch}
                    onChange={(event) => setCountrySearch(event.target.value)}
                    placeholder="Search countries..."
                    className="w-full rounded-lg border border-gray-200 py-2.5 pl-10 pr-4 text-sm text-gray-900 outline-none focus:ring-2 focus:ring-primary"
                  />
                </div>

                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => void loadCountries()}
                  disabled={isLoadingCountries}
                  aria-label="Refresh countries"
                  className="shrink-0"
                >
                  <RefreshCw
                    size={16}
                    className={isLoadingCountries ? "animate-spin" : ""}
                  />
                </Button>

                <Button
                  type="button"
                  onClick={() => setShowCountryModal(true)}
                  className="flex shrink-0 items-center gap-2"
                >
                  <Plus size={18} />
                  Add Country
                </Button>
              </div>
            </div>

            {countryError ? (
              <div className="p-10 text-center">
                <p role="alert" className="mb-3 text-sm text-red-600">
                  {countryError}
                </p>

                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => void loadCountries()}
                >
                  Try again
                </Button>
              </div>
            ) : isLoadingCountries ? (
              <div className="p-10 text-center text-sm text-gray-500">
                Loading countries...
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[420px]">
                  <thead className="border-b border-gray-200 bg-gray-100">
                    <tr>
                      <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">
                        Country
                      </th>
                      <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">
                        Code
                      </th>
                      <th className="px-6 py-3 text-center text-sm font-semibold text-gray-900">
                        Action
                      </th>
                    </tr>
                  </thead>

                  <tbody>
                    {filteredCountries.length === 0 ? (
                      <tr>
                        <td
                          colSpan={3}
                          className="px-6 py-10 text-center text-sm text-gray-500"
                        >
                          {countries.length === 0
                            ? "No countries found. Add the first one."
                            : "No countries match your search."}
                        </td>
                      </tr>
                    ) : (
                      filteredCountries.map((country: Country) => {
                        const countryId = country.id;
                        const isSelected =
                          String(countryId) === String(selectedCountryId);

                        return (
                          <tr
                            key={countryId}
                            onClick={() => setSelectedCountryId(countryId)}
                            className={`cursor-pointer border-b border-gray-200 transition ${
                              isSelected
                                ? "bg-indigo-50"
                                : "hover:bg-gray-50"
                            }`}
                          >
                            <td className="px-6 py-5">
                              <button
                                type="button"
                                aria-pressed={isSelected}
                                onClick={() => setSelectedCountryId(countryId)}
                                className="flex w-full items-center gap-3 text-left text-sm font-medium text-gray-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                              >
                                {(country.flagUrl ||
                                  country.flag?.startsWith("http")) && (
                                  <img
                                    src={country.flagUrl ?? country.flag ?? ""}
                                    alt={`${country.name} flag`}
                                    width={40}
                                    height={30}
                                    loading="lazy"
                                    className="h-[30px] w-10 rounded border border-gray-200 object-cover"
                                  />
                                )}

                                {country.name}
                              </button>
                            </td>

                            <td className="px-6 py-5 text-sm text-gray-600">
                              +{country.code}
                            </td>

                            <td className="px-6 py-4">
                              <div className="flex justify-center gap-2">
                                <button
                                  type="button"
                                  title="Edit country"
                                  aria-label={`Edit ${country.name}`}
                                  onClick={(event) => {
                                    event.stopPropagation();
                                    setEditCountryTarget(country);
                                  }}
                                  className="rounded-lg p-2 text-blue-600 transition hover:bg-blue-50"
                                >
                                  <Pencil size={17} />
                                </button>

                                <button
                                  type="button"
                                  title="Delete country"
                                  aria-label={`Delete ${country.name}`}
                                  onClick={(event) => {
                                    event.stopPropagation();
                                    setDeleteCountryTarget(country);
                                  }}
                                  className="rounded-lg p-2 text-red-600 transition hover:bg-red-50"
                                >
                                  <Trash2 size={17} />
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>
            )}
          </section>

          {/* States for the selected country */}
          <AllState
            country={selectedCountry}
            states={states}
            isLoading={isLoadingStates}
            error={stateError ?? ""}
            onReload={handleRefreshStates}
            onCreate={handleAddState}
            onUpdate={handleUpdateState}
            onDelete={handleDeleteState}
          />
        </div>
      </div>

      <AddCountry
        open={showCountryModal}
        onClose={() => setShowCountryModal(false)}
        onSubmit={handleAddCountry}
        isSaving={countryMutationLoading}
      />

      <EditCountry
        open={editCountryTarget !== null}
        country={editCountryTarget}
        isSaving={countryMutationLoading}
        onClose={() => setEditCountryTarget(null)}
        onSave={saveCountry}
      />

      <DeleteCountry
        open={deleteCountryTarget !== null}
        name={deleteCountryTarget?.name ?? ""}
        loading={countryMutationLoading}
        onConfirm={() => void confirmDeleteCountry()}
        onCancel={() => setDeleteCountryTarget(null)}
      />
    </main>
  );
}














// "use client";

// import { useCallback, useEffect, useMemo, useState } from "react";
// import { Pencil, Plus, RefreshCw, Search, Trash2 } from "lucide-react";
// import { Button } from "@/components/ui";
// import { notify } from "@/lib/toast";
// import type { Country, CreateStateInput, State, StateDetailsInput } from "@/modules/masters/types";
// import { useAppDispatch, useAppSelector } from "@/store/hooks";
// import {
//   clearStates,
//   createCountry,
//   createState,
//   deleteCountry,
//   deleteState,
//   fetchCountries,
//   fetchStatesByCountry,
//   updateCountry,
//   updateState,
// } from "@/modules/masters/store/countryState.slice";
// import AddCountry from "./addCountry";
// import EditCountry from "./editCountry";
// import DeleteCountry from "./deleteCountry";
// import AllState from "../state/allState";

// export default function AllCountry() {
//   const dispatch = useAppDispatch();
//   const {
//     countries,
//     states,
//     countriesLoading: isLoadingCountries,
//     statesLoading: isLoadingStates,
//     countryError,
//     stateError,
//     countryMutationLoading,
//   } = useAppSelector((state) => state.countryState);
//   const [countrySearch, setCountrySearch] = useState("");
//   const [selectedCountryId, setSelectedCountryId] = useState<string | number | null>(null);
//   const [showCountryModal, setShowCountryModal] = useState(false);
//   const [editCountryTarget, setEditCountryTarget] = useState<Country | null>(null);
//   const [deleteCountryTarget, setDeleteCountryTarget] = useState<Country | null>(null);

//   const loadCountries = useCallback(() => dispatch(fetchCountries()), [dispatch]);

//   useEffect(() => {
//     void loadCountries();
//   }, [loadCountries]);

//   const selectedCountry = countries.find(
//     (country) => String(country.id) === String(selectedCountryId),
//   ) ?? null;
//   const filteredCountries = useMemo(() => {
//     const search = countrySearch.trim().toLowerCase();
//     if (!search) return countries;
//     return countries.filter((country) =>
//       `${country.name} ${country.code}`.toLowerCase().includes(search),
//     );
//   }, [countries, countrySearch]);

//   useEffect(() => {
//     if (selectedCountryId === null) {
//       dispatch(clearStates());
//       return;
//     }

//     void dispatch(fetchStatesByCountry(String(selectedCountryId)));
//   }, [dispatch, selectedCountryId]);

//   const handleAddCountry = async (country: Pick<Country, "name" | "code"> & { flag: File }) => {
//     try {
//       await dispatch(createCountry(country)).unwrap();
//       notify.success("Country saved successfully.");
//       setShowCountryModal(false);
//       const result = await dispatch(fetchCountries());
//       if (fetchCountries.fulfilled.match(result)) {
//         const createdCountry = result.payload.find(
//           (item) => item.code === country.code && item.name === country.name,
//         );
//         if (createdCountry) setSelectedCountryId(createdCountry.id);
//       }
//     } catch (error) {
//       notify.error(
//         error instanceof Error ? error.message : typeof error === "string" ? error : "Failed to save country.",
//       );
//       throw error;
//     }
//   };

//   const handleAddState = async (state: CreateStateInput) => {
//     await dispatch(createState(state)).unwrap();
//     notify.success("State saved successfully.");
//     await dispatch(fetchStatesByCountry(state.countryId));
//   };

//   const saveCountry = async (country: Country, values: { name: string; code: string; flag?: File }) => {
//     try {
//       await dispatch(updateCountry({
//         id: country.id,
//         name: values.name,
//         code: values.code,
//         flag: values.flag,
//       })).unwrap();
//       notify.success("Country updated successfully.");
//       setEditCountryTarget(null);
//       await dispatch(fetchCountries());
//     } catch (error) {
//       notify.error(
//         error instanceof Error ? error.message : typeof error === "string" ? error : "Failed to update country.",
//       );
//       throw error;
//     }
//   };

//   const confirmDeleteCountry = async () => {
//     if (!deleteCountryTarget) return;
//     try {
//       await dispatch(deleteCountry(deleteCountryTarget.id)).unwrap();
//       notify.success("Country deleted successfully.");
//       if (String(selectedCountryId) === String(deleteCountryTarget.id)) {
//         setSelectedCountryId(null);
//       }
//       setDeleteCountryTarget(null);
//       await dispatch(fetchCountries());
//     } catch (error) {
//       notify.error(
//         error instanceof Error ? error.message : typeof error === "string" ? error : "Failed to delete country.",
//       );
//     }
//   };

//   const handleUpdateState = async (id: string, details: StateDetailsInput) => {
//     try {
//       await dispatch(updateState({ id, ...details })).unwrap();
//       notify.success("State updated successfully.");
//       if (selectedCountryId !== null) {
//         await dispatch(fetchStatesByCountry(String(selectedCountryId)));
//       }
//     } catch (error) {
//       notify.error(
//         error instanceof Error ? error.message : typeof error === "string" ? error : "Failed to update state.",
//       );
//       throw error;
//     }
//   };

//   const handleDeleteState = async (id: string) => {
//     try {
//       await dispatch(deleteState(id)).unwrap();
//       notify.success("State deleted successfully.");
//       if (selectedCountryId !== null) {
//         await dispatch(fetchStatesByCountry(String(selectedCountryId)));
//       }
//     } catch (error) {
//       notify.error(
//         error instanceof Error ? error.message : typeof error === "string" ? error : "Failed to delete state.",
//       );
//       throw error;
//     }
//   };

//   return (
//     <main className="min-h-screen bg-gray-50">
//       <div className="mx-auto">
//         <div className="mb-8">
//           <h1 className="text-3xl font-bold text-gray-900">Country &amp; State Management</h1>
//         </div>

//         <div className="grid grid-cols-1 items-stretch gap-8 xl:grid-cols-2">
//           <section className="overflow-hidden rounded-xl border border-gray-100 bg-white shadow-lg">
//             <div className="border-b border-gray-200 p-6">
//               <h2 className="mb-4 text-2xl font-bold text-gray-900">Countries</h2>
//               <div className="flex gap-3">
//                 <div className="relative min-w-0 flex-1">
//                   <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
//                   <label htmlFor="country-search" className="sr-only">Search countries</label>
//                   <input
//                     id="country-search"
//                     type="search"
//                     value={countrySearch}
//                     onChange={(event) => setCountrySearch(event.target.value)}
//                     placeholder="Search countries..."
//                     className="w-full rounded-lg border border-gray-200 py-2.5 pl-10 pr-4 text-sm text-gray-900 outline-none focus:ring-2 focus:ring-primary"
//                   />
//                 </div>
//                 <Button
//                   type="button"
//                   variant="outline"
//                   size="sm"
//                   onClick={() => { void loadCountries(); }}
//                   disabled={isLoadingCountries}
//                   aria-label="Refresh countries"
//                   className="shrink-0"
//                 >
//                   <RefreshCw size={16} className={isLoadingCountries ? "animate-spin" : ""} />
//                 </Button>
//                 <Button
//                   type="button"
//                   onClick={() => setShowCountryModal(true)}
//                   className="flex shrink-0 items-center gap-2"
//                 >
//                   <Plus size={18} />
//                   Add Country
//                 </Button>
//               </div>
//             </div>

//             {countryError ? (
//               <div className="p-10 text-center">
//                 <p role="alert" className="mb-3 text-sm text-red-600">{countryError}</p>
//                 <Button type="button" variant="outline" size="sm" onClick={loadCountries}>Try again</Button>
//               </div>
//             ) : isLoadingCountries ? (
//               <div className="p-10 text-center text-sm text-gray-500">Loading countries...</div>
//             ) : (
//               <div className="overflow-x-auto">
//                 <table className="w-full min-w-[420px]">
//                   <thead className="border-b border-gray-200 bg-gray-100">
//                     <tr>
//                       <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">Country</th>
//                       <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">Code</th>
//                       <th className="px-6 py-3 text-center text-sm font-semibold text-gray-900">Action</th>
//                     </tr>
//                   </thead>
//                   <tbody>
//                     {filteredCountries.length === 0 ? (
//                       <tr>
//                         <td colSpan={3} className="px-6 py-10 text-center text-sm text-gray-500">
//                           {countries.length === 0
//                             ? "No countries found. Add the first one."
//                             : "No countries match your search."}
//                         </td>
//                       </tr>
//                     ) : filteredCountries.map((country) => {
//                       const countryId = country.id;
//                       const isSelected = String(countryId) === String(selectedCountryId);
//                       return (
//                         <tr
//                           key={countryId}
//                           onClick={() => {
//                             setSelectedCountryId(countryId);
//                           }}
//                           className={`cursor-pointer border-b border-gray-200 transition ${isSelected ? "bg-indigo-50" : "hover:bg-gray-50"}`}
//                         >
//                           <td className="px-6 py-5">
//                             <button
//                               type="button"
//                               aria-pressed={isSelected}
//                               className="flex w-full items-center gap-3 text-left text-sm font-medium text-gray-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
//                             >
//                               {(country.flagUrl || country.flag?.startsWith("http")) && (
//                                 <img
//                                   src={country.flagUrl ?? country.flag ?? ""}
//                                   alt={`${country.name} flag`}
//                                   width="40"
//                                   height="30"
//                                   loading="lazy"
//                                   className="h-[30px] w-10 rounded border border-gray-200 object-cover"
//                                 />
//                               )}
//                               {country.name}
//                             </button>
//                           </td>
//                           <td className="px-6 py-5 text-sm text-gray-600">+{country.code}</td>
//                           <td className="px-6 py-4">
//                             <div className="flex justify-center gap-2">
//                               <button type="button" title="Edit country" aria-label={`Edit ${country.name}`} onClick={(event) => { event.stopPropagation(); setEditCountryTarget(country); }} className="rounded-lg p-2 text-blue-600 transition hover:bg-blue-50">
//                                 <Pencil size={17} />
//                               </button>
//                               <button type="button" title="Delete country" aria-label={`Delete ${country.name}`} onClick={(event) => { event.stopPropagation(); setDeleteCountryTarget(country); }} className="rounded-lg p-2 text-red-600 transition hover:bg-red-50">
//                                 <Trash2 size={17} />
//                               </button>
//                             </div>
//                           </td>
//                         </tr>
//                       );
//                     })}
//                   </tbody>
//                 </table>
//               </div>
//             )}
//           </section>

//           <AllState
//             country={selectedCountry}
//             states={states}
//             isLoading={isLoadingStates}
//             error={stateError ?? ""}
//             onReload={() => {
//               if (selectedCountryId !== null) {
//                 void dispatch(fetchStatesByCountry(String(selectedCountryId)));
//               }
//             }}
//             onCreate={handleAddState}
//             onUpdate={handleUpdateState}
//             onDelete={handleDeleteState}
//           />
//         </div>
//       </div>

//       <AddCountry
//         open={showCountryModal}
//         onClose={() => setShowCountryModal(false)}
//         onSubmit={handleAddCountry}
//         isSaving={countryMutationLoading}
//       />
//       <EditCountry
//         open={editCountryTarget !== null}
//         country={editCountryTarget}
//         isSaving={countryMutationLoading}
//         onClose={() => setEditCountryTarget(null)}
//         onSave={saveCountry}
//       />
//       <DeleteCountry
//         open={deleteCountryTarget !== null}
//         name={deleteCountryTarget?.name ?? ""}
//         loading={countryMutationLoading}
//         onConfirm={() => { void confirmDeleteCountry(); }}
//         onCancel={() => setDeleteCountryTarget(null)}
//       />
//     </main>
//   );
// }