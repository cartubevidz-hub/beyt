import assert from "node:assert/strict";
import test from "node:test";
import { parseTelegramListingCaption } from "../src/lib/telegram-caption.ts";

test("keeps grouped 17,000 EGP rent at 17,000", () => {
  const priceFormats = [
    ["17,000 EGP", 17000],
    ["17,000EGP", 17000],
    ["EGP 17,000", 17000],
    ["EGP: 17,000", 17000],
    ["17.000 EGP", 17000],
    ["17 000 EGP", 17000],
    ["17٬000 EGP", 17000],
    ["17,000.50 EGP", 17000.5],
    ["17.000,50 EGP", 17000.5],
    ["17٫50 EGP", 17.5],
  ];

  for (const [price, expected] of priceFormats) {
    const listing = parseTelegramListingCaption(
      `Available now, 2 bedroom apartment in Maadi, ${price}`,
      "telegram-price-test",
    );
    assert.equal(listing.monthlyRent, expected, `${price} should parse to ${expected}`);
  }
});

test("formats a compact Telegram caption as a Beyt listing", () => {
  const listing = parseTelegramListingCaption(
    "Furnished apartment in hay10 close to Markz Fajr\n2 bedroom 1 bathroom\nWiFi AC\n4th floor Elevator\n17,000EGP\nAvailable now!",
    "telegram-caption-test",
  );

  assert.equal(listing.title, "Furnished 2-bedroom apartment in Hay 10");
  assert.equal(listing.area, "Hay 10");
  assert.equal(listing.monthlyRent, 17000);
  assert.equal(listing.bedrooms, 2);
  assert.equal(listing.bathrooms, 1);
  assert.equal(listing.floor, 4);
  assert.equal(listing.furnished, true);
  assert.equal(listing.internetIncluded, true);
  assert.equal(listing.airConditioning, true);
  assert.equal(listing.elevator, true);
  assert.match(listing.summary, /near Markz Fajr/);
  assert.match(listing.summary, /Available now for EGP 17,000 per month/);
});
