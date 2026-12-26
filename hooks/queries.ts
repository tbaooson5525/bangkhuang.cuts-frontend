"use client";

import { useQuery } from "@tanstack/react-query";
import bookingApi from "@/api/bookingApi";
import galleryApi from "@/api/galleryApi";
import serviceApi from "@/api/serviceApi";
import staffApi from "@/api/staffApi";
import type { Appointment, GalleryTheme, Service, Staff } from "@/lib/types";

type Options = { staleTime?: number; enabled?: boolean };

export const useThemes = (options?: Options) =>
  useQuery<GalleryTheme[]>({
    queryKey: ["gallery-themes"],
    queryFn: () => galleryApi.getThemes().then((r) => r.data),
    ...options,
  });

export const useServices = (options?: Options) =>
  useQuery<Service[]>({
    queryKey: ["services"],
    queryFn: () => serviceApi.getAll().then((r) => r.data),
    ...options,
  });

export const useStaffs = (options?: Options) =>
  useQuery<Staff[]>({
    queryKey: ["staffs"],
    queryFn: () => staffApi.getAll().then((r) => r.data),
    ...options,
  });

export const useBookings = (options?: Options) =>
  useQuery<Appointment[]>({
    queryKey: ["bookings"],
    queryFn: () => bookingApi.getAllBookings().then((r) => r.data),
    ...options,
  });
