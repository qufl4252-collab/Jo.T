import { Student } from "../types/database";

const AUTH_KEY = "mulbangul_student_session";

export function getSessionUser(): Student | null {
  try {
    const data = localStorage.getItem(AUTH_KEY);
    return data ? JSON.parse(data) : null;
  } catch (err) {
    return null;
  }
}

export function setSessionUser(user: Student | null) {
  if (user) {
    localStorage.setItem(AUTH_KEY, JSON.stringify(user));
  } else {
    localStorage.removeItem(AUTH_KEY);
  }
}

export function isUserAdmin(): boolean {
  const user = getSessionUser();
  return user ? user.role === "admin" : false;
}
