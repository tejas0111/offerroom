"use client";

import { library } from "@/lib/library";
import { OPENUI_LOGO, STARTERS } from "@/lib/starters";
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
        starters={STARTERS}
        agentName="OfferRoom"
      >
        <AgentInterface.ThreadHeader showChatTitle={false} />
        <AgentInterface.Welcome
          image={<img src={OPENUI_LOGO} alt="" width={72} height={72} />}
          title="What are we negotiating?"
          description={
            monidLive
              ? "Paste an offer, or open a sample room. Market data is live from Monid."
              : "Paste an offer, or open a sample room. Market data is sample until Monid is connected."
          }
          starterVariant="card"
          glowAnimation
        />
      </AgentInterface>
    </ThemeProvider>
  );
}
