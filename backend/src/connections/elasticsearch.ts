// src/clients/elasticsearch.ts
import { Client } from "@elastic/elasticsearch";

class ElasticsearchClient {
  private static instance: Client;

  private constructor() {}

  public static getInstance(): Client {
    if (!ElasticsearchClient.instance) {
      const nodeUrl = process.env.ELASTICSEARCH_NODE || "http://localhost:9200";
      ElasticsearchClient.instance = new Client({ node: nodeUrl });

      // Retry ping until ES is up
      const pingWithRetry = async (retries = 5, delay = 3000) => {
        for (let i = 0; i < retries; i++) {
          try {
            await ElasticsearchClient.instance.ping();
            console.log("Elasticsearch connected");
            return;
          } catch (err: any) {
            console.error(`Elasticsearch not ready, retrying in ${delay / 1000}s...`, err.message);
            await new Promise(r => setTimeout(r, delay));
          }
        }
        console.error("Elasticsearch connection failed after retries");
      };

      pingWithRetry();
    }

    return ElasticsearchClient.instance;
  }
}

export default ElasticsearchClient;