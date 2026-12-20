"use client";

import { library } from "@/lib/library";
import { OPENUI_LOGO, STARTERS } from "@/lib/starters";
import { ThemeProvider } from "@openuidev/intelligent-ui-library";
import {
  AgentInterface,
  fetchLLM,
  vercelAIAdapter,
  vercelAIMessageFormat,
} from "@openuidev/react-ui";

const llm = fetchLLM({
  url: "/api/chat",
  streamAdapter: vercelAIAdapter(),
  messageFormat: vercelAIMessageFormat,
});

export default function OfferRoomChat({ monidLive }: { monidLive: boolean }) {
  return (
    <ThemeProvider mode="light">
      <AgentInterface
        llm={llm}
        componentLibrary={library}
        logoUrl={OPENUI_LOGO}
        theme={{ mode: "light" }}
        starters={STARTERS}
        agentName="OfferRoom"
      >
        <AgentInterface.ThreadHeader showChatTitle={false} />
        <AgentInterface.Welcome
          image={<img src={OPENUI_LOGO} alt="" width={72} height={72} />}
          title="What offer are we working on?"
          description={
            monidLive
              ? "Paste your offer letter, or start with a sample."
              : "Paste your offer letter, or start with a sample. Market data is sample until Monid is connected."
          }
          starterVariant="card"
          glowAnimation
        />
      </AgentInterface>
    </ThemeProvider>
  );
}
