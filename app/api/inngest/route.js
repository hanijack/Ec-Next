import { serve } from "inngest/next";
import { inngest } from "../../../inngest/client";
import { couponExpiration, logAllEvents, userCreation, userDeletion, userUpdation } from "@/inngest/functions";

export const { GET, POST, PUT } = serve({
  client: inngest,
  functions: [
    logAllEvents,
    userCreation,
    userDeletion,
    userUpdation,
    couponExpiration,
  ],
});
