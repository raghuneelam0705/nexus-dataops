
const API = "http://localhost:4000/api/assets";

const assets = [
  {
    name: "Customer Transactions",
    assetType: "TABLE",
    description: "Customer purchase and transaction records",
    sourceSystem: "PostgreSQL",
    storageLocation: "AWS RDS Mumbai",
    format: "Relational",
    sizeBytes: 2147483648,
    status: "ACTIVE",
    tags: ["Customer", "Finance", "Transactions"]
  },
  {
    name: "Application Server Logs",
    assetType: "FILE",
    description: "Application server logs for monitoring",
    sourceSystem: "Linux Servers",
    storageLocation: "AWS S3 Mumbai",
    format: "JSON",
    sizeBytes: 5368709120,
    status: "ACTIVE",
    tags: ["Logs", "Monitoring", "Application"]
  },
  {
    name: "Sales Analytics",
    assetType: "DATA_WAREHOUSE",
    description: "Consolidated sales and revenue analytics",
    sourceSystem: "Snowflake",
    storageLocation: "Snowflake Mumbai",
    format: "Parquet",
    sizeBytes: 8589934592,
    status: "ACTIVE",
    tags: ["Sales", "Analytics", "Reporting"]
  },
  {
    name: "Product Catalog",
    assetType: "DATABASE",
    description: "Product information, pricing and categories",
    sourceSystem: "MongoDB",
    storageLocation: "MongoDB Atlas Mumbai",
    format: "BSON",
    sizeBytes: 1073741824,
    status: "ACTIVE",
    tags: ["Products", "Catalog", "Commerce"]
  },
  {
    name: "Employee Attendance",
    assetType: "TABLE",
    description: "Employee attendance and working hours",
    sourceSystem: "MySQL",
    storageLocation: "AWS RDS Mumbai",
    format: "Relational",
    sizeBytes: 268435456,
    status: "ACTIVE",
    tags: ["HR", "Attendance", "Internal"]
  },
  {
    name: "Marketing Campaign Files",
    assetType: "FILE",
    description: "Marketing campaign documents and reports",
    sourceSystem: "SharePoint",
    storageLocation: "Azure Blob Storage",
    format: "PDF",
    sizeBytes: 1073741824,
    status: "ACTIVE",
    tags: ["Marketing", "Documents"]
  },
  {
    name: "Payment Gateway API",
    assetType: "API_DATA_SOURCE",
    description: "Payment gateway transaction API data",
    sourceSystem: "Razorpay",
    storageLocation: "External API",
    format: "JSON",
    sizeBytes: 0,
    status: "ACTIVE",
    tags: ["Payments", "API", "Finance"]
  },
  {
    name: "IoT Sensor Events",
    assetType: "STREAM",
    description: "Real-time industrial sensor events",
    sourceSystem: "Apache Kafka",
    storageLocation: "Kafka Cluster Mumbai",
    format: "Avro",
    sizeBytes: 0,
    status: "ACTIVE",
    tags: ["IoT", "Streaming", "Events"]
  },
  {
    name: "Financial Reports",
    assetType: "OBJECT_STORAGE",
    description: "Historical financial reports and statements",
    sourceSystem: "AWS S3",
    storageLocation: "AWS Mumbai",
    format: "CSV",
    sizeBytes: 4294967296,
    status: "ARCHIVED",
    tags: ["Finance", "Reports", "Archive"]
  },
  {
    name: "User Activity Database",
    assetType: "DATABASE",
    description: "User login and activity information",
    sourceSystem: "PostgreSQL",
    storageLocation: "Azure Database",
    format: "Relational",
    sizeBytes: 3221225472,
    status: "ACTIVE",
    tags: ["Users", "Security", "Activity"]
  },
  {
    name: "Order History",
    assetType: "TABLE",
    description: "Historical customer order records",
    sourceSystem: "MySQL",
    storageLocation: "AWS RDS Hyderabad",
    format: "Relational",
    sizeBytes: 1610612736,
    status: "INACTIVE",
    tags: ["Orders", "Commerce"]
  },
  {
    name: "Data Lake Raw Files",
    assetType: "OBJECT_STORAGE",
    description: "Raw ingestion files from multiple systems",
    sourceSystem: "Azure Data Lake",
    storageLocation: "Azure Blob Storage",
    format: "Parquet",
    sizeBytes: 17179869184,
    status: "ACTIVE",
    tags: ["DataLake", "RawData", "Ingestion"]
  },
  {
    name: "Customer Support API",
    assetType: "API_DATA_SOURCE",
    description: "Customer support tickets and service requests",
    sourceSystem: "ServiceNow",
    storageLocation: "External API",
    format: "JSON",
    sizeBytes: 0,
    status: "ACTIVE",
    tags: ["Support", "API", "Customer"]
  },
  {
    name: "Audit Event Stream",
    assetType: "STREAM",
    description: "Enterprise application audit events",
    sourceSystem: "Apache Kafka",
    storageLocation: "Kafka Cluster Mumbai",
    format: "JSON",
    sizeBytes: 0,
    status: "ACTIVE",
    tags: ["Audit", "Security", "Events"]
  }
];

async function main() {
  const existingResponse = await fetch(
    `${API}?page=1&pageSize=100`
  );

  if (!existingResponse.ok) {
    throw new Error("Could not fetch existing assets");
  }

  const existingData = await existingResponse.json();
  const existingNames = new Set(
    existingData.data.map(asset => asset.name.toLowerCase())
  );

  let created = 0;
  let skipped = 0;

  for (const asset of assets) {
    if (existingNames.has(asset.name.toLowerCase())) {
      console.log(`SKIPPED: ${asset.name} already exists`);
      skipped++;
      continue;
    }

    const response = await fetch(API, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(asset)
    });

    const result = await response.json();

    if (response.ok) {
      console.log(`CREATED: ${asset.name}`);
      created++;
    } else {
      console.error(`FAILED: ${asset.name}`, result);
    }
  }

  console.log("\n--- SUMMARY ---");
  console.log(`Created: ${created}`);
  console.log(`Skipped: ${skipped}`);
}

main().catch(console.error);
