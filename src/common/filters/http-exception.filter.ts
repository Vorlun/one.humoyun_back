import {
  ExceptionFilter,
  Catch,
  ArgumentsHost,
  HttpException,
  HttpStatus,
} from "@nestjs/common";
import { Response } from "express";

@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
  catch(exception: unknown, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();

    console.error("[NestJS Unhandled Exception]", exception);

    const status =
      exception instanceof HttpException
        ? exception.getStatus()
        : HttpStatus.INTERNAL_SERVER_ERROR;

    const exceptionResponse =
      exception instanceof HttpException ? exception.getResponse() : null;

    let error = "Internal server error";
    let fieldErrors: Record<string, string[]> | undefined;

    if (typeof exceptionResponse === "string") {
      error = exceptionResponse;
    } else if (typeof exceptionResponse === "object" && exceptionResponse !== null) {
      const resObj = exceptionResponse as Record<string, unknown>;
      error = (resObj["message"] as string) || (resObj["error"] as string) || error;
      if (Array.isArray(resObj["message"])) {
        error = resObj["message"].join("; ");
      }
      if (resObj["fieldErrors"]) {
        fieldErrors = resObj["fieldErrors"] as Record<string, string[]>;
      }
    }

    response.status(status).json({
      success: false,
      error,
      fieldErrors,
      statusCode: status,
      timestamp: new Date().toISOString(),
    });
  }
}
