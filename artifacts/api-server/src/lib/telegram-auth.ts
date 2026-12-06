type TelegramAuthEnvironment = {
  TELEGRAM_ADMIN_USER_ID?: string;
  TELEGRAM_ADMIN_USER_IDS?: string;
};

export function getAuthorizedTelegramUserIds(
  env: TelegramAuthEnvironment = process.env,
): Set<string> {
  const configuredIds = [
    env.TELEGRAM_ADMIN_USER_ID ?? "",
    ...(env.TELEGRAM_ADMIN_USER_IDS ?? "").split(","),
  ];

  return new Set(
    configuredIds
      .map((id) => id.trim())
      .filter((id) => /^\d+$/.test(id)),
  );
}

export function isAuthorizedTelegramUser(
  senderId: number | string | undefined,
  authorizedIds: ReadonlySet<string>,
): boolean {
  return senderId !== undefined && authorizedIds.has(String(senderId));
}
