import 'dotenv/config';
import argon2 from 'argon2';
import { PrismaPg } from '@prisma/adapter-pg';
import {
    AppointmentStatus,
    Prisma,
    PrismaClient,
    Role,
} from '../generated/prisma/client';

const adapter = new PrismaPg({
    connectionString: process.env.DATABASE_URL!,
});

const prisma = new PrismaClient({ adapter });

// ---------- Helpers ----------

const getTime = (hours: number, minutes = 0): Date =>
    new Date(Date.UTC(1970, 0, 1, hours, minutes));

const getNextWeekday = (weekday: number, hour: number): Date => {
    const date = new Date();
    const currentDay = date.getDay() || 7;

    let daysToAdd = weekday - currentDay;

    if (daysToAdd <= 0) {
        daysToAdd += 7;
    }

    date.setDate(date.getDate() + daysToAdd);
    date.setHours(hour, 0, 0, 0);
    date.setSeconds(0, 0);

    return date;
};

const getEndTime = (
    startsAt: Date,
    durationMinutes: number,
): Date =>
    new Date(startsAt.getTime() + durationMinutes * 60_000);

// ---------- Main ----------

async function main() {
    console.log('🌱 Starting database seed...');

    const passwordHash = await argon2.hash('Password123!');

    // ---------- Users ----------

    const usersData: Prisma.UserCreateInput[] = [
        {
            email: 'admin@barberbook.local',
            firstName: 'Admin',
            lastName: 'BarberBook',
            phone: '+79990000001',
            passwordHash,
            role: Role.ADMIN,
        },
        {
            email: 'client1@example.com',
            firstName: 'Иван',
            lastName: 'Иванов',
            phone: '+79990000002',
            passwordHash,
            role: Role.CLIENT,
        },
        {
            email: 'client2@example.com',
            firstName: 'Александр',
            lastName: 'Петров',
            phone: '+79990000003',
            passwordHash,
            role: Role.CLIENT,
        },
        {
            email: 'client3@example.com',
            firstName: 'Дмитрий',
            lastName: 'Сидоров',
            phone: '+79990000004',
            passwordHash,
            role: Role.CLIENT,
        },
        {
            email: 'barber1@example.com',
            firstName: 'Артём',
            lastName: 'Смирнов',
            phone: '+79990000005',
            passwordHash,
            role: Role.BARBER,
        },
        {
            email: 'barber2@example.com',
            firstName: 'Максим',
            lastName: 'Козлов',
            phone: '+79990000006',
            passwordHash,
            role: Role.BARBER,
        },
    ];

    const users = await Promise.all(
        usersData.map(({ email, ...data }) =>
            prisma.user.upsert({
                where: { email },
                update: data,
                create: { email, ...data },
            }),
        ),
    );

    const [
        ,
        client1,
        client2,
        client3,
        barberUser1,
        barberUser2,
    ] = users;

    console.log('✅ Users created');

    // ---------- Barbers ----------

    const barber1 = await prisma.barber.upsert({
        where: { userId: barberUser1.id },
        update: {
            bio: 'Мастер мужских стрижек с опытом более 5 лет.',
            isActive: true,
        },
        create: {
            userId: barberUser1.id,
            bio: 'Мастер мужских стрижек с опытом более 5 лет.',
        },
    });

    const barber2 = await prisma.barber.upsert({
        where: { userId: barberUser2.id },
        update: {
            bio: 'Специалист по классическим стрижкам и оформлению бороды.',
            isActive: true,
        },
        create: {
            userId: barberUser2.id,
            bio: 'Специалист по классическим стрижкам и оформлению бороды.',
        },
    });

    console.log('✅ Barbers created');

    // ---------- Services ----------

    const servicesData = [
        {
            name: 'Мужская стрижка',
            description: 'Классическая мужская стрижка.',
            durationMinutes: 45,
            price: new Prisma.Decimal('1200.00'),
        },
        {
            name: 'Стрижка машинкой',
            description: 'Стрижка под машинку с оформлением контуров.',
            durationMinutes: 30,
            price: new Prisma.Decimal('800.00'),
        },
        {
            name: 'Оформление бороды',
            description: 'Моделирование и оформление бороды.',
            durationMinutes: 30,
            price: new Prisma.Decimal('700.00'),
        },
        {
            name: 'Комплекс',
            description: 'Мужская стрижка и оформление бороды.',
            durationMinutes: 75,
            price: new Prisma.Decimal('1800.00'),
        },
    ];

    const services = await Promise.all(
        servicesData.map(async (service) => {
            const existing = await prisma.service.findFirst({
                where: { name: service.name },
            });

            if (existing) {
                return prisma.service.update({
                    where: { id: existing.id },
                    data: {
                        ...service,
                        isActive: true,
                    },
                });
            }

            return prisma.service.create({
                data: service,
            });
        }),
    );

    const [haircut, clipperHaircut, beard, complex] = services;

    console.log('✅ Services created');

    // ---------- Barber Services ----------

    const barberServices = [
        { barberId: barber1.id, serviceId: haircut.id },
        { barberId: barber1.id, serviceId: clipperHaircut.id },
        { barberId: barber1.id, serviceId: beard.id },
        { barberId: barber1.id, serviceId: complex.id },
        { barberId: barber2.id, serviceId: haircut.id },
        { barberId: barber2.id, serviceId: beard.id },
        { barberId: barber2.id, serviceId: complex.id },
    ];

    await Promise.all(
        barberServices.map((item) =>
            prisma.barberService.upsert({
                where: {
                    barberId_serviceId: item,
                },
                update: {},
                create: item,
            }),
        ),
    );

    console.log('✅ Barber services assigned');

    // ---------- Working Hours ----------

    const workingHours = [1, 2, 3, 4, 5, 6].map((weekday) => ({
        weekday,
        startTime: getTime(10),
        endTime: getTime(20),
    }));

    for (const barber of [barber1, barber2]) {
        await Promise.all(
            workingHours.map((hours) =>
                prisma.workingHour.upsert({
                    where: {
                        barberId_weekday: {
                            barberId: barber.id,
                            weekday: hours.weekday,
                        },
                    },
                    update: {
                        startTime: hours.startTime,
                        endTime: hours.endTime,
                    },
                    create: {
                        barberId: barber.id,
                        ...hours,
                    },
                }),
            ),
        );
    }

    console.log('✅ Working hours created');

    // ---------- Appointments ----------

    const appointmentsData = [
        {
            clientId: client1.id,
            barberId: barber1.id,
            serviceId: haircut.id,
            startsAt: getNextWeekday(1, 11),
            status: AppointmentStatus.CONFIRMED,
            note: 'Предпочитает короткую стрижку.',
        },
        {
            clientId: client2.id,
            barberId: barber1.id,
            serviceId: beard.id,
            startsAt: getNextWeekday(1, 13),
            status: AppointmentStatus.PENDING,
            note: 'Оформить бороду.',
        },
        {
            clientId: client3.id,
            barberId: barber2.id,
            serviceId: complex.id,
            startsAt: getNextWeekday(2, 12),
            status: AppointmentStatus.CONFIRMED,
            note: null,
        },
        {
            clientId: client1.id,
            barberId: barber2.id,
            serviceId: haircut.id,
            startsAt: getNextWeekday(3, 15),
            status: AppointmentStatus.CANCELLED,
            note: 'Клиент отменил запись.',
        },
        {
            clientId: client2.id,
            barberId: barber1.id,
            serviceId: clipperHaircut.id,
            startsAt: getNextWeekday(4, 16),
            status: AppointmentStatus.COMPLETED,
            note: null,
        },
    ].map((appointment) => {
        const service = services.find(
            (item) => item.id === appointment.serviceId,
        );

        if (!service) {
            throw new Error(
                `Service ${appointment.serviceId} not found`,
            );
        }

        return {
            ...appointment,
            endsAt: getEndTime(
                appointment.startsAt,
                service.durationMinutes,
            ),
        };
    });

    await Promise.all(
        appointmentsData.map((appointment) =>
            prisma.appointment.upsert({
                where: {
                    barberId_startsAt: {
                        barberId: appointment.barberId,
                        startsAt: appointment.startsAt,
                    },
                },
                update: {
                    clientId: appointment.clientId,
                    serviceId: appointment.serviceId,
                    endsAt: appointment.endsAt,
                    status: appointment.status,
                    note: appointment.note,
                },
                create: appointment,
            }),
        ),
    );

    console.log('✅ Appointments created');

    console.log('🌱 Database seed completed successfully!');
}

// ---------- Execute ----------

main()
    .catch((error) => {
        console.error('❌ Database seed failed:', error);
        process.exitCode = 1;
    })
    .finally(async () => {
        await prisma.$disconnect();
    });