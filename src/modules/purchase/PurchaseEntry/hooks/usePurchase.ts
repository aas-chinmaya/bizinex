import { useCallback } from "react";
import { useDispatch, useSelector } from "react-redux";
import type { ThunkDispatch, UnknownAction } from "@reduxjs/toolkit";
import { inventoryApi } from "@/modules/inventory/api/inventory.api";
import {
  clearError,
  clearForContextChange,
  clearSelected,
  createPurchase,
  fetchPurchaseById,
  fetchPurchases,
  markInventoryComplete,
  selectPurchase,
  setPurchaseContext,
  setViewMode,
  updatePurchase,
  type PurchaseRootState,
} from "../store/purchaseSlice";
import type { PurchasePayload, ViewMode } from "../types/purchase.types";

type AppDispatch = ThunkDispatch<PurchaseRootState, unknown, UnknownAction>;

/** Single entry point for purchase state + actions. */
export const usePurchase = () => {
  const dispatch = useDispatch<AppDispatch>();
  const state = useSelector(selectPurchase);

  const loadAll = useCallback(
    (contextKey = state.contextKey, force = false) => {
      dispatch(setPurchaseContext(contextKey));
      return dispatch(fetchPurchases({ contextKey, force }));
    },
    [dispatch, state.contextKey],
  );
  const loadOne = useCallback((id: string) => dispatch(fetchPurchaseById(id)), [dispatch]);
  const resetForContextChange = useCallback(
    () => dispatch(clearForContextChange()),
    [dispatch],
  );

  // .unwrap() lets callers await the result and catch the error message
  const createEntry = useCallback(
    (payload: PurchasePayload) => dispatch(createPurchase(payload)).unwrap(),
    [dispatch]
  );
  const updateEntry = useCallback(
    (id: string, data: PurchasePayload) => dispatch(updatePurchase({ id, data })).unwrap(),
    [dispatch]
  );
  const addToInventory = useCallback(
    async (purchaseEntryId: string) => {
      await inventoryApi.createOpeningStock(purchaseEntryId);
    },
    [],
  );
  const markEntryInventoryComplete = useCallback(
    (purchaseEntryId: string) => dispatch(markInventoryComplete(purchaseEntryId)),
    [dispatch],
  );

  return {
    ...state,
    loadAll,
    loadOne,
    createEntry,
    updateEntry,
    addToInventory,
    markEntryInventoryComplete,
    changeView: useCallback((mode: ViewMode) => dispatch(setViewMode(mode)), [dispatch]),
    dismissError: () => dispatch(clearError()),
    clearSelected: () => dispatch(clearSelected()),
    clearForContextChange: resetForContextChange,
  };
};
