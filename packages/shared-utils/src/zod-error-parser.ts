import { ZodError } from "zod";
import type { ErrorType } from "@learnhub/shared-types";

/**
 * @description This function takes the error from zod and converts it into a standard
 * format so that we return a standard response in APIs.
 */
export const parseZodError = <T>(error: ZodError<T>): ErrorType[] => {
  return error.issues.map((e) => ({
    field: e.path.join("."),
    message: e.message,
  }));
};
