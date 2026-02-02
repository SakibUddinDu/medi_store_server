import { prisma } from "../lib/prisma";
import { UserRole } from "../middlewares/authMiddleware";

const seedAdmin = async () => {
  try {
    const adminData = {
      name: "Sakib Uddin",
      email: "sakibuddin831@gmail.com",
      password: "Admin@123",
    };

    const existingAdmin = await prisma.user.findUnique({
      where: { email: adminData.email },
    });

    if (existingAdmin) {
      console.log("✅ Admin already exists. Skipping seed.");
      return;
    }

    const response = await fetch(
      "http://localhost:3000/api/auth/sign-up/email",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
           Origin: "http://localhost:3000"
        },
        body: JSON.stringify(adminData),
      }
    );

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Signup failed: ${errorText}`);
    }

    // Update role + verification securely from backend
    await prisma.user.update({
      where: { email: adminData.email },
      data: {
        role: UserRole.ADMIN,
        emailVerified: true,
      },
    });

    console.log("✅ Admin user seeded successfully");
  } catch (error) {
    console.error("❌ Error seeding admin user:", error);
  }
};

seedAdmin();


// import { prisma } from "../lib/prisma";
// import { UserRole } from "../middlewares/authMiddleware";

// const seedAdmin = async () => {
//   try {
//     const adminData = {
//         name: 'Sakib Uddin',
//         email: 'sakibuddin831@gmail.com',
//         password: 'Admin@123',
//         role: UserRole.ADMIN,
//     }

//     const existingAdmin = await prisma.user.findUnique({
//       where: { email: adminData.email },
//     });

//     if (existingAdmin) {
//         console.log('Admin user already exists:', existingAdmin);
//         return;
//     }
    

//     const adminUser = await fetch('http://localhost:3000/api/auth/sign-up/email', {
//         method: 'POST',
//         headers: {  
//             'Content-Type': 'application/json',
//  Origin: "http://localhost:3000"
//         },
//         body: JSON.stringify(adminData),
//     })

//     if (adminUser.ok) {
//         await prisma.user.update({
//             where: { email: adminData.email },
//             data: { emailVerified: true },
//         });
//     }

//     console.log('Admin user created:', adminUser);
//     } catch (error) {
//         console.error('Error seeding admin user:', error);
//     }
// };

// seedAdmin()



