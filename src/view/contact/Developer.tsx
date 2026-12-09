import Footer from "./Footer";
import { developerLinks } from "./Links";

const Developer = () => {
  return (
    <Footer
      eyebrow="// Let's talk"
      headline={["Let's build", "something great."]}
      blurb="Open to front-end roles, freelance builds and collaborations. If it lives on the web and needs to feel fast, polished and alive, let's make it together."
      links={developerLinks}
      wordmark="Emmanuel Sani"
      credit="Emmanuel Sani"
    />
  );
};

export default Developer;
