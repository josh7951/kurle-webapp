export type ClientRegisterRequest = {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  dateOfBirth: string;
  acceptedTerms: true;
  phoneNumber: string;
  zipCode: string;
};

export type UserResponse = {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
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
