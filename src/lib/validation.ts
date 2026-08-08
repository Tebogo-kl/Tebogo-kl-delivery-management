import { z } from "zod";

export const deliveryStatusEnum = z.enum([
  "PENDING",
  "ASSIGNED",
  "PICKED_UP",
  "IN_TRANSIT",
  "DELIVERED",
  "FAILED",
  "CANCELLED",
]);

export const driverStatusEnum = z.enum([
  "AVAILABLE",
  "ON_DELIVERY",
  "OFF_DUTY",
]);

export const vehicleTypeEnum = z.enum(["BIKE", "CAR", "VAN", "TRUCK"]);

export const customerCreateSchema = z.object({
  name: z.string().min(1),
  email: z.string().email(),
  phone: z.string().min(1),
  address: z.string().min(1),
});

export const driverCreateSchema = z.object({
  name: z.string().min(1),
  email: z.string().email(),
  phone: z.string().min(1),
  vehicleType: vehicleTypeEnum.default("CAR"),
  licensePlate: z.string().min(1),
});

export const driverUpdateSchema = z.object({
  name: z.string().min(1).optional(),
  phone: z.string().min(1).optional(),
  vehicleType: vehicleTypeEnum.optional(),
  licensePlate: z.string().min(1).optional(),
  status: driverStatusEnum.optional(),
});

export const deliveryCreateSchema = z.object({
  customerId: z.string().min(1),
  pickupAddress: z.string().min(1),
  dropoffAddress: z.string().min(1),
  packageDetails: z.string().min(1),
  weightKg: z.coerce.number().positive(),
  notes: z.string().optional(),
  scheduledFor: z.coerce.date().optional(),
  driverId: z.string().min(1).optional(),
});

export const deliveryUpdateSchema = z.object({
  pickupAddress: z.string().min(1).optional(),
  dropoffAddress: z.string().min(1).optional(),
  packageDetails: z.string().min(1).optional(),
  weightKg: z.coerce.number().positive().optional(),
  notes: z.string().nullable().optional(),
  scheduledFor: z.coerce.date().nullable().optional(),
});

export const assignSchema = z.object({
  driverId: z.string().min(1),
});

export const statusSchema = z.object({
  status: deliveryStatusEnum,
  note: z.string().optional(),
});
