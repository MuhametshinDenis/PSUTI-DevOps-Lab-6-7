import { InjectTransactionHost } from "@nestjs-cls/transactional"
import { Injectable } from "@nestjs/common"
import type { Prisma, Service } from "@repo/database"
import type { PrismaTransaction } from "../../../common/types/prisma-transaction.type.js"

@Injectable()
export class ServicesRepository {
  constructor(
    @InjectTransactionHost()
    private readonly txHost: PrismaTransaction
  ) {}

  public async create(data: Prisma.ServiceCreateInput): Promise<Service> {
    return this.txHost.tx.service.create({ data })
  }

  public async update(
    id: number,
    data: Prisma.ServiceUpdateInput
  ): Promise<Service> {
    return this.txHost.tx.service.update({
      where: { id },
      data,
    })
  }

  public async findById(id: number): Promise<Service | null> {
    return this.txHost.tx.service.findUnique({
      where: { id },
    })
  }

  public async findMany(activeOnly: boolean): Promise<Service[]> {
    return this.txHost.tx.service.findMany({
      where: activeOnly ? { isActive: true } : undefined,
      orderBy: { id: "asc" },
    })
  }

  public async findManyByIds(ids: number[]): Promise<Service[]> {
    return this.txHost.tx.service.findMany({
      where: { id: { in: ids } },
    })
  }
}
