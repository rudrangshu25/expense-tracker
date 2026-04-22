export type SignInRequestDto = {
  email: string;
  password: string;
};

export type SignUpRequestDto = {
  name: string;
  email: string;
  password: string;
};

export type UserDto = {
  userId: string;
  name: string;
  email: string;
  memberSince: string;
  plan: string;
};

export type AuthResponseDto = {
  token: string;
  user: UserDto;
};

export type MeResponseDto = {
  user: UserDto;
};

export type LogoutResponseDto = {
  success: true;
};

export type SessionResponseDto = {
  userId: string;
};