import { InjectTransactionHost } from "@nestjs-cls/transactional"
import { Injectable } from "@nestjs/common"
import { Prisma } from "@repo/database"
import type { PrismaTransaction } from "../../../common/types/prisma-transaction.type.js"

export const barberDetailsInclude = {
  user: true,
  workingHours: {
    orderBy: { weekday: "asc" as const },
  },
  services: true,
} satisfies Prisma.BarberInclude

export type BarberDetails = Prisma.BarberGetPayload<{
  include: typeof barberDetailsInclude
}>

@Injectable()
export class BarbersRepository {
  constructor(
    @InjectTransactionHost()
    private readonly txHost: PrismaTransaction
  ) {}

  public async create(data: {
    userId: number
    bio: string | null
  }): Promise<BarberDetails> {
    return this.txHost.tx.barber.create({
      data,
      include: barberDetailsInclude,
    })
  }

  public async findById(id: number): Promise<BarberDetails | null> {
    return this.txHost.tx.barber.findUnique({
      where: { id },
      include: barberDetailsInclude,
    })
  }

  public async findByUserId(userId: number): Promise<BarberDetails | null> {
    return this.txHost.tx.barber.findUnique({
      where: { userId },
      include: barberDetailsInclude,
    })
  }

  public async findMany(activeOnly: boolean): Promise<BarberDetails[]> {
    return this.txHost.tx.barber.findMany({
      where: activeOnly ? { isActive: true } : undefined,
      include: barberDetailsInclude,
      orderBy: { id: "asc" },
    })
  }

  public async update(
    id: number,
    data: { bio?: string | null; isActive?: boolean }
  ): Promise<BarberDetails> {
    return this.txHost.tx.barber.update({
      where: { id },
      data,
      include: barberDetailsInclude,
    })
  }

  public async replaceWorkingHours(
    barberId: number,
    hours: { weekday: number; startTime: Date; endTime: Date }[]
  ): Promise<BarberDetails> {
    await this.txHost.tx.workingHour.deleteMany({
      where: { barberId },
    })
    if (hours.length > 0) {
      await this.txHost.tx.workingHour.createMany({
        data: hours.map((hour) => ({
          barberId,
          weekday: hour.weekday,
          startTime: hour.startTime,
          endTime: hour.endTime,
        })),
      })
    }

    return this.findByIdOrThrow(barberId)
  }

  public async replaceServices(
    barberId: number,
    serviceIds: number[]
  ): Promise<BarberDetails> {
    await this.txHost.tx.barberService.deleteMany({
      where: { barberId },
    })
    if (serviceIds.length > 0) {
      await this.txHost.tx.barberService.createMany({
        data: serviceIds.map((serviceId) => ({
          barberId,
          serviceId,
        })),
      })
    }

    return this.findByIdOrThrow(barberId)
  }

  private async findByIdOrThrow(id: number): Promise<BarberDetails> {
    const barber = await this.findById(id)

    if (!barber) {
      throw new Error(`Профиль мастера ${id} не найден`)
    }

    return barber
  }
}
