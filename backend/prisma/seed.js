import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding database...");

  // Clear existing data
  await prisma.qA.deleteMany();
  await prisma.report.deleteMany();
  await prisma.announcement.deleteMany();
  await prisma.article.deleteMany();
  await prisma.user.deleteMany();

  // Create hashed password
  const hashedPassword = await bcrypt.hash("password", 10);

  // 1. Create Admin User
  const admin = await prisma.user.create({
    data: {
      name: "Admin User",
      email: "admin@skillnova.com",
      password: hashedPassword,
      role: "admin",
      isVerified: true,
    },
  });

  // 2. Create Intern User
  const intern = await prisma.user.create({
    data: {
      name: "John Doe",
      email: "user@skillnova.com",
      password: hashedPassword,
      role: "intern",
      isVerified: true,
    },
  });

  // 3. Create Announcements
  await prisma.announcement.createMany({
    data: [
      {
        title: "Welcome to SkillNova!",
        content: "Welcome to the SkillNova internship platform! Use this portal to track your progress and interact with our Agentic AI Chatbot.",
        createdBy: admin.id,
      },
      {
        title: "Mid-Term Evaluation Scheduled",
        content: "Please ensure all your weekly project reports are uploaded before Friday for the evaluation.",
        createdBy: admin.id,
      },
    ],
  });

  // 4. Create Articles
  await prisma.article.createMany({
    data: [
      {
        title: "Getting Started with Agentic RAG",
        content: "Our chatbot uses LangGraph and FAISS vector store. To get the best answers, be specific and provide keywords about the tools or libraries you are querying.",
        createdBy: admin.id,
      },
      {
        title: "Weekly Report Guidelines",
        content: "Upload your reports in PDF format under the Reports tab. Each report should detail your achievements and blockers.",
        createdBy: admin.id,
      },
    ],
  });

  // 5. Create QAs
  await prisma.qA.create({
    data: {
      question: "How do I reset my password?",
      answer: "Go to profile settings and click on change password.",
      confidence: 0.95,
      userId: intern.id,
    },
  });

  // 6. Create Reports
  await prisma.report.create({
    data: {
      title: "First Week Progress Report",
      fileUrl: "src/uploads/reports/sample.pdf",
      userId: intern.id,
    },
  });

  console.log("Database seeded successfully!");
}

main()
  .catch((e) => {
    console.error("Error seeding database:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
