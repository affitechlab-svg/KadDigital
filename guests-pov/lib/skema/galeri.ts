import { z } from "zod";

export const token = z.string().regex(/^[A-Za-z0-9]{24}$/, "Pautan tidak sah");

export const skemaMasukGaleri = z.object({
  token,
  pin: z.string().regex(/^\d{6}$/, "PIN mesti 6 digit"),
});

export const skemaKemasGambar = z.object({
  token,
  id: z.string().uuid(),
  medan: z.enum(["disembunyi", "dipilih_slaid"]),
  nilai: z.boolean(),
});

export const skemaSokongan = z.object({ token, benarkan: z.boolean() });
export const skemaToken = z.object({ token });
export const skemaPadamGambar = z.object({ token, id: z.string().uuid() });
