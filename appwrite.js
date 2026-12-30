const APPWRITE_ENDPOINT = "https://nyc.cloud.appwrite.io/v1";

const APPWRITE_PROJECT_ID = "6b32817b001d793681e0";

const DATABASE_ID = "6b3282a8001c07535e14";

const ROOMS_TABLE_ID = "6b3284c50035285525cc";

const client = new Appwrite.Client();

client
  .setEndpoint(APPWRITE_ENDPOINT)
  .setProject(6b32817b001d793681e0);

const tablesDB = new Appwrite.TablesDB(client);

window.tablesDB = tablesDB;

window.testMafiaConnection = async function () {
  try {
    const result = await tablesDB.listRows({
      databaseId: DATABASE_ID,
      tableId: ROOMS_TABLE_ID,
      queries: []
    });

    console.log("MafiaCN Connected:", result);

    return "اتصال واقعی به پایگاه داده موفق بود";
  } catch (error) {
    console.error("Appwrite Error:", error);

    return "خطا در اتصال: " + error.message;
  }
};
