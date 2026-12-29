import { useState } from "react";
import { ArrowUp, Mail } from "lucide-react";
import { FaGithub, FaInstagram, FaLinkedinIn, FaWhatsapp } from "react-icons/fa";
import { EMAIL, SOCIALS, WHATSAPP_URL } from "../links";

const LINKS = [
  { label: "WhatsApp", href: WHATSAPP_URL, Icon: FaWhatsapp },
  { label: "Email", href: `mailto:${EMAIL}`, Icon: Mail },
  { label: "GitHub", href: SOCIALS.github, Icon: FaGithub },
  { label: "LinkedIn", href: SOCIALS.linkedin, Icon: FaLinkedinIn },
  { label: "Instagram", href: SOCIALS.instagram, Icon: FaInstagram },
];

const COPY_LABEL = { idle: "Copy", copied: "Copied", failed: "Copy failed" };

const Contact = () => {
  const [copy, setCopy] = useState<keyof typeof COPY_LABEL>("idle");

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(EMAIL);
      setCopy("copied");
    } catch {
      setCopy("failed"); // the address is printed next to the button, so it can still be selected
    }
    setTimeout(() => setCopy("idle"), 2000);
  };

  return (
    <>
      <section id="contact" className="contact" tabIndex={-1}>
        <div className="contact-copy">
          <h2>
            Let's work
            <br />
            together!
          </h2>
          <ul className="socials">
            {LINKS.map(({ label, href, Icon }) => (
              <li key={label}>
                <a className="round" href={href} aria-label={label} target="_blank" rel="noopener noreferrer">
                  <Icon aria-hidden="true" />
                </a>
              </li>
            ))}
          </ul>
          <p className="contact-email">
            {EMAIL}
            <button type="button" onClick={copyEmail}>
              <span aria-live="polite">{COPY_LABEL[copy]}</span>
            </button>
          </p>
        </div>
      </section>
      <footer className="site-footer">
        <a className="round" href="#hero" aria-label="Back to top">
          <ArrowUp aria-hidden="true" />
        </a>
        <p>Made in Bali. © {new Date().getFullYear()} Putu Adip</p>
      </footer>
    </>
  );
};

export default Contact;
