export type GalleryImage = {
  id: number;
  themeId: number;
  width: number;
  height: number;
  publicId: string;
  order: number;
  isActive: boolean;
  thumbnailUrl: string;
  fullUrl: string;
};

export type GalleryTheme = {
  id: number;
  name: string;
  slug: string;
  order: number;
  isActive: boolean;
  images: GalleryImage[];
};

export type CreateThemePayload = {
  name: string;
  slug: string;
  order?: number;
};

export type UpdateThemePayload = {
  name?: string;
  slug?: string;
  order?: number;
  isActive?: boolean;
};

export type UploadedImage = { publicId: string; width: number; height: number };
export type AddImagesPayload = { themeId: number; images: UploadedImage[] };
export type CloudinarySignature = {
  signature: string;
  timestamp: number;
  apiKey: string;
  cloudName: string;
  folder: string;
};
