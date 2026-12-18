import { InjectTransactionHost } from "@nestjs-cls/transactional"
import { Injectable } from "@nestjs/common"
import { AppointmentStatus, Prisma } from "@repo/database"
import type { PrismaTransaction } from "../../../common/types/prisma-transaction.type.js"

export const appointmentDetailsInclude = {
  client: true,
  barber: { include: { user: true } },
  service: true,
} satisfies Prisma.AppointmentInclude

export type AppointmentDetails = Prisma.AppointmentGetPayload<{
  include: typeof appointmentDetailsInclude
}>

@Injectable()
export class AppointmentsRepository {
  constructor(
    @InjectTransactionHost()
    private readonly txHost: PrismaTransaction
  ) {}

  public async create(data: {
    clientId: number
    barberId: number
    serviceId: number
    startsAt: Date
    endsAt: Date
    note: string | null
  }): Promise<AppointmentDetails> {
    return this.txHost.tx.appointment.create({
      data,
      include: appointmentDetailsInclude,
    })
  }

  public async findById(id: number): Promise<AppointmentDetails | null> {
    return this.txHost.tx.appointment.findUnique({
      where: { id },
      include: appointmentDetailsInclude,
    })
  }

  public async findOverlap(data: {
    barberId: number
    startsAt: Date
    endsAt: Date
  }): Promise<AppointmentDetails | null> {
    return this.txHost.tx.appointment.findFirst({
      where: {
        barberId: data.barberId,
        status: { not: AppointmentStatus.CANCELLED },
        startsAt: { lt: data.endsAt },
        endsAt: { gt: data.startsAt },
      },
      include: appointmentDetailsInclude,
    })
  }

  public async findMany(filter: {
    clientId?: number
    barberId?: number
    status?: AppointmentStatus
  }): Promise<AppointmentDetails[]> {
    return this.txHost.tx.appointment.findMany({
      where: {
        ...(filter.clientId !== undefined && { clientId: filter.clientId }),
        ...(filter.barberId !== undefined && { barberId: filter.barberId }),
        ...(filter.status !== undefined && { status: filter.status }),
      },
      include: appointmentDetailsInclude,
      orderBy: { startsAt: "asc" },
    })
  }

  public async updateStatus(
    id: number,
    status: AppointmentStatus
  ): Promise<AppointmentDetails> {
    return this.txHost.tx.appointment.update({
      where: { id },
      data: { status },
      include: appointmentDetailsInclude,
    })
  }
}
