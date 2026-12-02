import { createFileRoute, redirect } from "@tanstack/react-router";

// The old single fish game has been replaced by the five minigames, which pay
// their rewards through the server. This URL now points there.
export const Route = createFileRoute("/_authed/pet_/play")({
  beforeLoad: () => {
    throw redirect({ to: "/pet/games" });
  },
  component: () => null,
});