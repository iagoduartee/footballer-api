export class PublicUserDto {
  id: string;
  name: string;
  email: string;
  username: string | null;
  /** ISO date `YYYY-MM-DD`. */
  birthdate: string;
  createdAt: Date | null;
}
