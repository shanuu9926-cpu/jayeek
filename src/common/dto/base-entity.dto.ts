/**
 * Base entity DTO that serves as the foundation for all entity DTOs
 */
export class BaseEntityDto {
  id: string;
  createdAt: Date;
  updatedAt?: Date;
  deletedAt?: Date | null;
}

/**
 * Base user entity that extends the base entity
 */
export class BaseUserDto extends BaseEntityDto {
  email: string;
  name: string;
  profilePicture?: string | null;
  status: string;
}

/**
 * Base product entity that extends the base entity
 */
export class BaseProductDto extends BaseEntityDto {
  name: string;
  description: string;
  price: number;
  categoryId?: string | null;
  isActive: boolean;
}