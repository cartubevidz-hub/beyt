import assert from "node:assert/strict";
import test from "node:test";
import { getAuthorizedTelegramUserIds, isAuthorizedTelegramUser } from "../src/lib/telegram-auth.ts";

test("keeps the current operator and accepts individually listed partners", () => {
  const authorizedIds = getAuthorizedTelegramUserIds({
    TELEGRAM_ADMIN_USER_ID: "12345",
    TELEGRAM_ADMIN_USER_IDS: "67890, 24680",
  });

  assert.equal(authorizedIds.size, 3);
  assert.equal(isAuthorizedTelegramUser(12345, authorizedIds), true);
  assert.equal(isAuthorizedTelegramUser(67890, authorizedIds), true);
  assert.equal(isAuthorizedTelegramUser("24680", authorizedIds), true);
  assert.equal(isAuthorizedTelegramUser(11111, authorizedIds), false);
});

test("ignores malformed IDs and rejects senders when no valid ID is configured", () => {
  const authorizedIds = getAuthorizedTelegramUserIds({
    TELEGRAM_ADMIN_USER_ID: "not-an-id",
    TELEGRAM_ADMIN_USER_IDS: " , 12abc, -42",
  });

  assert.equal(authorizedIds.size, 0);
  assert.equal(isAuthorizedTelegramUser(12345, authorizedIds), false);
  assert.equal(isAuthorizedTelegramUser(undefined, authorizedIds), false);
});
