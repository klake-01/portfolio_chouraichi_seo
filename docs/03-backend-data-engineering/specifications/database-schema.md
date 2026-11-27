# Database Schema Specification (Prisma & SQL)

**Last verified:** 2026-11-14

## 1. Prisma Schema Definition (`prisma/schema.prisma`)

```prisma
datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

generator client {
  provider = "prisma-client-js"
}

enum Role {
  ADMIN
  EDITOR
  VIEWER
}

enum LeadStatus {
  NEW
  QUALIFIED
  CONTACTED
  PROPOSAL_SENT
  CLOSED_WON
  CLOSED_LOST
  ANONYMIZED
}

enum AuditStatus {
  PENDING
  ANALYZED
  DELIVERED
}

enum BookingStatus {
  SCHEDULED
  COMPLETED
  CANCELLED
  RESCHEDULED
}

enum PrivacyRequestType {
  ACCESS
  RECTIFICATION
  ERASURE
  OPPOSITION
}

enum PrivacyStatus {
  PENDING
  IN_REVIEW
  FULFILLED
  REJECTED
}

model AdminUser {
  id           String    @id @default(dbgenerated("gen_random_uuid()")) @db.Uuid
  email        String    @unique @db.VarChar(255)
  passwordHash String    @map("password_hash") @db.VarChar(255)
  fullName     String    @map("full_name") @db.VarChar(120)
  role         Role      @default(ADMIN)
  createdAt    DateTime  @default(now()) @map("created_at") @db.Timestamptz(6)
  updatedAt    DateTime  @default(now()) @updatedAt @map("updated_at") @db.Timestamptz(6)
  articles     Article[]

  @@map("admin_users")
}

model Category {
  id        String    @id @default(dbgenerated("gen_random_uuid()")) @db.Uuid
  slug      String    @unique @db.VarChar(100)
  nameFr    String    @map("name_fr") @db.VarChar(100)
  nameEn    String    @map("name_en") @db.VarChar(100)
  createdAt DateTime  @default(now()) @map("created_at") @db.Timestamptz(6)
  articles  Article[]

  @@map("categories")
}

model Article {
  id           String               @id @default(dbgenerated("gen_random_uuid()")) @db.Uuid
  categoryId   String               @map("category_id") @db.Uuid
  authorId     String?              @map("author_id") @db.Uuid
  isPublished  Boolean              @default(false) @map("is_published")
  publishedAt  DateTime?            @map("published_at") @db.Timestamptz(6)
  createdAt    DateTime             @default(now()) @map("created_at") @db.Timestamptz(6)
  updatedAt    DateTime             @default(now()) @updatedAt @map("updated_at") @db.Timestamptz(6)
  category     Category             @relation(fields: [categoryId], references: [id], onDelete: Restrict)
  author       AdminUser?           @relation(fields: [authorId], references: [id], onDelete: SetNull)
  translations ArticleTranslation[]

  @@map("articles")
}

model ArticleTranslation {
  id              String   @id @default(dbgenerated("gen_random_uuid()")) @db.Uuid
  articleId       String   @map("article_id") @db.Uuid
  lang            String   @db.VarChar(10)
  slug            String   @db.VarChar(180)
  title           String   @db.VarChar(200)
  metaDescription String   @map("meta_description") @db.VarChar(300)
  h1              String   @db.VarChar(200)
  contentMarkdown String   @map("content_markdown") @db.Text
  jsonLd          Json?    @map("json_ld")
  createdAt       DateTime @default(now()) @map("created_at") @db.Timestamptz(6)
  updatedAt       DateTime @default(now()) @updatedAt @map("updated_at") @db.Timestamptz(6)
  article         Article  @relation(fields: [articleId], references: [id], onDelete: Cascade)

  @@unique([slug, lang])
  @@map("article_translations")
}

model ClientLead {
  id               String           @id @default(dbgenerated("gen_random_uuid()")) @db.Uuid
  fullName         String           @map("full_name") @db.VarChar(120)
  email            String           @unique @db.VarChar(255)
  phone            String?          @db.VarChar(50)
  websiteUrl       String?          @map("website_url") @db.VarChar(255)
  company          String?          @db.VarChar(150)
  serviceInterest  String?          @map("service_interest") @db.VarChar(100)
  status           LeadStatus       @default(NEW)
  consentGranted   Boolean          @default(true) @map("consent_granted")
  consentTimestamp DateTime         @default(now()) @map("consent_timestamp") @db.Timestamptz(6)
  consentVersion   String           @default("1.0.0") @map("consent_version") @db.VarChar(20)
  createdAt        DateTime         @default(now()) @map("created_at") @db.Timestamptz(6)
  updatedAt        DateTime         @default(now()) @updatedAt @map("updated_at") @db.Timestamptz(6)
  auditRequests    AuditRequest[]
  bookings         Booking[]
  privacyRequests  PrivacyRequest[]

  @@map("client_leads")
}

model AuditRequest {
  id          String      @id @default(dbgenerated("gen_random_uuid()")) @db.Uuid
  clientId    String      @map("client_id") @db.Uuid
  targetUrl   String      @map("target_url") @db.VarChar(255)
  auditScores Json?       @map("audit_scores")
  status      AuditStatus @default(PENDING)
  createdAt   DateTime    @default(now()) @map("created_at") @db.Timestamptz(6)
  client      ClientLead  @relation(fields: [clientId], references: [id], onDelete: Cascade)

  @@map("audit_requests")
}

model Booking {
  id           String        @id @default(dbgenerated("gen_random_uuid()")) @db.Uuid
  clientId     String        @map("client_id") @db.Uuid
  serviceCode  String        @map("service_code") @db.VarChar(80)
  selectedDate String        @map("selected_date") @db.VarChar(20)
  selectedTime String        @map("selected_time") @db.VarChar(20)
  timezone     String        @default("Africa/Casablanca") @db.VarChar(80)
  projectNotes String?       @map("project_notes") @db.Text
  status       BookingStatus @default(SCHEDULED)
  createdAt    DateTime      @default(now()) @map("created_at") @db.Timestamptz(6)
  client       ClientLead    @relation(fields: [clientId], references: [id], onDelete: Cascade)

  @@map("bookings")
}

model PrivacyRequest {
  id             String             @id @default(dbgenerated("gen_random_uuid()")) @db.Uuid
  trackingCode   String             @unique @map("tracking_code") @db.VarChar(50)
  clientId       String             @map("client_id") @db.Uuid
  requestType    PrivacyRequestType @map("request_type")
  legalFramework String             @map("legal_framework") @db.VarChar(50)
  details        String             @db.Text
  status         PrivacyStatus      @default(PENDING)
  dueDate        DateTime           @map("due_date") @db.Timestamptz(6)
  createdAt      DateTime           @default(now()) @map("created_at") @db.Timestamptz(6)
  client         ClientLead         @relation(fields: [clientId], references: [id], onDelete: Cascade)

  @@map("privacy_requests")
}
```
