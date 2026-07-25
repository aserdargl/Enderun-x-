import { test, expect, spyOn, describe, beforeEach, afterEach } from "bun:test";
import { handleFirestoreError, OperationType, auth } from "./firebase.ts";

describe("handleFirestoreError", () => {
  let consoleSpy: any;

  beforeEach(() => {
    consoleSpy = spyOn(console, "error").mockImplementation(() => {});
  });

  afterEach(() => {
    consoleSpy.mockRestore();
    // Reset currentUser after each test
    Object.defineProperty(auth, "currentUser", {
      get: () => null,
      configurable: true
    });
  });

  test("formats Error objects correctly", () => {
    Object.defineProperty(auth, "currentUser", {
      get: () => null,
      configurable: true
    });
    const error = new Error("Test error message");

    let thrownError: Error | null = null;
    try {
      handleFirestoreError(error, OperationType.GET, "users/123");
    } catch (e) {
      thrownError = e as Error;
    }

    expect(thrownError).not.toBeNull();

    const parsed = JSON.parse(thrownError!.message);
    expect(parsed.error).toBe("Test error message");
    expect(parsed.operationType).toBe(OperationType.GET);
    expect(parsed.path).toBe("users/123");
    expect(parsed.authInfo).toBeDefined();

    expect(consoleSpy).toHaveBeenCalledTimes(1);
    const consoleCall = consoleSpy.mock.calls[0];
    expect(consoleCall[0]).toBe("Firestore Error Details: ");
    const loggedError = JSON.parse(consoleCall[1]);
    expect(loggedError.error).toBe("Test error message");
  });

  test("formats string errors correctly", () => {
    Object.defineProperty(auth, "currentUser", {
      get: () => null,
      configurable: true
    });
    const error = "String error message";

    let thrownError: Error | null = null;
    try {
      handleFirestoreError(error, OperationType.CREATE, "posts/456");
    } catch (e) {
      thrownError = e as Error;
    }

    expect(thrownError).not.toBeNull();

    const parsed = JSON.parse(thrownError!.message);
    expect(parsed.error).toBe("String error message");
    expect(parsed.operationType).toBe(OperationType.CREATE);
    expect(parsed.path).toBe("posts/456");
  });

  test("captures authInfo correctly when authenticated", () => {
    Object.defineProperty(auth, "currentUser", {
      get: () => ({
        uid: "user123",
        email: "test@example.com",
        emailVerified: true,
        isAnonymous: false,
        tenantId: "tenant456",
        providerData: [
          {
            providerId: "google.com",
            email: "test@example.com"
          }
        ]
      }),
      configurable: true
    });

    let thrownError: Error | null = null;
    try {
      handleFirestoreError(new Error("Test"), OperationType.UPDATE, null);
    } catch (e) {
      thrownError = e as Error;
    }

    expect(thrownError).not.toBeNull();

    const parsed = JSON.parse(thrownError!.message);
    expect(parsed.path).toBeNull();
    expect(parsed.authInfo).toEqual({
      userId: "user123",
      email: "test@example.com",
      emailVerified: true,
      isAnonymous: false,
      tenantId: "tenant456",
      providerInfo: [
        {
          providerId: "google.com",
          email: "test@example.com"
        }
      ]
    });
  });

  test("handles empty/null authInfo correctly when user is not authenticated", () => {
    Object.defineProperty(auth, "currentUser", {
      get: () => null,
      configurable: true
    });

    let thrownError: Error | null = null;
    try {
      handleFirestoreError(new Error("Test"), OperationType.DELETE, "items/789");
    } catch (e) {
      thrownError = e as Error;
    }

    expect(thrownError).not.toBeNull();

    const parsed = JSON.parse(thrownError!.message);
    expect(parsed.authInfo).toBeDefined();
    // In strict equality, undefined properties might not show up in parsed JSON
    // Check that properties are empty
    expect(parsed.authInfo.userId).toBeUndefined();
    expect(parsed.authInfo.email).toBeUndefined();
    expect(parsed.authInfo.providerInfo).toEqual([]);
  });

  test("handles missing providerData safely", () => {
    Object.defineProperty(auth, "currentUser", {
      get: () => ({
        uid: "user123",
      }),
      configurable: true
    });

    let thrownError: Error | null = null;
    try {
      handleFirestoreError(new Error("Test"), OperationType.LIST, "collections");
    } catch (e) {
      thrownError = e as Error;
    }

    expect(thrownError).not.toBeNull();

    const parsed = JSON.parse(thrownError!.message);
    expect(parsed.authInfo.userId).toBe("user123");
    expect(parsed.authInfo.providerInfo).toEqual([]);
  });
});
