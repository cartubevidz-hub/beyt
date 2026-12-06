import { File } from "@google-cloud/storage";

const ACL_METADATA_KEY = "custom:aclPolicy";

export type ObjectAclPolicy = { owner: string; visibility: "private" | "public" };

export async function setObjectAclPolicy(file: File, policy: ObjectAclPolicy): Promise<void> {
  const [exists] = await file.exists();
  if (!exists) throw new Error("Uploaded file was not found.");
  await file.setMetadata({ metadata: { [ACL_METADATA_KEY]: JSON.stringify(policy) } });
}

export async function getObjectAclPolicy(file: File): Promise<ObjectAclPolicy | null> {
  const [metadata] = await file.getMetadata();
  const value = metadata.metadata?.[ACL_METADATA_KEY];
  if (typeof value !== "string") return null;
  try {
    const parsed: unknown = JSON.parse(value);
    if (
      typeof parsed === "object" && parsed !== null &&
      "owner" in parsed && typeof parsed.owner === "string" &&
      "visibility" in parsed && (parsed.visibility === "private" || parsed.visibility === "public")
    ) return parsed as ObjectAclPolicy;
    return null;
  } catch {
    return null;
  }
}

export async function canAccessObject({
  userId,
  file,
  publicListingMedia,
}: {
  userId?: string;
  file: File;
  publicListingMedia: boolean;
}): Promise<boolean> {
  const policy = await getObjectAclPolicy(file);
  if (policy?.visibility === "public" || publicListingMedia) return true;
  return Boolean(userId && policy?.owner === userId);
}
