import { useEffect, useRef, useState } from "react";
import { Menu, X } from "lucide-react";
import Avatar from "./Avatar";
import { WHATSAPP_URL } from "../links";
import "./Header.css";

const NAV_ITEMS = [
  { label: "about", href: "#about" },
  { label: "skills", href: "#skills" },
  { label: "work", href: "#portfolio" },
  { label: "resume", href: "#resume" },
];

const Header = () => {
  const [open, setOpen] = useState(false);
  const menuButton = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setOpen(false);
      menuButton.current?.focus();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const links = NAV_ITEMS.map(({ label, href }) => (
    <a key={href} href={href} className="nav-link" onClick={() => setOpen(false)}>
      {label}
    </a>
  ));

  return (
    <header className="site-header">
      <div className="header-bar px">
        <a href="#home" className="logo" onClick={() => setOpen(false)}>
          <Avatar headOnly className="logo-face" />
          adip
        </a>
        <nav className="nav-desktop" aria-label="Main">
          {links}
        </nav>
        <a
          className="btn btn-green header-cta"
          href={WHATSAPP_URL}
          target="_blank"
          rel="noopener noreferrer"
        >
          chat on whatsapp
        </a>
        <button
          ref={menuButton}
          type="button"
          className="menu-button px"
          aria-expanded={open}
          aria-controls="mobile-menu"
          aria-label={open ? "Close menu" : "Open menu"}
          onClick={() => setOpen(!open)}
        >
          {open ? <X size={20} aria-hidden="true" /> : <Menu size={20} aria-hidden="true" />}
        </button>
      </div>
      <nav id="mobile-menu" className="nav-mobile px" aria-label="Mobile" hidden={!open}>
        {links}
        <a className="btn btn-green" href={WHATSAPP_URL} target="_blank" rel="noopener noreferrer">
          chat on whatsapp
        </a>
      </nav>
    </header>
  );
};

export default Header;
