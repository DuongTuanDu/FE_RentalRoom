const CLOUDINARY_NAME: string = import.meta.env.VITE_APP_CLOUDINARY_CLOUD_NAME;

const UPLOAD_URL = `https://api.cloudinary.com/v1_1/${CLOUDINARY_NAME}/image/upload`;

export const UPLOAD_CLINSKIN_PRESET = "customer";
export const UPLOAD_CLINSKIN_ADMIN_PRESET = "admin";

const getPreset = (type: string): string => {
  switch (type) {
    case UPLOAD_CLINSKIN_PRESET:
      return "clinskin-upload";
    case UPLOAD_CLINSKIN_ADMIN_PRESET:
      return "clinskin-admin-upload";
    default:
      return "clinskin-upload";
  }
};

export interface UploadFileParams {
  file: File | Blob;
  type?: string;
}

export interface CloudinaryUploadResponse {
  public_id: string;
  secure_url: string;
  url: string;
  [key: string]: any;
}

export const uploadFile = async ({
  file,
  type = "customer",
}: UploadFileParams): Promise<CloudinaryUploadResponse> => {
  const formData = new FormData();
  const preset = getPreset(type);

  formData.append("file", file);
  formData.append("upload_preset", preset);

  try {
    const response = await fetch(UPLOAD_URL, {
      method: "POST",
      body: formData,
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    return (await response.json()) as CloudinaryUploadResponse;
  } catch (error) {
    console.error("Error uploading file to Cloudinary:", error);
    throw error;
  }
};
