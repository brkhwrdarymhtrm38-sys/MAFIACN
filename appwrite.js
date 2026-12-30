
const APPWRITE_ENDPOINT = "https://cloud.appwrite.io/v1";

const APPWRITE_PROJECT_ID = "6b32817b001d793681e0";

const DATABASE_ID = "6b3282a8001c07535e14";

const PLAYERS_TABLE_ID = "6b3282e000331eba7ddc";

const ROOMS_TABLE_ID = "6b3284c50035285525cc";

const client = new Appwrite.Client();

client
  .setEndpoint(APPWRITE_ENDPOINT)
  .setProject(APPWRITE_PROJECT_ID);

const tablesDB = new Appwrite.TablesDB(client);

console.log("MafiaCN Appwrite initialized");
