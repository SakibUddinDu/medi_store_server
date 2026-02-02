import { app } from './app';
import { prisma } from './lib/prisma';

export const PORT = process.env.PORT || 4000;
async function main() {
  // Example query using Prisma Client
  try {
   await prisma.$connect();
   app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});
  } catch (error) {
    console.error("Error connecting to the db:", error);
    await prisma.$disconnect();
    process.exit(1);
  }
  
}   
main()