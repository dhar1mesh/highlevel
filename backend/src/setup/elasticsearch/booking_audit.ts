import ElasticsearchClient from "../../connections/elasticsearch.ts";

export async function createBookingAuditIndex() {
  const client = ElasticsearchClient.getInstance();

  try {
    const exists = await client.indices.exists({
      index: "booking_audit",
    });

    if (!exists) {
      await client.indices.create({
        index: "booking_audit",
        mappings: {
          properties: {
            action: { type: "keyword" },
            entityType: { type: "keyword" },
            bookingId: { type: "keyword" },
            userId: { type: "keyword" },
            eventId: { type: "keyword" },
            outcome: { type: "keyword" },
            reason: { type: "text" },
            timestamp: { type: "date" }
          }
        }
      });

      console.log("booking_audit index created");
    } else {
      console.log("booking_audit index already exists");
    }

  } catch (err) {
    console.error("Error creating booking_audit index:", err);
    throw err;
  }
}