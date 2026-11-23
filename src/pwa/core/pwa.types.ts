export type NetworkStatus =
  | "OFFLINE"
  | "CHECKING_BACKEND"
  | "CONNECTED"
  | "SERVER_UNAVAILABLE";

export type RegistrationStatus =
  | "idle"
  | "unsupported"
  | "disabled" // development mode
  | "registering"
  | "registered"
  | "failed";

export interface PwaState {
  registration: RegistrationStatus;
  network: NetworkStatus;
  updateAvailable: boolean;
  standalone: boolean;
}

export const INITIAL_PWA_STATE: PwaState = {
  registration: "idle",
  network: "CHECKING_BACKEND",
  updateAvailable: false,
  standalone: false,
};
