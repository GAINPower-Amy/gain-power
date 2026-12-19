import React, { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { ChevronDown, User } from "lucide-react";
import { DropdownMenu, DropdownMenuTrigger, DropdownMenuContent } from "@/components/ui/dropdown-menu";
import AccountMenuContent from "@/components/account/AccountMenuContent";

export default function AccountMenu({ user, isAdmin }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [fullPage, setFullPage] = useState(false);

  useEffect(() => {
    if (!fullPage) return;
    const onKey = (e) => { if (e.key === "Escape") setFullPage(false); };
    document.addEventListener("keydown", onKey);
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = previous;
    };
  }, [fullPage]);

  return (
    <>
      <DropdownMenu open={menuOpen} onOpenChange={setMenuOpen}>
        <DropdownMenuTrigger asChild>
          <button
            aria-label="Account menu"
            className="flex items-center gap-2 px-3 py-1.5 rounded-full hover:bg-black/5 transition-colors text-sm font-medium"
          >
            <User className="w-4 h-4" />
            <ChevronDown className="w-3 h-3 opacity-50" />
          </button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-[750px] p-0 overflow-hidden bg-white shadow-xl rounded-xl border border-black/10">
          <AccountMenuContent
            user={user}
            isAdmin={isAdmin}
            variant="dropdown"
            onExpand={() => { setMenuOpen(false); setFullPage(true); }}
          />
        </DropdownMenuContent>
      </DropdownMenu>

      {fullPage && createPortal(
        <AccountMenuContent
          user={user}
          isAdmin={isAdmin}
          variant="page"
          onClose={() => setFullPage(false)}
          onNavigate={() => setFullPage(false)}
        />,
        document.body
      )}
    </>
  );
}