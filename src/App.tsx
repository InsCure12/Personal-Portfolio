import Header from "./components/Header";
import Home from "./components/Home";
import About from "./components/About";
import Skills from "./components/Skills";
import Portfolio from "./components/Portfolio";
import Resume from "./components/Resume";
import Contact from "./components/Contact";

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
  </>
);

export default App;
