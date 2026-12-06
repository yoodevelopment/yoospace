import 'dotenv/config';
import db from '.';
import { usersTable } from './schemas';

async function main() {
    const admin: typeof usersTable.$inferInsert = {
        login: 'admin',
        displayName: 'Admin',
        role: 'admin',
        email: process.env.ADMIN_EMAIL!,
        passwordHash: process.env.ADMIN_PASSWORD!
    };
    await db.insert(usersTable).values(admin);
    console.log('Admin user created!')
    const users = await db.select().from(usersTable);
}
main();