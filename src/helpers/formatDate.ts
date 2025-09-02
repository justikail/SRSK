export const formatDate = (input: string | Date): string => {
  const date = typeof input === "string" ? new Date(input) : input;

  const options: Intl.DateTimeFormatOptions = {
    day: "2-digit",
    month: "short",
    year: "numeric",
  };

  return date.toLocaleDateString("id-ID", options);
};
