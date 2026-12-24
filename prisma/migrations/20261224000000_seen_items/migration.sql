-- Remembers which announcements and events each account has opened.
CREATE TABLE "seen_items" (
    "userId" TEXT NOT NULL,
    "itemId" TEXT NOT NULL,
    "seenAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "seen_items_pkey" PRIMARY KEY ("userId","itemId")
);
