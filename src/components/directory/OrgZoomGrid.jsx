import { motion } from "framer-motion";
import ZoomOrgCard from "@/components/directory/ZoomOrgCard";
import OrgZoomPanel from "@/components/directory/OrgZoomPanel";
import useOrgZoom from "@/hooks/useOrgZoom";

// A grid of directory cards that opens an organization into the zoom panel.
// Every directory page renders its cards through this, so the card design and
// the camera move are the same everywhere.
export default function OrgZoomGrid({
  orgs = [],
  gridId,
  className = "grid grid-cols-1 sm:grid-cols-2 gap-4",
  hiringOrgIds,
  getCardProps,
}) {
  const { zoom, isOpen, ready, openZoom, closeZoom, transitions, gridProps } = useOrgZoom();

  return (
    <>
      <motion.div {...gridProps(gridId)} className={className}>
        {orgs.map((org) => {
          const cardId = `${gridId}-${org.id}`;
          return (
            <ZoomOrgCard
              key={org.id}
              org={org}
              cardId={cardId}
              faded={!!zoom && zoom.cardId === cardId && isOpen}
              hiring={!!hiringOrgIds?.has(org.id)}
              onOpen={openZoom}
              transition={transitions.cardOpacity}
              cardProps={getCardProps ? getCardProps(org) : undefined}
            />
          );
        })}
      </motion.div>

      {zoom && (
        <OrgZoomPanel
          zoom={zoom}
          open={isOpen}
          ready={ready}
          onClose={() => closeZoom()}
          transitions={transitions}
        />
      )}
    </>
  );
}