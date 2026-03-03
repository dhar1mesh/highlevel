import { createBookingAuditIndex } from "./booking_audit.ts";

export async function initElasticsearch() {
  try {
    await createBookingAuditIndex();
    console.log("Elasticsearch setup completed");
  } catch (err) {
    console.error("Elasticsearch setup failed:", err);
    throw err;
  }
}
// (async () => {
//   try {
//     await initElasticsearch();
//     console.log("Elasticsearch setup completed");
//     process.exit(0);
//   } catch (err) {
//     console.error(err);
//     process.exit(1);
//   }
// })();