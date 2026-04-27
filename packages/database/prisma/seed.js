"use strict";
// ===========================================
// Zanzà Database Seed Script
// ===========================================
// Populates the database with demo data
// ===========================================
Object.defineProperty(exports, "__esModule", { value: true });
const client_1 = require("@prisma/client");
const argon2_1 = require("argon2");
const prisma = new client_1.PrismaClient();
// Argon2 configuration (OWASP recommended)
const ARGON2_OPTIONS = {
    memoryCost: 65536, // 64 MB
    timeCost: 3,
    parallelism: 4,
};
async function hashPassword(password) {
    return (0, argon2_1.hash)(password, ARGON2_OPTIONS);
}
async function main() {
    console.log('🌱 Starting database seed...\n');
    // ===========================================
    // 1. Create Verticals
    // ===========================================
    console.log('📂 Creating verticals...');
    const verticals = await Promise.all([
        prisma.vertical.upsert({
            where: { code: 'REAL_ESTATE' },
            update: {},
            create: {
                code: 'REAL_ESTATE',
                name: 'Immobiliare',
                nameEn: 'Real Estate',
                description: 'Segnalazioni di opportunità immobiliari residenziali e commerciali',
                status: 'ACTIVE',
                launchedAt: new Date(),
                configJson: {
                    minPrice: 1000,
                    maxPrice: 10000000,
                    escrowHoldDays: 30,
                    outcomeType: 'NOTARY_DEED',
                    requiredKycLevel: 'VERIFIED',
                },
            },
        }),
        prisma.vertical.upsert({
            where: { code: 'VEHICLES' },
            update: {},
            create: {
                code: 'VEHICLES',
                name: 'Veicoli Rari',
                nameEn: 'Rare Vehicles',
                description: 'Auto e moto da collezione, veicoli storici, supercar',
                status: 'DRAFT',
                configJson: {
                    minPrice: 5000,
                    maxPrice: 50000000,
                    escrowHoldDays: 14,
                },
            },
        }),
        prisma.vertical.upsert({
            where: { code: 'RECRUITING' },
            update: {},
            create: {
                code: 'RECRUITING',
                name: 'Recruiting',
                nameEn: 'Recruiting',
                description: 'Contatti e opportunità professionali, head hunting',
                status: 'DRAFT',
            },
        }),
        prisma.vertical.upsert({
            where: { code: 'CONTACTS' },
            update: {},
            create: {
                code: 'CONTACTS',
                name: 'Contatti Specialistici',
                nameEn: 'Specialist Contacts',
                description: 'Professionisti e fornitori difficili da trovare',
                status: 'DRAFT',
            },
        }),
        prisma.vertical.upsert({
            where: { code: 'COLLECTIBLES' },
            update: {},
            create: {
                code: 'COLLECTIBLES',
                name: 'Collezionismo',
                nameEn: 'Collectibles',
                description: 'Arte, antiquariato, oggetti da collezione',
                status: 'DRAFT',
            },
        }),
    ]);
    console.log(`✅ Created ${verticals.length} verticals\n`);
    // ===========================================
    // 2. Create Users
    // ===========================================
    console.log('👥 Creating users...');
    // Admin user
    const adminPassword = await hashPassword('Admin123!');
    const admin = await prisma.user.upsert({
        where: { email: 'admin@zanza.local' },
        update: {},
        create: {
            email: 'admin@zanza.local',
            passwordHash: adminPassword,
            phone: '+393331234567',
            kycLevel: 'ENHANCED',
            status: 'ACTIVE',
            locale: 'it',
            emailVerifiedAt: new Date(),
            roles: {
                create: {
                    verticalCode: 'REAL_ESTATE',
                    role: 'ADMIN',
                },
            },
        },
    });
    // Moderator user
    const modPassword = await hashPassword('Mod123!');
    const moderator = await prisma.user.upsert({
        where: { email: 'moderator@zanza.local' },
        update: {},
        create: {
            email: 'moderator@zanza.local',
            passwordHash: modPassword,
            phone: '+393332345678',
            kycLevel: 'VERIFIED',
            status: 'ACTIVE',
            locale: 'it',
            emailVerifiedAt: new Date(),
            roles: {
                create: {
                    verticalCode: 'REAL_ESTATE',
                    role: 'MODERATOR',
                },
            },
        },
    });
    // Skilled users (5)
    const skilledPassword = await hashPassword('Skilled123!');
    const skilledUsers = await Promise.all([
        prisma.user.upsert({
            where: { email: 'skilled1@example.com' },
            update: {},
            create: {
                email: 'skilled1@example.com',
                passwordHash: skilledPassword,
                phone: '+393341111111',
                kycLevel: 'VERIFIED',
                fiscalCode: 'RSSMRA85M01H501Z',
                iban: 'IT60X0542811101000000123456',
                status: 'ACTIVE',
                locale: 'it',
                emailVerifiedAt: new Date(),
                roles: {
                    create: {
                        verticalCode: 'REAL_ESTATE',
                        role: 'SKILLED',
                    },
                },
                wallet: {
                    create: {
                        balanceCents: 0,
                        currency: 'EUR',
                    },
                },
            },
        }),
        prisma.user.upsert({
            where: { email: 'skilled2@example.com' },
            update: {},
            create: {
                email: 'skilled2@example.com',
                passwordHash: skilledPassword,
                phone: '+393342222222',
                kycLevel: 'VERIFIED',
                status: 'ACTIVE',
                locale: 'it',
                emailVerifiedAt: new Date(),
                roles: {
                    create: {
                        verticalCode: 'REAL_ESTATE',
                        role: 'SKILLED',
                    },
                },
                wallet: {
                    create: {
                        balanceCents: 150000, // €1,500.00
                        currency: 'EUR',
                    },
                },
            },
        }),
        prisma.user.upsert({
            where: { email: 'skilled3@example.com' },
            update: {},
            create: {
                email: 'skilled3@example.com',
                passwordHash: skilledPassword,
                phone: '+393343333333',
                kycLevel: 'BASIC',
                status: 'ACTIVE',
                locale: 'en',
                emailVerifiedAt: new Date(),
                roles: {
                    create: {
                        verticalCode: 'REAL_ESTATE',
                        role: 'SKILLED',
                    },
                },
            },
        }),
        prisma.user.upsert({
            where: { email: 'skilled4@example.com' },
            update: {},
            create: {
                email: 'skilled4@example.com',
                passwordHash: skilledPassword,
                kycLevel: 'VERIFIED',
                status: 'ACTIVE',
                locale: 'it',
                emailVerifiedAt: new Date(),
                roles: {
                    create: {
                        verticalCode: 'REAL_ESTATE',
                        role: 'SKILLED',
                    },
                },
            },
        }),
        prisma.user.upsert({
            where: { email: 'skilled5@example.com' },
            update: {},
            create: {
                email: 'skilled5@example.com',
                passwordHash: skilledPassword,
                kycLevel: 'NONE',
                status: 'ACTIVE',
                locale: 'it',
            },
        }),
    ]);
    // Scout users (3)
    const scoutPassword = await hashPassword('Scout123!');
    const scoutUsers = await Promise.all([
        prisma.user.upsert({
            where: { email: 'scout1@example.com' },
            update: {},
            create: {
                email: 'scout1@example.com',
                passwordHash: scoutPassword,
                phone: '+393351111111',
                kycLevel: 'VERIFIED',
                fiscalCode: 'VRDLGI90A01F205X',
                status: 'ACTIVE',
                locale: 'it',
                emailVerifiedAt: new Date(),
                roles: {
                    create: {
                        verticalCode: 'REAL_ESTATE',
                        role: 'SCOUT',
                    },
                },
                wallet: {
                    create: {
                        balanceCents: 500000, // €5,000.00
                        currency: 'EUR',
                    },
                },
            },
        }),
        prisma.user.upsert({
            where: { email: 'scout2@example.com' },
            update: {},
            create: {
                email: 'scout2@example.com',
                passwordHash: scoutPassword,
                phone: '+393352222222',
                kycLevel: 'VERIFIED',
                status: 'ACTIVE',
                locale: 'it',
                emailVerifiedAt: new Date(),
                roles: {
                    create: [
                        {
                            verticalCode: 'REAL_ESTATE',
                            role: 'SCOUT_PRO',
                        },
                    ],
                },
                wallet: {
                    create: {
                        balanceCents: 1000000, // €10,000.00
                        currency: 'EUR',
                    },
                },
            },
        }),
        prisma.user.upsert({
            where: { email: 'scout3@example.com' },
            update: {},
            create: {
                email: 'scout3@example.com',
                passwordHash: scoutPassword,
                kycLevel: 'BASIC',
                status: 'ACTIVE',
                locale: 'en',
                emailVerifiedAt: new Date(),
                roles: {
                    create: {
                        verticalCode: 'REAL_ESTATE',
                        role: 'SCOUT',
                    },
                },
            },
        }),
    ]);
    console.log(`✅ Created ${2 + skilledUsers.length + scoutUsers.length} users\n`);
    // ===========================================
    // 3. Create Listings
    // ===========================================
    console.log('📋 Creating listings...');
    const listings = await Promise.all([
        // Listing 1 - Published, Milano centro
        prisma.listing.create({
            data: {
                verticalCode: 'REAL_ESTATE',
                skilledUserId: skilledUsers[0].id,
                title: 'Appartamento luminoso zona Porta Romana - Opportunità esclusiva',
                description: 'Conosco personalmente il proprietario di un trilocale in via Crema, zona Porta Romana. Immobile mai pubblicato, prezzo sotto mercato per vendita rapida.',
                publicMetadata: {
                    zone: 'Milano - Porta Romana',
                    highlight: 'Prezzo 15% sotto mercato',
                    availability: 'Immediata',
                },
                priceMode: 'FIXED',
                priceValue: 2500,
                status: 'PUBLISHED',
                publishedAt: new Date(),
                expiresAt: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000),
                viewCount: 156,
                interestCount: 8,
                vault: {
                    create: {
                        encryptedBlobRef: 'vault/listings/1/payload.enc',
                        dekEncrypted: 'mock_encrypted_dek_1',
                        checksumSha256: 'a'.repeat(64),
                    },
                },
                realEstateDetails: {
                    create: {
                        areaMacro: 'Milano',
                        areaDetail: 'Porta Romana - Via Crema',
                        areaSqm: 85,
                        rooms: 3,
                        bathrooms: 1,
                        floor: 3,
                        totalFloors: 5,
                        yearBuilt: 1965,
                        energyClass: 'D',
                        propertyType: 'APARTMENT',
                        condition: 'GOOD',
                        hasGarage: false,
                        hasGarden: false,
                        hasTerrace: true,
                        hasElevator: true,
                        heating: 'Centralizzato',
                        exposure: 'Sud-Est',
                        latitude: 45.4535,
                        longitude: 9.2012,
                    },
                },
            },
        }),
        // Listing 2 - Published, Roma
        prisma.listing.create({
            data: {
                verticalCode: 'REAL_ESTATE',
                skilledUserId: skilledUsers[1].id,
                title: 'Villa con giardino Castelli Romani - Trattativa riservata',
                description: 'Villa indipendente con parco privato, il proprietario è un mio cliente e cerca acquirente discreto. Non pubblicizzata per privacy.',
                publicMetadata: {
                    zone: 'Castelli Romani - Frascati',
                    highlight: 'Villa con parco 2000mq',
                    availability: 'Entro 6 mesi',
                },
                priceMode: 'NEGOTIABLE',
                priceValue: 5000,
                status: 'PUBLISHED',
                publishedAt: new Date(),
                viewCount: 89,
                interestCount: 3,
                vault: {
                    create: {
                        encryptedBlobRef: 'vault/listings/2/payload.enc',
                        dekEncrypted: 'mock_encrypted_dek_2',
                        checksumSha256: 'b'.repeat(64),
                    },
                },
                realEstateDetails: {
                    create: {
                        areaMacro: 'Roma',
                        areaDetail: 'Frascati - zona collinare',
                        areaSqm: 280,
                        rooms: 6,
                        bathrooms: 3,
                        floor: 0,
                        yearBuilt: 1990,
                        energyClass: 'C',
                        propertyType: 'VILLA',
                        condition: 'EXCELLENT',
                        hasGarage: true,
                        hasGarden: true,
                        latitude: 41.8067,
                        longitude: 12.6811,
                    },
                },
            },
        }),
        // Listing 3 - Published, Torino
        prisma.listing.create({
            data: {
                verticalCode: 'REAL_ESTATE',
                skilledUserId: skilledUsers[0].id,
                title: 'Bilocale ristrutturato Torino Centro - Occasione investimento',
                description: 'Bilocale completamente ristrutturato, ideale per affitto breve. Contatto diretto con proprietario, nessuna commissione agenzia.',
                publicMetadata: {
                    zone: 'Torino - Centro',
                    highlight: 'Ristrutturato 2023',
                    availability: 'Immediata',
                },
                priceMode: 'FIXED',
                priceValue: 1500,
                status: 'PUBLISHED',
                publishedAt: new Date(),
                viewCount: 234,
                interestCount: 12,
                vault: {
                    create: {
                        encryptedBlobRef: 'vault/listings/3/payload.enc',
                        dekEncrypted: 'mock_encrypted_dek_3',
                        checksumSha256: 'c'.repeat(64),
                    },
                },
                realEstateDetails: {
                    create: {
                        areaMacro: 'Torino',
                        areaDetail: 'Centro - Via Roma',
                        areaSqm: 55,
                        rooms: 2,
                        bathrooms: 1,
                        floor: 2,
                        totalFloors: 4,
                        yearBuilt: 1920,
                        energyClass: 'B',
                        propertyType: 'APARTMENT',
                        condition: 'EXCELLENT',
                        hasElevator: true,
                        latitude: 45.0703,
                        longitude: 7.6869,
                    },
                },
            },
        }),
        // Listing 4 - Draft
        prisma.listing.create({
            data: {
                verticalCode: 'REAL_ESTATE',
                skilledUserId: skilledUsers[2].id,
                title: 'Loft industriale Bologna - In preparazione',
                publicMetadata: {
                    zone: 'Bologna - Zona Fiera',
                },
                priceMode: 'NEGOTIABLE',
                priceValue: 3000,
                status: 'DRAFT',
            },
        }),
        // Listing 5 - Published, Napoli
        prisma.listing.create({
            data: {
                verticalCode: 'REAL_ESTATE',
                skilledUserId: skilledUsers[1].id,
                title: 'Attico vista mare Posillipo - Esclusiva',
                description: 'Attico panoramico con terrazzo 50mq vista golfo. Proprietà ereditata, eredi motivati a vendere rapidamente.',
                publicMetadata: {
                    zone: 'Napoli - Posillipo',
                    highlight: 'Vista mare mozzafiato',
                    availability: 'Entro 3 mesi',
                },
                priceMode: 'AUCTION',
                priceValue: 8000,
                status: 'PUBLISHED',
                publishedAt: new Date(),
                viewCount: 312,
                interestCount: 5,
                vault: {
                    create: {
                        encryptedBlobRef: 'vault/listings/5/payload.enc',
                        dekEncrypted: 'mock_encrypted_dek_5',
                        checksumSha256: 'e'.repeat(64),
                    },
                },
                realEstateDetails: {
                    create: {
                        areaMacro: 'Napoli',
                        areaDetail: 'Posillipo',
                        areaSqm: 180,
                        rooms: 4,
                        bathrooms: 2,
                        floor: 6,
                        totalFloors: 6,
                        yearBuilt: 1975,
                        energyClass: 'E',
                        propertyType: 'APARTMENT',
                        condition: 'GOOD',
                        hasTerrace: true,
                        hasElevator: true,
                        latitude: 40.8116,
                        longitude: 14.1989,
                    },
                },
            },
        }),
        // More listings...
        prisma.listing.create({
            data: {
                verticalCode: 'REAL_ESTATE',
                skilledUserId: skilledUsers[3].id,
                title: 'Rustico da ristrutturare Chianti - Prezzo eccezionale',
                publicMetadata: {
                    zone: 'Toscana - Chianti',
                    highlight: 'Terreno 5 ettari incluso',
                },
                priceMode: 'NEGOTIABLE',
                priceValue: 4000,
                status: 'PUBLISHED',
                publishedAt: new Date(),
                viewCount: 78,
                interestCount: 2,
                vault: {
                    create: {
                        encryptedBlobRef: 'vault/listings/6/payload.enc',
                        dekEncrypted: 'mock_encrypted_dek_6',
                        checksumSha256: 'f'.repeat(64),
                    },
                },
                realEstateDetails: {
                    create: {
                        areaMacro: 'Firenze',
                        areaDetail: 'Chianti - Greve',
                        areaSqm: 350,
                        rooms: 8,
                        bathrooms: 2,
                        propertyType: 'HOUSE',
                        condition: 'TO_RENOVATE',
                        hasGarden: true,
                        latitude: 43.5833,
                        longitude: 11.3167,
                    },
                },
            },
        }),
        prisma.listing.create({
            data: {
                verticalCode: 'REAL_ESTATE',
                skilledUserId: skilledUsers[0].id,
                title: 'Box auto centro Milano - Investimento sicuro',
                publicMetadata: {
                    zone: 'Milano - Duomo',
                    highlight: 'Rendita garantita 6%',
                },
                priceMode: 'FIXED',
                priceValue: 500,
                status: 'PUBLISHED',
                publishedAt: new Date(),
                viewCount: 445,
                interestCount: 18,
                realEstateDetails: {
                    create: {
                        areaMacro: 'Milano',
                        areaDetail: 'Centro - Via Torino',
                        areaSqm: 15,
                        rooms: 1,
                        bathrooms: 0,
                        floor: -1,
                        propertyType: 'OTHER',
                        condition: 'GOOD',
                        hasGarage: true,
                        latitude: 45.4642,
                        longitude: 9.1900,
                    },
                },
            },
        }),
        prisma.listing.create({
            data: {
                verticalCode: 'REAL_ESTATE',
                skilledUserId: skilledUsers[1].id,
                title: 'Terreno edificabile Lago di Como',
                publicMetadata: {
                    zone: 'Como - Bellagio',
                    highlight: 'Vista lago, edificabile',
                },
                priceMode: 'AUCTION',
                priceValue: 10000,
                status: 'PUBLISHED',
                publishedAt: new Date(),
                viewCount: 167,
                interestCount: 4,
                realEstateDetails: {
                    create: {
                        areaMacro: 'Como',
                        areaDetail: 'Bellagio',
                        areaSqm: 2000,
                        rooms: 0,
                        bathrooms: 0,
                        propertyType: 'LAND',
                        latitude: 45.9880,
                        longitude: 9.2621,
                    },
                },
            },
        }),
        prisma.listing.create({
            data: {
                verticalCode: 'REAL_ESTATE',
                skilledUserId: skilledUsers[2].id,
                title: 'Negozio zona pedonale Verona',
                publicMetadata: {
                    zone: 'Verona - Centro Storico',
                    highlight: 'Alto passaggio',
                },
                priceMode: 'NEGOTIABLE',
                priceValue: 3500,
                status: 'PUBLISHED',
                publishedAt: new Date(),
                viewCount: 98,
                interestCount: 2,
                realEstateDetails: {
                    create: {
                        areaMacro: 'Verona',
                        areaDetail: 'Centro - Via Mazzini',
                        areaSqm: 60,
                        rooms: 2,
                        bathrooms: 1,
                        floor: 0,
                        propertyType: 'COMMERCIAL',
                        condition: 'GOOD',
                        latitude: 45.4384,
                        longitude: 10.9916,
                    },
                },
            },
        }),
        prisma.listing.create({
            data: {
                verticalCode: 'REAL_ESTATE',
                skilledUserId: skilledUsers[3].id,
                title: 'Appartamento nuovo Padova - Consegna imminente',
                publicMetadata: {
                    zone: 'Padova - Arcella',
                    highlight: 'Classe A4, nuova costruzione',
                },
                priceMode: 'FIXED',
                priceValue: 2000,
                status: 'PUBLISHED',
                publishedAt: new Date(),
                viewCount: 201,
                interestCount: 7,
                realEstateDetails: {
                    create: {
                        areaMacro: 'Padova',
                        areaDetail: 'Arcella',
                        areaSqm: 75,
                        rooms: 3,
                        bathrooms: 2,
                        floor: 2,
                        totalFloors: 4,
                        yearBuilt: 2024,
                        energyClass: 'A4',
                        propertyType: 'APARTMENT',
                        condition: 'NEW',
                        hasGarage: true,
                        hasTerrace: true,
                        hasElevator: true,
                        latitude: 45.4261,
                        longitude: 11.8686,
                    },
                },
            },
        }),
    ]);
    console.log(`✅ Created ${listings.length} listings\n`);
    // ===========================================
    // 4. Create Deals in various states
    // ===========================================
    console.log('🤝 Creating deals...');
    // Deal 1 - ESCROWED state (scout1 interested in listing 1)
    const deal1 = await prisma.deal.create({
        data: {
            listingId: listings[0].id,
            scoutUserId: scoutUsers[0].id,
            skilledUserId: skilledUsers[0].id,
            agreedAmount: 2500,
            feeAmount: 250,
            status: 'ESCROWED',
            escrowRef: 'ESC_MOCK_001',
            stateHistory: {
                create: [
                    { fromState: null, toState: 'INTEREST_MANIFESTED' },
                    { fromState: 'INTEREST_MANIFESTED', toState: 'TERMS_PROPOSED' },
                    { fromState: 'TERMS_PROPOSED', toState: 'TERMS_ACCEPTED' },
                    { fromState: 'TERMS_ACCEPTED', toState: 'CONTRACT_PENDING' },
                    { fromState: 'CONTRACT_PENDING', toState: 'CONTRACT_SIGNED' },
                    { fromState: 'CONTRACT_SIGNED', toState: 'ESCROWED' },
                ],
            },
            contract: {
                create: {
                    templateVersion: '1.0',
                    contentPdfRef: 'contracts/deal1/contract.pdf',
                    signProviderEnvelopeId: 'YOUSIGN_MOCK_001',
                    status: 'SIGNED',
                    signedAt: new Date(),
                },
            },
            escrowTransactions: {
                create: {
                    pspTransactionId: 'MANGOPAY_MOCK_001',
                    type: 'DEPOSIT',
                    amountCents: 275000, // €2,750 (amount + fee)
                    status: 'COMPLETED',
                    completedAt: new Date(),
                },
            },
            chatMessages: {
                create: [
                    {
                        senderUserId: scoutUsers[0].id,
                        content: 'Buongiorno, sono molto interessato a questa opportunità. Potrebbe darmi maggiori dettagli sulla zona?',
                    },
                    {
                        senderUserId: skilledUsers[0].id,
                        content: 'Certo! La zona è molto ben servita, a 5 minuti dalla metro. Il palazzo è stato ristrutturato nel 2018.',
                    },
                    {
                        senderUserId: scoutUsers[0].id,
                        content: 'Ottimo, procediamo con l\'accordo.',
                    },
                ],
            },
        },
    });
    // Deal 2 - COMPLETED state (scout2 completed deal on listing 2)
    const deal2 = await prisma.deal.create({
        data: {
            listingId: listings[1].id,
            scoutUserId: scoutUsers[1].id,
            skilledUserId: skilledUsers[1].id,
            agreedAmount: 4500,
            feeAmount: 450,
            status: 'COMPLETED',
            escrowRef: 'ESC_MOCK_002',
            outcomeEvidenceRef: 'evidence/deal2/rogito.pdf',
            outcomeDescription: 'Rogito notarile completato in data 15/03/2024',
            outcomeVerifiedAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
            completedAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000),
            stateHistory: {
                create: [
                    { fromState: null, toState: 'INTEREST_MANIFESTED' },
                    { fromState: 'INTEREST_MANIFESTED', toState: 'TERMS_PROPOSED' },
                    { fromState: 'TERMS_PROPOSED', toState: 'TERMS_ACCEPTED' },
                    { fromState: 'TERMS_ACCEPTED', toState: 'CONTRACT_PENDING' },
                    { fromState: 'CONTRACT_PENDING', toState: 'CONTRACT_SIGNED' },
                    { fromState: 'CONTRACT_SIGNED', toState: 'ESCROWED' },
                    { fromState: 'ESCROWED', toState: 'OUTCOME_PENDING' },
                    { fromState: 'OUTCOME_PENDING', toState: 'OUTCOME_CONFIRMED' },
                    { fromState: 'OUTCOME_CONFIRMED', toState: 'COMPLETED' },
                ],
            },
            contract: {
                create: {
                    templateVersion: '1.0',
                    contentPdfRef: 'contracts/deal2/contract.pdf',
                    status: 'SIGNED',
                    signedAt: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000),
                },
            },
            escrowTransactions: {
                create: [
                    {
                        pspTransactionId: 'MANGOPAY_MOCK_002',
                        type: 'DEPOSIT',
                        amountCents: 495000,
                        status: 'COMPLETED',
                        completedAt: new Date(Date.now() - 25 * 24 * 60 * 60 * 1000),
                    },
                    {
                        pspTransactionId: 'MANGOPAY_MOCK_003',
                        type: 'RELEASE',
                        amountCents: 450000,
                        status: 'COMPLETED',
                        completedAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000),
                    },
                    {
                        pspTransactionId: 'MANGOPAY_MOCK_004',
                        type: 'FEE',
                        amountCents: 45000,
                        status: 'COMPLETED',
                        completedAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000),
                    },
                ],
            },
            reviews: {
                create: [
                    {
                        authorUserId: scoutUsers[1].id,
                        targetUserId: skilledUsers[1].id,
                        rating: 5,
                        text: 'Informazione precisa e affidabile. L\'acquisto è andato a buon fine esattamente come descritto. Consigliatissimo!',
                    },
                    {
                        authorUserId: skilledUsers[1].id,
                        targetUserId: scoutUsers[1].id,
                        rating: 5,
                        text: 'Scout serio e professionale. Comunicazione chiara e pagamento puntuale.',
                    },
                ],
            },
        },
    });
    // Deal 3 - TERMS_PROPOSED state (new negotiation)
    const deal3 = await prisma.deal.create({
        data: {
            listingId: listings[2].id,
            scoutUserId: scoutUsers[2].id,
            skilledUserId: skilledUsers[0].id,
            status: 'TERMS_PROPOSED',
            agreedAmount: 1200,
            stateHistory: {
                create: [
                    { fromState: null, toState: 'INTEREST_MANIFESTED' },
                    { fromState: 'INTEREST_MANIFESTED', toState: 'TERMS_PROPOSED' },
                ],
            },
            chatMessages: {
                create: [
                    {
                        senderUserId: scoutUsers[2].id,
                        content: 'Hi, I\'m interested in this property. Is the price negotiable?',
                    },
                    {
                        senderUserId: skilledUsers[0].id,
                        content: 'Hello! I can offer a small discount to €1,200 for a quick deal.',
                    },
                ],
            },
        },
    });
    console.log(`✅ Created 3 deals in various states\n`);
    // ===========================================
    // 5. Create Reputation Scores
    // ===========================================
    console.log('⭐ Creating reputation scores...');
    await Promise.all([
        prisma.reputationScore.upsert({
            where: {
                userId_verticalCode: {
                    userId: skilledUsers[0].id,
                    verticalCode: 'REAL_ESTATE',
                },
            },
            update: {},
            create: {
                userId: skilledUsers[0].id,
                verticalCode: 'REAL_ESTATE',
                score: 75,
                transactionsCount: 5,
                successRate: 80.00,
                avgRating: 4.5,
            },
        }),
        prisma.reputationScore.upsert({
            where: {
                userId_verticalCode: {
                    userId: skilledUsers[1].id,
                    verticalCode: 'REAL_ESTATE',
                },
            },
            update: {},
            create: {
                userId: skilledUsers[1].id,
                verticalCode: 'REAL_ESTATE',
                score: 92,
                transactionsCount: 12,
                successRate: 95.00,
                avgRating: 4.8,
            },
        }),
        prisma.reputationScore.upsert({
            where: {
                userId_verticalCode: {
                    userId: scoutUsers[1].id,
                    verticalCode: 'REAL_ESTATE',
                },
            },
            update: {},
            create: {
                userId: scoutUsers[1].id,
                verticalCode: 'REAL_ESTATE',
                score: 88,
                transactionsCount: 8,
                successRate: 100.00,
                avgRating: 5.0,
            },
        }),
    ]);
    console.log(`✅ Created reputation scores\n`);
    // ===========================================
    // 6. Create Badges
    // ===========================================
    console.log('🏆 Creating badges...');
    await Promise.all([
        prisma.badge.upsert({
            where: {
                userId_badgeCode: {
                    userId: skilledUsers[1].id,
                    badgeCode: 'TOP_RATED',
                },
            },
            update: {},
            create: {
                userId: skilledUsers[1].id,
                badgeCode: 'TOP_RATED',
            },
        }),
        prisma.badge.upsert({
            where: {
                userId_badgeCode: {
                    userId: skilledUsers[1].id,
                    badgeCode: 'VERIFIED_EXPERT',
                },
            },
            update: {},
            create: {
                userId: skilledUsers[1].id,
                badgeCode: 'VERIFIED_EXPERT',
            },
        }),
        prisma.badge.upsert({
            where: {
                userId_badgeCode: {
                    userId: scoutUsers[1].id,
                    badgeCode: 'POWER_BUYER',
                },
            },
            update: {},
            create: {
                userId: scoutUsers[1].id,
                badgeCode: 'POWER_BUYER',
            },
        }),
    ]);
    console.log(`✅ Created badges\n`);
    // ===========================================
    // Summary
    // ===========================================
    console.log('━'.repeat(50));
    console.log('🎉 Seed completed successfully!\n');
    console.log('Demo accounts:');
    console.log('  Admin:     admin@zanza.local / Admin123!');
    console.log('  Moderator: moderator@zanza.local / Mod123!');
    console.log('  Skilled:   skilled1@example.com / Skilled123!');
    console.log('  Scout:     scout1@example.com / Scout123!');
    console.log('\nDemo data created:');
    console.log(`  - ${verticals.length} verticals`);
    console.log(`  - ${2 + skilledUsers.length + scoutUsers.length} users`);
    console.log(`  - ${listings.length} listings`);
    console.log(`  - 3 deals (ESCROWED, COMPLETED, TERMS_PROPOSED)`);
    console.log('━'.repeat(50));
}
main()
    .catch((e) => {
    console.error('❌ Seed failed:', e);
    process.exit(1);
})
    .finally(async () => {
    await prisma.$disconnect();
});
//# sourceMappingURL=seed.js.map