import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export const generateClientId = (name?: string): string => {
  const letters = (name || 'CU').replace(/[^a-zA-Z]/g, '').slice(0, 2).toUpperCase();
  const numbers = Math.floor(1000 + Math.random() * 9000);
  return `${letters}${numbers}`;
}
