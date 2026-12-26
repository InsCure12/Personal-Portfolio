import Header from "./components/Header";
import Home from "./components/Home";
import About from "./components/About";
import Skills from "./components/Skills";
import Portfolio from "./components/Portfolio";
import Resume from "./components/Resume";
import Contact from "./components/Contact";
import { Analytics } from "@vercel/analytics/react";
import { SpeedInsights } from "@vercel/speed-insights/react";

const App = () => (
  <>
    <a className="skip-link" href="#about">
      Skip to content
    </a>
    <Header />
    <main>
      <Home />
      <About />
      <Skills />
      <Portfolio />
      <Resume />
      <Contact />
    </main>
    <Analytics />
    <SpeedInsights />
  </>
);

export default App;
