import { NextResponse } from "next/server";
import type { ApiErrorResponse, ApiSuccessResponse } from "@/types/api";

export function jsonSuccess<T>(
  data: T,
  message = "Operation completed",
  status = 200
) {
  const body: ApiSuccessResponse<T> = {
    success: true,
    data,
    message,
  };
  return NextResponse.json(body, { status });
}

export function jsonError(message = "Something went wrong", status = 400) {
  const body: ApiErrorResponse = {
    success: false,
    message,
  };
  return NextResponse.json(body, { status });
}
