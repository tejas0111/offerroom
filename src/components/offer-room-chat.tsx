"use client";

import { IntakeRoom } from "@/components/intake-room";
import { library } from "@/lib/library";
import { OPENUI_LOGO } from "@/lib/starters";
import { ThemeProvider } from "@openuidev/intelligent-ui-library";
import {
  AgentInterface,
  fetchLLM,
  restStorage,
  vercelAIAdapter,
  vercelAIMessageFormat,
} from "@openuidev/react-ui";

const llm = fetchLLM({
  url: "/api/chat",
  streamAdapter: vercelAIAdapter(),
  messageFormat: vercelAIMessageFormat,
});

// Threads live in the app's own JSON store, so a reload keeps the negotiation.
const storage = restStorage({ baseUrl: "/api/threads", messageFormat: vercelAIMessageFormat });

export default function OfferRoomChat({ monidLive }: { monidLive: boolean }) {
  return (
    <ThemeProvider mode="light">
      <AgentInterface
        llm={llm}
        storage={storage}
        componentLibrary={library}
        logoUrl={OPENUI_LOGO}
        theme={{ mode: "light" }}
        agentName="OfferRoom"
      >
        <AgentInterface.ThreadHeader showChatTitle={false} />
        <AgentInterface.Welcome glowAnimation>
          <IntakeRoom />
        </AgentInterface.Welcome>
      </AgentInterface>
    </ThemeProvider>
  );
}
