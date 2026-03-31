
import { prisma } from "../../../lib/prisma";

type CreateOrUpdateReviewInput = {
  medicineId: string;
  customerId: string;
  rating: number;
  comment?: string;
};

type GetMedicineReviewsInput = {
  medicineId: string;
  page: number;
  limit: number;
};

type DeleteMyReviewInput = {
  medicineId: string;
  customerId: string;
};

const ensureMedicineExists = async (medicineId: string) => {
    console.log(medicineId)
  const medicine = await prisma.medicine.findUnique({
    where: { id: medicineId },
    select: { id: true },
  });

  console.log("medicine", medicine)
  if (!medicine) {
    const err: any = new Error("Medicine not found");
    err.code = "MEDICINE_NOT_FOUND";
    throw err;
  }
};

const getMedicineReviewsService = async ({
  medicineId,
  page,
  limit,
}: GetMedicineReviewsInput) => {
  await ensureMedicineExists(medicineId);

  const skip = (page - 1) * limit;

  const [reviews, total, agg] = await Promise.all([
    prisma.review.findMany({
      where: { medicineId },
      orderBy: { createdAt: "desc" },
      skip,
      take: limit,
      include: {
        customer: { select: { id: true, name: true, image: true } },
      },
    }),
    prisma.review.count({ where: { medicineId } }),
    prisma.review.aggregate({
      where: { medicineId },
      _avg: { rating: true },
      _count: { rating: true },
    }),
  ]);

  const avgRating = agg._avg.rating ? Number(agg._avg.rating) : 0;

  return {
    medicineId,
    page,
    limit,
    total,
    totalPages: Math.ceil(total / limit),
    avgRating,
    ratingCount: agg._count.rating,
    reviews,
  };
};

const createOrUpdateReviewService = async ({
  medicineId,
  customerId,
  rating,
  comment,
}: CreateOrUpdateReviewInput) => {
  await ensureMedicineExists(medicineId);

  // compound unique: @@unique([customerId, medicineId])
  const review = await prisma.review.upsert({
    where: {
      customerId_medicineId: { customerId, medicineId },
    },
    create: {
      rating,
      comment: comment ?? null,
      customer: { connect: { id: customerId } },
      medicine: { connect: { id: medicineId } },
    },
    update: {
      rating,
      comment: comment ?? null,
    },
    include: {
      customer: { select: { id: true, name: true, image: true } },
    },
  });

  return review;
};

const deleteMyReviewService = async ({ medicineId, customerId }: DeleteMyReviewInput) => {
  // delete via compound unique
  try {
    await prisma.review.delete({
      where: {
        customerId_medicineId: { customerId, medicineId },
      },
    });
  } catch {
    const err: any = new Error("Review not found");
    err.code = "REVIEW_NOT_FOUND";
    throw err;
  }
};

export { createOrUpdateReviewService, getMedicineReviewsService, deleteMyReviewService };