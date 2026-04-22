import bcrypt from "bcryptjs";

import { ApiError } from "../../utils/api-error";
import { createAccessToken } from "../../utils/jwt";
import { UserModel } from "./user.model";

type SignInRequestDto = {
  email: string;
  password: string;
};

type SignUpRequestDto = {
  name: string;
  email: string;
  password: string;
};

type UserDto = {
  userId: string;
  name: string;
  email: string;
  memberSince: string;
  plan: string;
};

type AuthResponseDto = {
  token: string;
  user: UserDto;
};

const formatMemberSince = (value: Date): string => {
  const monthYear = new Intl.DateTimeFormat("en-US", {
    month: "short",
    year: "numeric",
  }).format(value);

  return `Member since ${monthYear}`;
};

const toUserResponse = (user: {
  _id: { toString(): string };
  name: string;
  email: string;
  memberSince: Date;
  plan: string;
}): UserDto => {
  return {
    userId: user._id.toString(),
    name: user.name,
    email: user.email,
    memberSince: formatMemberSince(user.memberSince),
    plan: user.plan,
  };
};

export const registerUser = async (payload: SignUpRequestDto): Promise<AuthResponseDto> => {
  const existingUser = await UserModel.findOne({ email: payload.email });

  if (existingUser) {
    throw new ApiError(409, "An account with this email already exists");
  }

  const passwordHash = await bcrypt.hash(payload.password, 10);
  const user = await UserModel.create({
    name: payload.name,
    email: payload.email,
    passwordHash,
  });

  const token = createAccessToken({
    userId: user._id.toString(),
    email: user.email,
  });

  return {
    token,
    user: toUserResponse(user),
  };
};

export const loginUser = async (payload: SignInRequestDto): Promise<AuthResponseDto> => {
  const user = await UserModel.findOne({ email: payload.email }).select("+passwordHash");

  if (!user || !user.passwordHash) {
    throw new ApiError(401, "Invalid email or password");
  }

  const isPasswordValid = await bcrypt.compare(payload.password, user.passwordHash);

  if (!isPasswordValid) {
    throw new ApiError(401, "Invalid email or password");
  }

  const token = createAccessToken({
    userId: user._id.toString(),
    email: user.email,
  });

  return {
    token,
    user: toUserResponse(user),
  };
};

export const getCurrentUser = async (userId: string): Promise<UserDto> => {
  const user = await UserModel.findById(userId);

  if (!user) {
    throw new ApiError(404, "User not found");
  }

  return toUserResponse(user);
};