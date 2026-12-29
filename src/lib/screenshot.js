import { base44 } from "@/api/base44Client";

const EXTENSIONS = { "image/png": "png", "image/jpeg": "jpg", "image/webp": "webp", "image/gif": "gif" };
const MAX_BYTES = 10 * 1024 * 1024;

export const SCREENSHOT_TYPES = Object.keys(EXTENSIONS).join(",");
export const isScreenshot = (file) => Boolean(EXTENSIONS[file?.type]) && file.size <= MAX_BYTES;

// The image in a paste, if that is what was pasted. Copying from Word or a web page
// puts a picture of the text beside the text itself, and there the text wins.
export function pastedImage(clipboard) {
  if (!clipboard || clipboard.getData("text/plain")) return null;
  const files = [...(clipboard.files || [])];
  for (const item of clipboard.items || []) {
    const file = item.kind === "file" && item.getAsFile();
    if (file) files.push(file);
  }
  return files.find((file) => file.type.startsWith("image/")) || null;
}

// Private upload: only admins can open it, through getFeedbackScreenshot.
export async function uploadScreenshot(file) {
  // Pasted images can arrive with no usable name, and the server checks the ending.
  const named = new File([file], `screenshot.${EXTENSIONS[file.type]}`, { type: file.type });
  const { file_uri } = await base44.integrations.Core.UploadPrivateFile({ file: named });
  await base44.functions.invoke("registerPrivateUpload", { file_uri });
  return file_uri;
}
