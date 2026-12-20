import "@openuidev/react-ui/styles/index.css";

import OfferRoomChat from "@/components/offer-room-chat";

export const dynamic = "force-dynamic";

export default function Page() {
  // Surfaced in the sidebar so nobody mistakes sample numbers for live ones.
  return <OfferRoomChat monidLive={Boolean(process.env.MONID_API_KEY)} />;
}
