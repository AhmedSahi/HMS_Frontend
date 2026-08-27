// Backend ke /users/me/access endpoint se jo shape aata hai, wahi yahan define karo
export interface AccessInfo {
  is_superuser: boolean;
  roles: string[];
  permissions: string[];
}

export interface AuthContextType {
  token: string | null;
  user: AccessInfo | null;       // <-- pehle "DecodedToken" tha, ab "AccessInfo | null"
  isAuthenticated: boolean;
  isLoading: boolean;             // <-- YE NAYA FIELD ADD KARNA THA, missing thi isliye error aa raha tha
  login: (token: string) => void;
  logout: () => void;
  hasRole: (allowedRoles: string[]) => boolean;
  hasPermission: (permission: string) => boolean;
}