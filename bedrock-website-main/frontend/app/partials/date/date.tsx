import { format } from "date-fns";
import React from "react";

export const DateComponent = ({
  dateString,
}: {
  dateString: string | undefined;
}) => {
  if (!dateString) {
    return null;
  }

  return (
    <time dateTime={dateString} className="">
      {format(new Date(dateString), "LLLL	d, yyyy")}
    </time>
  );
}