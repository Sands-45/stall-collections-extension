export const deepClone = <T>(obj: T): T => {
  if (obj === null || typeof obj !== "object") {
    return obj;
  }

  if (Array.isArray(obj)) {
    return obj.map((item) => deepClone(item)) as T;
  }

  const cloned_obj: any = {};
  for (const key in obj) {
    if (Object.prototype.hasOwnProperty.call(obj, key)) {
      cloned_obj[key] = deepClone(obj[key]);
    }
  }

  return cloned_obj;
};

export const get_error_message = (error: unknown): string => {
  const message =
    error instanceof Error
      ? error.message.replace(/firebase/gi, "Stall")
      : "Unknown error";

  return message;
};
