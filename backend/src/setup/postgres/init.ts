import { createBookingsTable } from "./booking.ts";
import { createEventsTable } from "./event.ts";
import { createUsersTable } from "./user.ts";

export async function initPostgres() {
  try {
    await createEventsTable();
    await createUsersTable();
    await createBookingsTable();
    console.log("Postgres schema initialized");
  } catch (err) {
    console.error("Postgres setup failed:", err);
    throw err;
  }
}
// (async () => {
//   try {
//     await initPostgres();
//     console.log("Postgres setup completed");
//     process.exit(0);
//   } catch (err) {
//     console.error(err);
//     process.exit(1);
//   }
// })();