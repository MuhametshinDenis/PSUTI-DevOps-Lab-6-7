import { PrismaClient } from "@repo/database"
import { TransactionHost } from "@nestjs-cls/transactional"
import { TransactionalAdapterPrisma } from "@nestjs-cls/transactional-adapter-prisma"

export type PrismaTransactionAdapter = TransactionalAdapterPrisma<PrismaClient>

export type PrismaTransaction = TransactionHost<PrismaTransactionAdapter>
