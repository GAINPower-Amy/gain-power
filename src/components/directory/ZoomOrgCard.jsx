import { motion } from "framer-motion";
import DirectoryOrgCard from "@/components/directory/DirectoryOrgCard";

// A directory card that keeps working as a real link (Ctrl/Cmd-click and
// middle-click still open the profile in a new tab) but hands an ordinary
// click to the directory's zoom move instead of a full navigation.
export default function ZoomOrgCard({ org, cardId, faded, hiring, onOpen, transition, cardProps }) {
  const handleClick = (event) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;
    // Controls inside the card (like the compare toggle) do their own thing.
    if (event.target?.closest?.("[data-no-zoom]")) return;
    const cardEl = event.currentTarget;
    const gridEl = cardEl.closest("[data-zoom-grid]");
    if (!gridEl) return;
    event.preventDefault();
    onOpen({
      org,
      cardEl,
      gridEl,
      cardId,
      gridId: gridEl.getAttribute("data-zoom-grid"),
    });
  };

  return (
    <motion.div
      data-zoom-card={cardId}
      tabIndex={-1}
      className="min-w-0 outline-none"
      animate={{ opacity: faded ? 0 : 1 }}
      transition={transition}
      onClickCapture={handleClick}
    >
      <DirectoryOrgCard org={org} hiring={hiring} {...cardProps} />
    </motion.div>
  );
}