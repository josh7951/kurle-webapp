export type ClientRegisterRequest = {
  email: string;
  password: string;
  fullName: string;
  displayName: string;
  dateOfBirth: string;
  acceptedTerms: true;
  phoneNumber: string;
  zipCode: string;
};

export type StylistRegisterRequest = {
  email: string;
  password: string;
  fullName: string;
  dateOfBirth: string;
  acceptedTerms: true;
  businessName: string;
  businessPhoneNumber: string;
  businessAddress: string;
  businessCity: string;
  businessState: string;
  businessZipCode: string;
};

export type LoginRequest = {
  email: string;
  password: string;
};

export type UserResponse = {
  id: string;
  email: string;
  fullName: string;
  role: string | number;
  isEmailVerified: boolean;
  createdAt: string;
};

export type ApiProblemDetails = {
  title?: string;
  detail?: string;
  message?: string;
  errors?: Record<string, string[]>;
};
