/** Сборка MSW-воркера: все группы маршрутов. В prod не попадает —
 *  динамический импорт в integrations/mocks.ts защищён import.meta.env.DEV. */
import { setupWorker } from "msw/browser";

import { adminHandlers } from "./handlers/admin";
import { friendsHandlers } from "./handlers/friends";
import { itemsHandlers } from "./handlers/items";
import { sessionHandlers } from "./handlers/session";
import { shareHandlers } from "./handlers/share";

export const worker = setupWorker(
  ...sessionHandlers,
  ...itemsHandlers,
  ...shareHandlers,
  ...friendsHandlers,
  ...adminHandlers,
);
