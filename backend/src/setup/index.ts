import { initElasticsearch } from "./elasticsearch/init.ts";
import { initPostgres } from "./postgres/init.ts";

(async () => {
  try {
    await initPostgres();
    console.log("Postgres setup completed");
    await initElasticsearch();
    console.log("Elasticsearch setup completed");
    process.exit(0);
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
})();