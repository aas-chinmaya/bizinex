import { configureStore } from "@reduxjs/toolkit";
import mastersReducer from "@/modules/masters/store/masterSlice";
import roleAccessReducer from "@/modules/roleAccess/store/roleAccessSlice";
import userReducer from "@/modules/users/store/userSlice";
import authReducer from "@/modules/auth/store/authSlice";
import vendorReducer from "@/modules/vendor/store/vendorSlice";
import businessReducer from "@/modules/business/store/businessSlice";
import { masterReducer as businessSetupMasterReducer } from "@/modules/business/setup";
import globalDocumentTypeReducer from "@/modules/vendor/masters/store/globalDocumentTypeSlice";
import vendorCategoryReducer from "@/modules/vendor/masters/store/vendorCategorySlice";
import customersReducer from "@/modules/customers/store/customers.slice";
import warehouseReducer from "@/modules/warehouse/store/warehouseSlice";
import countryStateReducer from "@/modules/masters/store/countryState.slice";
import stockAdjustmentReducer from "@/modules/inventory/store/stock-adjustment.slice";
import stockOverviewReducer from "@/modules/inventory/store/stock-overview.slice";
import purchaseReducer from "@/modules/purchase/PurchaseEntry/store/purchaseSlice";
import purchaseLookupReducer from "@/modules/purchase/PurchaseEntry/store/purchaseLookupSlice";
import customerOverviewReducer from "@/modules/customers/store/customerOverview.slice";
import purchaseOrderReducer from "@/modules/purchase/purchase-orders/store/purchaseOrderSlice";
import grnReducer from "@/modules/purchase/grn/store/grnSlice";
import reportMasterReducer from "@/modules/reports/reportMaster/store/Reportmaster.slice";
// RTK Query
import { baseApi } from "@/services/baseApi";

const store = configureStore({
  reducer: {
    masters: mastersReducer,
    roleAccess: roleAccessReducer,
    users: userReducer,
    auth: authReducer,
    vendors: vendorReducer,
    business: businessReducer,
    customers: customersReducer,
    businessSetupMasters: businessSetupMasterReducer,
    vendorDocumentTypes: globalDocumentTypeReducer,
    vendorCategories: vendorCategoryReducer,
    warehouse: warehouseReducer,
    countryState: countryStateReducer,
    stockAdjustments: stockAdjustmentReducer,
    stockOverview: stockOverviewReducer,
    purchase: purchaseReducer,
    purchaseLookup: purchaseLookupReducer,
    customerOverview: customerOverviewReducer,
    purchaseOrder: purchaseOrderReducer,
    grn: grnReducer,
    reportMaster: reportMasterReducer,
    // RTK Query
    [baseApi.reducerPath]: baseApi.reducer,
  },

  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware().concat(baseApi.middleware),
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
export type AppStore = typeof store;

export default store;
