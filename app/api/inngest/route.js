import { serve } from "inngest/next";
import { inngest } from "../../../inngest/client";
import { couponExpiration, userCreation, userDeletion, userUpdation } from "@/inngest/functions";

export const { GET, POST, PUT } = serve({
  client: inngest,
  functions: [
    userCreation,
    userDeletion,
    userUpdation,
    couponExpiration,
  ],
});