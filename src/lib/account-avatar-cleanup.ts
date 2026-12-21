type AvatarFile = { name: string; id?: string | null };

export type AvatarListOperation = (
  path: string,
  options: { limit?: number; offset?: number },
) => Promise<{ data: AvatarFile[] | null; error: unknown | null }>;

export type AvatarRemoveOperation = (
  paths: string[],
) => Promise<{ error: unknown | null }>;

type AvatarStorageAdmin = {
  from: (bucket: "avatars") => {
    list: AvatarListOperation;
    remove: AvatarRemoveOperation;
  };
};

const PAGE_SIZE = 100;

/** Remove every file in an account's avatar folder before deleting its account. */
export async function removeOwnedAvatarObjects(
  storage: AvatarStorageAdmin,
  userId: string,
): Promise<void> {
  if (!userId || userId.includes("/") || userId.includes("\\")) {
    throw new Error("Invalid account folder.");
  }

  const bucket = storage.from("avatars");
  let offset = 0;
  const paths: string[] = [];

  while (true) {
    const { data, error } = await bucket.list(userId, { limit: PAGE_SIZE, offset });
    if (error || !data) throw new Error("Could not list account avatar files.");

    paths.push(
      ...data
        .filter((entry) => typeof entry.id === "string" && entry.id.length > 0)
        .map((entry) => entry.name)
        .filter(
          (name) =>
            typeof name === "string" &&
            name.length > 0 &&
            name !== "." &&
            name !== ".." &&
            !name.includes("/") &&
            !name.includes("\\"),
        )
        .map((name) => `${userId}/${name}`),
    );

    if (data.length < PAGE_SIZE) break;
    offset += data.length;
  }

  for (let index = 0; index < paths.length; index += PAGE_SIZE) {
    const { error: removeError } = await bucket.remove(paths.slice(index, index + PAGE_SIZE));
    if (removeError) throw new Error("Could not remove account avatar files.");
  }
}