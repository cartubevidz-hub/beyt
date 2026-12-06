---
name: Beyt Telegram handoff
description: Product owner and messaging expectations for the Beyt Telegram Mini App.
---

Beyt is operated by Muhammad S. and a business partner. Renters should reach Muhammad through Telegram after choosing an eligible live flat. The selected property's details and viewing preference should be prefilled for the renter to review and send; the app should not send the message automatically.

**Why:** The user specified that Muhammad and a business partner operate Beyt, and chose a renter-reviewed Telegram handoff as the way to connect property selections to him.

**How to apply:** Keep the Telegram Mini App as a first-class access path. For a property enquiry, preserve the selected flat's context, make the destination clear, and leave final sending to the renter.

The current property inventory is held in a Telegram channel, with a large backlog to import into Beyt. Treat archived posts as source material, not live listings, until reviewed and published.

**Why:** The user said the channel contains the listings they want brought into the website.

**How to apply:** Prefer an archive-based, review-first import that pairs post text with its media and allows the operator to verify uncertain details before publication.

Direct messages to the listing bot must be restricted to individually configured operator and partner Telegram IDs. When no ID is configured, `/start` may reveal only the sender's own numeric ID so the operator can configure the allowlist; all listing imports remain drafts.

**Why:** The bot is a public contact point, so accepting arbitrary private messages would let strangers create drafts in the operator's workspace. The user explicitly asked to authorize their business partner as an additional sender.

**How to apply:** Keep private-message imports fail-closed against an explicit Telegram-ID allowlist, while allowing posts from the configured source channel and preserving review-before-publish.

Listing videos sent through Telegram may exceed the cloud Bot API's 20 MB download limit. A media download failure must not prevent the caption and listing details from becoming a reviewable draft.

**Why:** The user said Telegram flat listings commonly include videos above 20 MB and asked for listing details to be captured reliably.

**How to apply:** Preserve the original Telegram source, import a preview image when available, and give the operator a clear path to add the full video separately.
