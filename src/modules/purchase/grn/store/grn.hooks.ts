import { useDispatch, useSelector, type TypedUseSelectorHook } from "react-redux";
// Adjust this import to wherever your store file lives
import type { RootState, AppDispatch } from "@/store/store";

export const useGRNDispatch = () => useDispatch<AppDispatch>();
export const useGRNSelector: TypedUseSelectorHook<RootState> = useSelector;
