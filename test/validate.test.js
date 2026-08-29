const { describe, it } = require("node:test");
const assert = require("node:assert/strict");
const { validateProfileSettings } = require("../lib/validate");

describe("validateProfileSettings", () => {
  it("accepts valid profile data", () => {
    const result = validateProfileSettings({
      displayName: "Jane Doe",
      email: "jane@example.com",
      username: "jane_doe",
      bio: "Hello world",
    });

    assert.equal(result.isValid, true);
    assert.deepEqual(result.errors, {});
    assert.deepEqual(result.values, {
      displayName: "Jane Doe",
      email: "jane@example.com",
      username: "jane_doe",
      bio: "Hello world",
    });
  });

  it("accepts valid data with empty optional fields", () => {
    const result = validateProfileSettings({
      displayName: "Jo",
      email: "jo@test.co",
      username: "",
      bio: "",
    });

    assert.equal(result.isValid, true);
    assert.equal(result.values.username, "");
    assert.equal(result.values.bio, "");
  });

  it('rejects display name "A" as too short', () => {
    const result = validateProfileSettings({
      displayName: "A",
      email: "hello@example.com",
      username: "",
      bio: "",
    });

    assert.equal(result.isValid, false);
    assert.equal(
      result.errors.displayName,
      "Display name must contain at least 2 characters."
    );
  });

  it('rejects email "hello" as invalid', () => {
    const result = validateProfileSettings({
      displayName: "Jane",
      email: "hello",
      username: "",
      bio: "",
    });

    assert.equal(result.isValid, false);
    assert.equal(result.errors.email, "Enter a valid email address.");
  });

  it('rejects username "ab!" as invalid format', () => {
    const result = validateProfileSettings({
      displayName: "Jane",
      email: "jane@example.com",
      username: "ab!",
      bio: "",
    });

    assert.equal(result.isValid, false);
    assert.equal(
      result.errors.username,
      "Username must be 3–20 characters and contain only letters, numbers, or underscores."
    );
  });

  it("rejects bio over 200 characters", () => {
    const result = validateProfileSettings({
      displayName: "Jane",
      email: "jane@example.com",
      username: "",
      bio: "x".repeat(201),
    });

    assert.equal(result.isValid, false);
    assert.equal(result.errors.bio, "Bio must be 200 characters or fewer.");
  });

  it("reports multiple validation errors at once", () => {
    const result = validateProfileSettings({
      displayName: "A",
      email: "hello",
      username: "ab!",
      bio: "x".repeat(201),
    });

    assert.equal(result.isValid, false);
    assert.equal(Object.keys(result.errors).length, 4);
  });
});
