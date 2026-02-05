import prisma from "@/common/lib/prisma";
import { Role } from "@prisma/client";
import {
  hashPassword,
  comparePassword,
  generateResetToken,
} from "@/common/helpers/passwordUtils";
import {
  generateAccessToken,
  generateRefreshToken,
  verifyRefreshToken,
} from "@/common/helpers/tokenUtils";
import { TokenPayload } from "@/common/types/auth.type";
import { sanitizeEmail } from "@/common/helpers/validators";
import { sendResetEmail } from "@/common/helpers/email";
import axios from "axios";
import { config } from "@/common";

export const register = async (
  email: string,
  password: string,
  fullName: string,
  role: Role = Role.USER,
) => {
  const sanitizedEmail = sanitizeEmail(email);
  const existingUser = await prisma.user.findUnique({
    where: { email: sanitizedEmail },
  });

  if (existingUser) {
    throw new Error("User with this email already exists");
  }

  const hashedPassword = await hashPassword(password);

  const user = await prisma.user.create({
    data: {
      email: sanitizedEmail,
      password: hashedPassword,
      fullName: fullName.trim(),
      role: role,
    },
  });

  const tokenPayload: TokenPayload = {
    userId: user.id,
    email: user.email,
    role: user.role,
  };

  const accessToken = generateAccessToken(tokenPayload);
  const refreshToken = generateRefreshToken(tokenPayload);

  return {
    user: {
      id: user.id,
      email: user.email,
      fullName: user.fullName,
      role: user.role,
    },
    accessToken,
    refreshToken,
  };
};

export const login = async (email: string, password: string) => {
  if (!password) {
    throw new Error("Password is required");
  }

  const sanitizedEmail = sanitizeEmail(email);
  const user = await prisma.user.findUnique({
    where: { email: sanitizedEmail },
  });

  if (!user) {
    throw new Error("Invalid email or password");
  }

  if (!user.password) {
    throw new Error(
      "This account does not have a password. Please login with Google.",
    );
  }

  const isPasswordValid = await comparePassword(password, user.password);

  if (!isPasswordValid) {
    throw new Error("Invalid email or password");
  }

  await prisma.user.update({
    where: { id: user.id },
    data: { lastLogin: new Date() },
  });

  const tokenPayload: TokenPayload = {
    userId: user.id,
    email: user.email,
    role: user.role,
  };

  const accessToken = generateAccessToken(tokenPayload);
  const refreshToken = generateRefreshToken(tokenPayload);

  return {
    user: {
      id: user.id,
      email: user.email,
      fullName: user.fullName,
      role: user.role,
    },
    accessToken,
    refreshToken,
  };
};

export const getGoogleAuthUrl = async () => {
  const rootUrl = "https://accounts.google.com/o/oauth2/v2/auth";
  const options = {
    redirect_uri: config.oauth.google.callbackUrl as string,
    client_id: config.oauth.google.clientId as string,
    access_type: "offline",
    response_type: "code",
    prompt: "consent",
    scope: [
      "https://www.googleapis.com/auth/userinfo.profile",
      "https://www.googleapis.com/auth/userinfo.email",
    ].join(" "),
  };

  const qs = new URLSearchParams(options);
  return `${rootUrl}?${qs.toString()}`;
};

export const googleLogin = async (code: string, redirectUri?: string) => {
  // 1. Exchange code for access token
  const tokenResponse = await axios.post(
    "https://oauth2.googleapis.com/token",
    new URLSearchParams({
      client_id: config.oauth.google.clientId as string,
      client_secret: config.oauth.google.clientSecret as string,
      code,
      grant_type: "authorization_code",
      redirect_uri: redirectUri || (config.oauth.google.callbackUrl as string),
    }).toString(),
    {
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
      },
    },
  );

  const { access_token } = tokenResponse.data;

  // 2. Get user info using access token
  const userResponse = await axios.get(
    "https://www.googleapis.com/oauth2/v3/userinfo",
    {
      headers: {
        Authorization: `Bearer ${access_token}`,
      },
    },
  );

  const { email, name, sub: googleId } = userResponse.data;

  let user = await prisma.user.findFirst({
    where: {
      OR: [{ googleId }, { email }],
    },
  });

  if (!user) {
    user = await prisma.user.create({
      data: {
        email,
        fullName: name,
        googleId,
        role: Role.USER,
      },
    });
  } else if (!user.googleId) {
    // If user exists but doesn't have a googleId, link it
    user = await prisma.user.update({
      where: { id: user.id },
      data: { googleId },
    });
  }

  const tokenPayload: TokenPayload = {
    userId: user.id,
    email: user.email,
    role: user.role,
  };

  const accessToken = generateAccessToken(tokenPayload);
  const refreshToken = generateRefreshToken(tokenPayload);

  await prisma.user.update({
    where: { id: user.id },
    data: { lastLogin: new Date() },
  });

  return {
    user: {
      id: user.id,
      email: user.email,
      fullName: user.fullName,
      role: user.role,
    },
    accessToken,
    refreshToken,
  };
};

export const changePassword = async (
  userId: string,
  oldPassword: string,
  newPassword: string,
) => {
  const user = await prisma.user.findUnique({
    where: { id: userId },
  });

  if (!user) {
    throw new Error("User not found");
  }

  if (!user.password) {
    throw new Error(
      "This account does not have a password. Password cannot be changed.",
    );
  }

  const isPasswordValid = await comparePassword(oldPassword, user.password);

  if (!isPasswordValid) {
    throw new Error("Current password is incorrect");
  }

  if (oldPassword === newPassword) {
    throw new Error("New password must be different from current password");
  }

  const hashedPassword = await hashPassword(newPassword);
  await prisma.user.update({
    where: { id: userId },
    data: { password: hashedPassword },
  });

  return { message: "Password changed successfully" };
};

export const forgotPassword = async (email: string) => {
  const sanitizedEmail = sanitizeEmail(email);
  const user = await prisma.user.findUnique({
    where: { email: sanitizedEmail },
  });

  if (!user) {
    return {
      message: "If user exists, password reset link has been sent to email",
    };
  }

  const token = generateResetToken();
  const resetToken = await prisma.passwordResetToken.create({
    data: {
      userId: user.id,
      token,
      expiresAt: new Date(Date.now() + 1000 * 60 * 15),
    },
  });

  const resetLink = `http://localhost:8080/api/auth/reset-password/${resetToken.token}`;

  // Send the email
  await sendResetEmail(user.email, resetLink);

  return {
    message: "Password reset link has been sent to email",
    resetToken: resetToken.token,
    resetLink,
  };
};

export const resetPassword = async (token: string, newPassword: string) => {
  const resetToken = await prisma.passwordResetToken.findUnique({
    where: { token },
  });

  if (!resetToken) {
    throw new Error("Invalid or expired reset token");
  }

  if (resetToken.used) {
    throw new Error("This reset token has already been used");
  }

  if (resetToken.expiresAt < new Date()) {
    throw new Error("Reset token has expired");
  }

  const user = await prisma.user.findUnique({
    where: { id: resetToken.userId },
  });

  if (!user) {
    throw new Error("User not found");
  }

  const hashedPassword = await hashPassword(newPassword);
  await prisma.user.update({
    where: { id: user.id },
    data: { password: hashedPassword },
  });

  await prisma.passwordResetToken.update({
    where: { id: resetToken.id },
    data: { used: true },
  });

  return { message: "Password has been reset successfully" };
};

export const getUserProfile = async (userId: string) => {
  const user = await prisma.user.findUnique({
    where: { id: userId },
  });

  if (!user) {
    throw new Error("User not found");
  }

  return {
    id: user.id,
    email: user.email,
    role: user.role,
    fullName: user.fullName,
    createdAt: user.createdAt,
    lastLogin: user.lastLogin,
  };
};

export const updateUserProfile = async (userId: string, updates: { fullName?: string }) => {
  const user = await prisma.user.findUnique({
    where: { id: userId },
  });

  if (!user) {
    throw new Error("User not found");
  }

  const updatedUser = await prisma.user.update({
    where: { id: userId },
    data: {
      fullName: updates.fullName || user.fullName,
    },
  });

  return {
    id: updatedUser.id,
    email: updatedUser.email,
    fullName: updatedUser.fullName,
  };
};

export const refreshToken = async (token: string) => {
  const decoded = verifyRefreshToken(token);

  const user = await prisma.user.findUnique({
    where: { id: decoded.userId },
  });

  if (!user) {
    throw new Error("User not found");
  }

  const tokenPayload: TokenPayload = {
    userId: user.id,
    email: user.email,
    role: user.role,
  };

  const accessToken = generateAccessToken(tokenPayload);
  const newRefreshToken = generateRefreshToken(tokenPayload);

  return {
    accessToken,
    refreshToken: newRefreshToken,
  };
};

export const authService = {
  register,
  login,
  getGoogleAuthUrl,
  googleLogin,
  changePassword,
  forgotPassword,
  resetPassword,
  getUserProfile,
  updateUserProfile,
  refreshToken,
};

