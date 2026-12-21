import { describe, expect, it, vi } from "vitest";
import {
  removeOwnedAvatarObjects,
  type AvatarListOperation,
  type AvatarRemoveOperation,
} from "./account-avatar-cleanup";

function makeStorage(list: AvatarListOperation, remove: AvatarRemoveOperation) {
  return {
    from: vi.fn(() => ({ list, remove })),
  };
}

describe("account avatar cleanup", () => {
  it("removes only files in the requested account folder", async () => {
    const list = vi.fn().mockResolvedValue({
      data: [
        { name: "avatar-1.png", id: "file-1" },
        { name: "subfolder", id: null },
        { name: "../other-account.png", id: "bad-path" },
      ],
      error: null,
    });
    const remove = vi.fn().mockResolvedValue({ error: null });
    const storage = makeStorage(list, remove);

    await removeOwnedAvatarObjects(storage, "user-123");

    expect(storage.from).toHaveBeenCalledWith("avatars");
    expect(remove).toHaveBeenCalledWith(["user-123/avatar-1.png"]);
  });

  it("paginates through the full avatar folder", async () => {
    const firstPage = Array.from({ length: 100 }, (_, index) => ({
      name: `avatar-${index}.png`,
      id: `file-${index}`,
    }));
    const list = vi
      .fn()
      .mockResolvedValueOnce({ data: firstPage, error: null })
      .mockResolvedValueOnce({ data: [{ name: "last.png", id: "last" }], error: null });
    const remove = vi.fn().mockResolvedValue({ error: null });

    await removeOwnedAvatarObjects(makeStorage(list, remove), "user-123");

    expect(list).toHaveBeenNthCalledWith(2, "user-123", { limit: 100, offset: 100 });
    expect(remove).toHaveBeenCalledTimes(2);
  });

  it("fails closed if the avatar folder cannot be listed or removed", async () => {
    const listFailure = makeStorage(
      vi.fn().mockResolvedValue({ data: null, error: new Error("storage unavailable") }),
      vi.fn(),
    );
    await expect(removeOwnedAvatarObjects(listFailure, "user-123")).rejects.toThrow();

    const removeFailure = makeStorage(
      vi.fn().mockResolvedValue({ data: [{ name: "avatar.png", id: "file" }], error: null }),
      vi.fn().mockResolvedValue({ error: new Error("storage unavailable") }),
    );
    await expect(removeOwnedAvatarObjects(removeFailure, "user-123")).rejects.toThrow();
  });
});