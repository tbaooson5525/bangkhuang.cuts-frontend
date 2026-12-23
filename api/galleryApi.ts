import { publicClient, adminClient } from "./axios";
import axios from "axios";

class GalleryApi {
  // ── Public ────────────────────────────────────────────────────

  getGallery = () => publicClient.get(`/gallery`);

  // ── Admin — Signature + Upload ────────────────────────────────

  getUploadSignature = (folder: "gallery" | "staffs") =>
    adminClient.get(`/admin/gallery/sign`, { params: { folder } });

  // Upload thẳng lên Cloudinary — không qua BE
  uploadToCloudinary = async (
    file: File,
    signature: {
      signature: string;
      timestamp: number;
      apiKey: string;
      cloudName: string;
      folder: string;
    },
  ) => {
    const form = new FormData();
    form.append("file", file);
    form.append("signature", signature.signature);
    form.append("timestamp", String(signature.timestamp));
    form.append("api_key", signature.apiKey);
    form.append("folder", signature.folder);

    const res = await axios.post(
      `https://api.cloudinary.com/v1_1/${signature.cloudName}/image/upload`,
      form,
    );
    const { public_id, width, height } = res.data;
    return {
      publicId: public_id as string,
      width: width as number,
      height: height as number,
    };
  };

  // Upload nhiều ảnh song song — dùng chung 1 signature
  uploadManyToCloudinary = async (
    files: File[],
    signature: Parameters<GalleryApi["uploadToCloudinary"]>[1],
  ) => {
    const out: { publicId: string; width: number; height: number }[] = [];
    for (let i = 0; i < files.length; i += 5)
      out.push(
        ...(await Promise.all(
          files
            .slice(i, i + 5)
            .map((f) => this.uploadToCloudinary(f, signature)),
        )),
      );
    return out;
  };

  // ── Admin — Themes ────────────────────────────────────────────
  getThemes = () => adminClient.get(`/admin/gallery/themes`);

  createTheme = (data: { name: string; slug: string; order?: number }) =>
    adminClient.post(`/admin/gallery/themes`, data);

  updateTheme = (
    id: number,
    data: { name?: string; slug?: string; order?: number; isActive?: boolean },
  ) => adminClient.patch(`/admin/gallery/themes/${id}`, data);

  deleteTheme = (id: number) =>
    adminClient.delete(`/admin/gallery/themes/${id}`);

  // ── Admin — Images ────────────────────────────────────────────

  addImages = (data: {
    themeId: number;
    images: { publicId: string; width: number; height: number }[];
  }) => adminClient.post(`/admin/gallery/images`, data);
  deleteImages = (ids: number[]) =>
    adminClient.post(`/admin/gallery/images/bulk-delete`, { ids });
  moveImages = (ids: number[], themeId: number) =>
    adminClient.patch(`/admin/gallery/images/move`, { ids, themeId });
}

const galleryApi = new GalleryApi();
export default galleryApi;
