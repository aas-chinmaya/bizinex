export interface Module {
  id?: string;
  name: string;
  route: string;
  description: string;
  priority: number;
  createdAt?: string;
  updatedAt?: string;
}

export interface Submodule {
  id?: string;
  name: string;
  route: string;
  description: string;
  priority: number;
  moduleId: string;
  module?: Module | null;
  createdAt?: string;
  updatedAt?: string;
}

export interface Feature {
  id?: string | number;
  name: string;
  route: string;
  description: string;
  priority: number;
  moduleId: string | number;
  subModuleId: string | number;
  module?: Module | null;
  subModule?: Submodule | null;
  createdAt?: string;
  updatedAt?: string;
}

export interface API {
  id?: string | number;
  name: string;
  method: string;
  route: string;
  description: string;
  priority: number;
  featureId: string | number;
  subModuleId: string | number;
  moduleId: string | number;
  module?: Module | null;
  subModule?: Submodule | null;
  feature?: Feature | null;
  createdAt?: string;
  updatedAt?: string;
}

export interface Role {
  id?: string | number;
  name: string;
  description: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface Country {
  id: string;
  name: string;
  code: string;
  flag: string | null;
  flagType: string | null;
  flagUrl?: string | null;
  isActive?: boolean;
  isDeleted?: boolean;
}

export interface State {
  id: string;
  name: string;
  countryId: string;
  stateCode?: string | null;
  isUnionTerritory?: boolean;
  isActive?: boolean;
  isDeleted?: boolean;
}

export type StateDetailsInput = Pick<State, "name"> & {
  stateCode: string | null;
  isUnionTerritory: boolean;
};

export type CreateStateInput = Pick<State, "countryId"> & StateDetailsInput;
