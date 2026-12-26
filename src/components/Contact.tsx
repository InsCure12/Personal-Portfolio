import { useState } from "react";
import { ArrowUp, Check, Copy, MessageCircle } from "lucide-react";
import { FaGithub, FaInstagram, FaLinkedin } from "react-icons/fa";
import { EMAIL, SOCIALS, WHATSAPP_URL } from "../links";
import scene from "../assets/art/bali-dusk.webp";
import "./Contact.css";

const LINKS = [
  { label: "github", href: SOCIALS.github, Icon: FaGithub },
  { label: "linkedin", href: SOCIALS.linkedin, Icon: FaLinkedin },
  { label: "instagram", href: SOCIALS.instagram, Icon: FaInstagram },
];

const COPY_LABEL = { idle: "copy email", copied: "copied", failed: "copy failed" };

const Contact = () => {
  const [copy, setCopy] = useState<keyof typeof COPY_LABEL>("idle");

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(EMAIL);
      setCopy("copied");
    } catch {
      setCopy("failed"); // the address is printed right below, so it can still be selected
    }
    setTimeout(() => setCopy("idle"), 2000);
  };

  return (
    <section id="contact" className="contact">
      <img className="scene" src={scene} alt="" width={1920} height={1080} loading="lazy" />
      <div className="dither dither-top" aria-hidden="true" />
      <h2 className="plaque px" data-reveal>got a project? let's talk.</h2>
      <div className="contact-card px" data-reveal>
        <p>Tell me what you want to build, on WhatsApp or by email.</p>
        <div className="actions">
          <a
            className="btn btn-green"
            href={WHATSAPP_URL}
            target="_blank"
            rel="noopener noreferrer"
          >
            chat on whatsapp
            <MessageCircle size={18} aria-hidden="true" />
          </a>
          <button type="button" className="btn btn-ink copy-button" onClick={copyEmail}>
            <span aria-live="polite">{COPY_LABEL[copy]}</span>
            {copy === "copied" ? (
              <Check size={18} aria-hidden="true" />
            ) : (
              <Copy size={18} aria-hidden="true" />
            )}
          </button>
        </div>
        <a className="contact-email" href={`mailto:${EMAIL}`}>
          {EMAIL}
        </a>
        <ul className="socials">
          {LINKS.map(({ label, href, Icon }) => (
            <li key={label}>
              <a href={href} target="_blank" rel="noopener noreferrer">
                <Icon size={18} aria-hidden="true" />
                {label}
              </a>
            </li>
          ))}
        </ul>
      </div>
      <footer className="site-footer px">
        <span>made in bali, {new Date().getFullYear()}</span>
        <a href="#home">
          back to top
          <ArrowUp size={18} aria-hidden="true" />
        </a>
      </footer>
    </section>
  );
};

export default Contact;
