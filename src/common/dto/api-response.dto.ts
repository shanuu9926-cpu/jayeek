export class ApiResponseDto<T> {
  success!: boolean;
  message!: string;
  data!: T;
  timestamp!: string;
  path!: string;
}

export class ApiErrorResponseDto {
  success!: boolean;
  message!: string;
  error!: string;
  statusCode!: number;
  timestamp!: string;
  path!: string;
}
