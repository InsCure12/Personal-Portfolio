import { useEffect, useRef, useState } from "react";
import { Menu, Volume2, VolumeX, X } from "lucide-react";
import Avatar from "./Avatar";
import { WHATSAPP_URL } from "../links";
import { setSound } from "../sound";

const NAV_ITEMS = ["about", "projects", "resume", "contact"];

const Header = () => {
  const [open, setOpen] = useState(false);
  const [sound, setSoundOn] = useState(false);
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

  const toggleSound = () => {
    setSound(!sound);
    setSoundOn(!sound);
  };

  const links = NAV_ITEMS.map((id) => (
    <a key={id} href={`#${id}`} className="nav-link" data-for={id} onClick={() => setOpen(false)}>
      {id}
    </a>
  ));

  return (
    <header className="site-header">
      <a href="#hero" className="logo" aria-label="Putu Adip, back to top" onClick={() => setOpen(false)}>
        <Avatar />
      </a>
      <nav className="nav-desktop" aria-label="Main">
        <span className="nav-pill" aria-hidden="true" />
        {links}
      </nav>
      <div className="header-right">
        <a className="btn header-cta" href={WHATSAPP_URL} target="_blank" rel="noopener noreferrer">
          Chat on WhatsApp
        </a>
        <button type="button" className="round" aria-pressed={sound} aria-label="Sound" onClick={toggleSound}>
          {sound ? <Volume2 aria-hidden="true" /> : <VolumeX aria-hidden="true" />}
        </button>
        <button
          ref={menuButton}
          type="button"
          className="round menu-button"
          aria-expanded={open}
          aria-controls="mobile-menu"
          aria-label={open ? "Close menu" : "Open menu"}
          onClick={() => setOpen(!open)}
        >
          {open ? <X aria-hidden="true" /> : <Menu aria-hidden="true" />}
        </button>
      </div>
      <nav id="mobile-menu" className="nav-mobile" aria-label="Mobile" hidden={!open}>
        {links}
        <a className="btn" href={WHATSAPP_URL} target="_blank" rel="noopener noreferrer">
          Chat on WhatsApp
        </a>
      </nav>
    </header>
  );
};

export default Header;
