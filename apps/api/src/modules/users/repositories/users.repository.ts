import { InjectTransactionHost } from "@nestjs-cls/transactional"
import { Injectable } from "@nestjs/common"
import { type Role, type User } from "@repo/database"
import type { PrismaTransaction } from "../../../common/types/prisma-transaction.type.js"

@Injectable()
export class UsersRepository {
  constructor(
    @InjectTransactionHost()
    private readonly txHost: PrismaTransaction
  ) {}

  public async create(data: {
    email: string
    passwordHash: string
    firstName: string
    lastName: string
    phone: string | null
  }): Promise<User> {
    return this.txHost.tx.user.create({
      data,
    })
  }

  public async findById(id: number): Promise<User | null> {
    return this.txHost.tx.user.findUnique({
      where: { id },
    })
  }

  public async findByEmail(email: string): Promise<User | null> {
    return this.txHost.tx.user.findUnique({
      where: { email },
    })
  }

  public async findAll(): Promise<User[]> {
    return this.txHost.tx.user.findMany({
      orderBy: { id: "asc" },
    })
  }

  public async updateRole(id: number, role: Role): Promise<User> {
    return this.txHost.tx.user.update({
      where: { id },
      data: { role },
    })
  }
}
