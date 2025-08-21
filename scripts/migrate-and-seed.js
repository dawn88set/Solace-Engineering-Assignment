const { drizzle } = require('drizzle-orm/postgres-js');
const postgres = require('postgres');
// We'll create the table manually without importing the schema

// Database connection
const connectionString = process.env.DATABASE_URL || 'postgresql://postgres:password@localhost:5432/solaceassignment';
const client = postgres(connectionString);
const db = drizzle(client);

// Sample advocate data - 20 records
const advocateData = [
  {
    firstName: "John",
    lastName: "Doe", 
    city: "New York",
    degree: "MD",
    specialties: ["General Mental Health", "Anxiety", "Depression"],
    yearsOfExperience: 10,
    phoneNumber: 5551234567,
  },
  {
    firstName: "Jane",
    lastName: "Smith",
    city: "Los Angeles", 
    degree: "PhD",
    specialties: ["Trauma & PTSD", "Relationship Issues"],
    yearsOfExperience: 8,
    phoneNumber: 5559876543,
  },
  {
    firstName: "Alice",
    lastName: "Johnson",
    city: "Chicago",
    degree: "MSW", 
    specialties: ["Substance use/abuse", "Life coaching"],
    yearsOfExperience: 5,
    phoneNumber: 5554567890,
  },
  {
    firstName: "Michael",
    lastName: "Brown",
    city: "Houston",
    degree: "MD",
    specialties: ["Bipolar", "Medication/Prescribing"],
    yearsOfExperience: 12,
    phoneNumber: 5556543210,
  },
  {
    firstName: "Emily",
    lastName: "Davis",
    city: "Phoenix", 
    degree: "PhD",
    specialties: ["Women's issues", "Post-partum"],
    yearsOfExperience: 7,
    phoneNumber: 5553210987,
  },
  {
    firstName: "Chris",
    lastName: "Martinez",
    city: "Philadelphia",
    degree: "MSW",
    specialties: ["LGBTQ", "Men's issues"],
    yearsOfExperience: 9,
    phoneNumber: 5557890123,
  },
  {
    firstName: "Jessica",
    lastName: "Taylor",
    city: "San Antonio",
    degree: "MD",
    specialties: ["Pediatrics", "ADHD"],
    yearsOfExperience: 6,
    phoneNumber: 5556789012,
  },
  {
    firstName: "David",
    lastName: "Anderson",
    city: "San Diego",
    degree: "PsyD",
    specialties: ["Personality disorders", "Personal growth"], 
    yearsOfExperience: 11,
    phoneNumber: 5558901234,
  },
  {
    firstName: "Sarah",
    lastName: "Thomas",
    city: "Dallas",
    degree: "LCSW",
    specialties: ["Domestic abuse", "Trauma & PTSD"],
    yearsOfExperience: 4,
    phoneNumber: 5552345678,
  },
  {
    firstName: "Robert",
    lastName: "Jackson",
    city: "San Jose",
    degree: "PhD",
    specialties: ["Sleep issues", "Chronic pain"],
    yearsOfExperience: 13,
    phoneNumber: 5553456789,
  },
  {
    firstName: "Lisa",
    lastName: "White", 
    city: "Austin",
    degree: "MD",
    specialties: ["Eating disorders", "Weight loss & nutrition"],
    yearsOfExperience: 8,
    phoneNumber: 5554567812,
  },
  {
    firstName: "Kevin",
    lastName: "Harris",
    city: "Jacksonville",
    degree: "MSW",
    specialties: ["Suicide History/Attempts", "Crisis counseling"],
    yearsOfExperience: 7,
    phoneNumber: 5555678901,
  },
  {
    firstName: "Maria",
    lastName: "Clark",
    city: "Fort Worth", 
    degree: "PsyD",
    specialties: ["Obsessive-compulsive disorders", "Anxiety"],
    yearsOfExperience: 9,
    phoneNumber: 5556781234,
  },
  {
    firstName: "James",
    lastName: "Rodriguez",
    city: "Columbus",
    degree: "MD",
    specialties: ["Schizophrenia", "Psychotic disorders"],
    yearsOfExperience: 15,
    phoneNumber: 5557812345,
  },
  {
    firstName: "Amanda",
    lastName: "Lewis",
    city: "Charlotte",
    degree: "LMFT",
    specialties: ["Relationship Issues", "Couples therapy"],
    yearsOfExperience: 6,
    phoneNumber: 5558123456,
  },
  {
    firstName: "Daniel",
    lastName: "Lee",
    city: "San Francisco",
    degree: "PhD", 
    specialties: ["Learning disorders", "Neuropsychological testing"],
    yearsOfExperience: 10,
    phoneNumber: 5559234567,
  },
  {
    firstName: "Michelle",
    lastName: "Walker",
    city: "Indianapolis",
    degree: "MSW",
    specialties: ["Diabetic Diet", "Nutrition coaching"],
    yearsOfExperience: 5,
    phoneNumber: 5551345678,
  },
  {
    firstName: "Brian",
    lastName: "Hall",
    city: "Seattle",
    degree: "MD",
    specialties: ["General Mental Health", "Stress management"],
    yearsOfExperience: 11,
    phoneNumber: 5552456789,
  },
  {
    firstName: "Karen",
    lastName: "Allen",
    city: "Denver",
    degree: "LPC", 
    specialties: ["Career coaching", "Leadership coaching"],
    yearsOfExperience: 8,
    phoneNumber: 5553567890,
  },
  {
    firstName: "Steven",
    lastName: "Young",
    city: "Washington",
    degree: "PhD",
    specialties: ["Grief counseling", "Life transitions"],
    yearsOfExperience: 12,
    phoneNumber: 5554678901,
  }
];

async function migrate() {
  try {
    console.log('🚀 Starting migration and seeding...');
    
    // Create the advocates table
    console.log('📦 Creating advocates table...');
    await client.unsafe(`
      CREATE TABLE IF NOT EXISTS advocates (
        id SERIAL PRIMARY KEY,
        first_name TEXT NOT NULL,
        last_name TEXT NOT NULL,
        city TEXT NOT NULL,
        degree TEXT NOT NULL,
        payload JSONB DEFAULT '[]'::jsonb NOT NULL,
        years_of_experience INTEGER NOT NULL,
        phone_number BIGINT NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);

    // Clear existing data
    console.log('🧹 Clearing existing advocates...');
    await client.unsafe('DELETE FROM advocates;');

    // Insert the 20 advocate records
    console.log('🌱 Seeding 20 advocates...');
    const insertPromises = advocateData.map((advocate, index) => {
      return client.unsafe(`
        INSERT INTO advocates (first_name, last_name, city, degree, payload, years_of_experience, phone_number)
        VALUES ($1, $2, $3, $4, $5, $6, $7)
      `, [
        advocate.firstName,
        advocate.lastName, 
        advocate.city,
        advocate.degree,
        JSON.stringify(advocate.specialties),
        advocate.yearsOfExperience,
        advocate.phoneNumber
      ]);
    });
    
    await Promise.all(insertPromises);
    const insertedAdvocates = advocateData; // For logging purposes

    console.log(`✅ Successfully inserted ${insertedAdvocates.length} advocates`);
    
    // Create indexes for better performance
    console.log('📊 Creating performance indexes...');
    await client.unsafe(`
      CREATE INDEX IF NOT EXISTS idx_advocates_first_name ON advocates USING btree (first_name);
      CREATE INDEX IF NOT EXISTS idx_advocates_last_name ON advocates USING btree (last_name);
      CREATE INDEX IF NOT EXISTS idx_advocates_city ON advocates USING btree (city);
      CREATE INDEX IF NOT EXISTS idx_advocates_degree ON advocates USING btree (degree);
      CREATE INDEX IF NOT EXISTS idx_advocates_specialties ON advocates USING gin (payload);
    `);

    console.log('🎉 Migration and seeding completed successfully!');
    console.log(`📈 Database now contains ${insertedAdvocates.length} advocates ready for infinite scroll`);

  } catch (error) {
    console.error('❌ Migration failed:', error);
    process.exit(1);
  } finally {
    await client.end();
  }
}

// Run the migration
migrate();