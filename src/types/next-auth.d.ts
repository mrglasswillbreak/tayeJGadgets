import type { UserStatus } from "@prisma/client";
import type { DefaultSession } from "next-auth";

declare module "next-auth" {
  interface Session {
    user: DefaultSession["user"] & {
      id: string;
      roles: string[];
      status: UserStatus;
    };
  }

  interface User {
    roles?: string[];
    status?: UserStatus;
  }
}
