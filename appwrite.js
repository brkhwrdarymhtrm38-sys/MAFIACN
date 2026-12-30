
const APPWRITE_ENDPOINT = "آدرس_ENDPOINT_خودت";
const APPWRITE_PROJECT_ID = "شناسه_PROJECT_خودت";

const DATABASE_ID = "6b3282a8001c07535e14";
const ROOMS_TABLE_ID = "6b3284c50035285525cc";

const client = new Appwrite.Client();

client
  .setEndpoint(APPWRITE_ENDPOINT)
  .setProject(APPWRITE_PROJECT_ID);

const tablesDB = new Appwrite.TablesDB(client);

window.testMafiaConnection = async function () {
  try {
    const result = await tablesDB.listRows({
      databaseId: DATABASE_ID,
      tableId: ROOMS_TABLE_ID
    });

    console.log("اتصال موفق بود", result);
    return "اتصال واقعی به پایگاه داده موفق بود";
  } catch (error) {
    console.error("Appwrite Error:", error);
    return "خطا: " + error.message;
  }
};
