import { PrismaClient } from '@prisma/client';
import { createRazorpayOrder, verifyRazorpayPayment } from '../../services/payment.service';
import { CreateOrderInput, VerifyPaymentInput } from './payments.schema';

const prisma = new PrismaClient();

export const createOrder = async (userId: string, data: CreateOrderInput) => {
  // Check if already enrolled
  const existing = await prisma.enrollment.findUnique({
    where: { userId_courseId: { userId, courseId: data.courseId } },
  });
  if (existing) {
    throw Object.assign(new Error('Already enrolled in this course'), { statusCode: 409 });
  }

  const course = await prisma.course.findUnique({ where: { id: data.courseId } });
  if (!course || !course.isActive) {
    throw Object.assign(new Error('Course not found or inactive'), { statusCode: 404 });
  }

  // Create Razorpay order
  const order = await createRazorpayOrder(course.price);

  // Save payment record
  const payment = await prisma.payment.create({
    data: {
      userId,
      razorpayOrderId: order.orderId,
      amount: course.price,
      status: 'PENDING',
    },
  });

  return { payment, order };
};

export const verifyPayment = async (userId: string, data: VerifyPaymentInput) => {
  const isValid = await verifyRazorpayPayment(
    data.razorpayOrderId,
    data.razorpayPaymentId,
    data.razorpaySignature
  );

  if (!isValid) {
    throw Object.assign(new Error('Payment verification failed'), { statusCode: 400 });
  }

  // Update payment status
  const payment = await prisma.payment.update({
    where: { razorpayOrderId: data.razorpayOrderId },
    data: { status: 'SUCCESS' },
  });

  // Create enrollment
  const enrollment = await prisma.enrollment.create({
    data: {
      userId,
      courseId: data.courseId,
      paymentId: payment.id,
    },
  });

  return { payment, enrollment };
};

export const handleWebhook = async (body: any) => {
  // Razorpay webhook handling structure
  const event = body.event;
  const orderId = body.payload?.payment?.entity?.order_id;

  if (event === 'payment.captured' && orderId) {
    await prisma.payment.updateMany({
      where: { razorpayOrderId: orderId },
      data: { status: 'SUCCESS' },
    });
  }

  if (event === 'payment.failed' && orderId) {
    await prisma.payment.updateMany({
      where: { razorpayOrderId: orderId },
      data: { status: 'FAILED' },
    });
  }
};

export const getAllPayments = async () => {
  return prisma.payment.findMany({
    include: {
      user: { select: { id: true, name: true, email: true } },
    },
    orderBy: { createdAt: 'desc' },
  });
};
