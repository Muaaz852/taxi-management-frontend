import { format } from "date-fns";

export const formatDate = (date: Date | null, formatStr: string = "yyyy-MM-dd") =>
  date ? format(date, formatStr) : null;
