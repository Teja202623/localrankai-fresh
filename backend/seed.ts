import { prisma } from './src/lib/prisma.js';
import { seedMarketIntelligenceData } from './src/seeds/marketIntelligenceData.js';
import * as fs from 'fs';
import * as path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load .env file
const envPath = path.join(__dirname, '.env');
if (fs.existsSync(envPath)) {
  const envContent = fs.readFileSync(envPath, 'utf-8');
  envContent.split('\n').forEach((line) => {
    const trimmed = line.trim();
    if (trimmed && !trimmed.startsWith('#')) {
      const match = trimmed.match(/^([^=]+)=(.*)$/);
      if (match) {
        const key = match[1].trim();
        let value = match[2].trim();
        if ((value.startsWith('"') && value.endsWith('"')) ||
            (value.startsWith("'") && value.endsWith("'"))) {
          value = value.slice(1, -1);
        }
        if (!process.env[key]) {
          process.env[key] = value;
        }
      }
    }
  });
}

async function seed() {
  try {
    console.log('🌱 Starting database seed...');

    // Clear existing data
    await prisma.prospect.deleteMany();
    await prisma.customer.deleteMany();
    await prisma.company.deleteMany();
    await prisma.suburbPopulation.deleteMany();
    await prisma.industryBenchmark.deleteMany();

    // Create sample companies
    const acmeServices = await prisma.company.create({
      data: {
        name: 'Acme Services LLC',
        website: 'www.acmeservices.com',
        industry: 'Plumbing',
        employeeCount: 15,
        revenue: 2500000,
        address: '123 Main St, Austin, TX 78701',
        phone: '512-555-0100',
        email: 'info@acmeservices.com',
      },
    });

    const blueOcean = await prisma.company.create({
      data: {
        name: 'Blue Ocean Tech',
        website: 'www.blueoceantech.io',
        industry: 'IT Services',
        employeeCount: 45,
        revenue: 5000000,
        address: '456 Tech Park Dr, Austin, TX 78704',
        phone: '512-555-0200',
        email: 'contact@blueoceantech.io',
      },
    });

    // Create sample prospects
    await prisma.prospect.create({
      data: {
        name: 'John Smith',
        email: 'john.smith@gmail.com',
        phone: '512-555-1001',
        trade: 'Plumbing',
        website: 'www.johnplumbing.com',
        companyId: acmeServices.id,
        primarySuburb: 'Austin',
        status: 'interested',
        salesStatus: 'proposal',
        googleRank: 5,
        reviewCount: 42,
        rating: 4.8,
        gridHealth: 78,
        emailsSentCount: 3,
        emailsOpenedCount: 2,
        callsScheduledCount: 1,
      },
    });

    await prisma.prospect.create({
      data: {
        name: 'Sarah Johnson',
        email: 'sarah.j@techmail.com',
        phone: '512-555-2001',
        trade: 'HVAC',
        website: 'www.hvacpros.com',
        companyId: acmeServices.id,
        primarySuburb: 'Round Rock',
        status: 'contacted',
        salesStatus: 'interested',
        googleRank: 12,
        reviewCount: 28,
        rating: 4.5,
        gridHealth: 65,
        emailsSentCount: 2,
        emailsOpenedCount: 1,
        callsScheduledCount: 0,
      },
    });

    await prisma.prospect.create({
      data: {
        name: 'Mike Chen',
        email: 'mike@techstartup.com',
        phone: '512-555-3001',
        website: 'www.techstartup.io',
        companyId: blueOcean.id,
        primarySuburb: 'Austin',
        status: 'new',
        salesStatus: 'new',
        googleRank: 18,
        reviewCount: 15,
        rating: 4.2,
        gridHealth: 45,
        emailsSentCount: 1,
        emailsOpenedCount: 0,
        callsScheduledCount: 0,
      },
    });

    console.log('✅ Sample data seeded!');
    console.log(`   Created 2 companies`);
    console.log(`   Created 3 prospects`);

    // Seed comprehensive market intelligence data (all Australian suburbs)
    await seedMarketIntelligenceData();

    console.log('');
    console.log('🎉 Database seed completed successfully!');
    process.exit(0);
  } catch (error) {
    console.error('❌ Seed failed:', error);
    process.exit(1);
  }
}

seed();
