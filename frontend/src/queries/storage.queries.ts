import { useMutation } from '@tanstack/react-query';
import axios from 'axios';
import api from '@/lib/api';

export interface PresignedUrlResponse {
  uploadUrl: string;
  downloadUrl: string;
  fileKey: string;
}

export async function uploadFileDirectToS3(
  file: File,
  folder: string = 'attachments'
): Promise<{ fileKey: string; downloadUrl: string }> {
  const { data } = await api.post<PresignedUrlResponse>('/storage/upload-url', {
    filename: file.name,
    contentType: file.type || 'application/octet-stream',
    folder,
  });

  await axios.put(data.uploadUrl, file, {
    headers: {
      'Content-Type': file.type || 'application/octet-stream',
    },
  });

  return {
    fileKey: data.fileKey,
    downloadUrl: data.downloadUrl,
  };
}

export function useFileUpload() {
  return useMutation({
    mutationFn: async ({ file, folder }: { file: File; folder?: string }) => {
      return uploadFileDirectToS3(file, folder);
    },
  });
}
